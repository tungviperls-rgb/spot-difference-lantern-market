// Lantern Festival — Spot the Difference (V3)
// Entrypoint, two modes:
//  - Hand-in (grader): copies game/ + screenshots/ to the output directory
//    (/output in the grader; MAKEFUN_OUTPUT_DIR stands in for it locally)
//    and writes dossier.json there with the vendored make.fun library.
//      mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//  - Local play: with no MAKEFUN_OUTPUT_DIR and no /output, serves the
//    self-contained game in game/index.html and exposes the deterministic
//    level manifest at /api/levels.json.
//      node main.ts            (Node >= 22, type stripping built in)
// Test: node --test main.test.ts

import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

export type DifferenceKind =
  | "lantern-color"
  | "lantern-missing"
  | "sign-text"
  | "stall-awning"
  | "cat-position"
  | "moon-size"
  | "balloon-color"
  | "crate-count"
  | "window-lit"
  | "flag-flip"
  | "umbrella-color"
  | "star-missing";

export interface Difference {
  id: string;
  kind: DifferenceKind;
  /** Centre of the changed element, in scene coordinates (560 x 420). */
  x: number;
  y: number;
  /** Click tolerance radius in scene coordinates. */
  r: number;
  label: string;
}

export interface Level {
  index: number;
  name: string;
  story: string;
  seed: number;
  mirror: boolean;
  differences: Difference[];
}

export const SCENE_W = 560;
export const SCENE_H = 420;
export const TOTAL_LEVELS = 18;

/** Deterministic PRNG (mulberry32) so every player sees the same puzzles. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEVEL_NAMES: Array<[string, string]> = [
  ["First Lantern", "Mei lights the first lantern of the festival."],
  ["Tea Stall Row", "Old Chen brews jasmine tea for the whole street."],
  ["Paper Moon", "A paper moon rises over the tiled roofs."],
  ["Cat on the Crates", "Mochi the cat guards the festival crates."],
  ["Balloon Seller", "Auntie Lin sells balloons shaped like goldfish."],
  ["Rain Umbrellas", "A soft rain makes every umbrella glow."],
  ["Flag Alley", "Prayer flags flutter above the narrow alley."],
  ["Noodle Steam", "Steam curls from the busiest noodle stall."],
  ["Mirror Market I", "The mirror stalls open — left and right swap places."],
  ["Mirror Market II", "Reflections multiply in the glass lantern shop."],
  ["Mirror Market III", "Even the cat looks twice at her reflection."],
  ["Mirror Market IV", "The last mirror stall hides the trickiest changes."],
  ["Firefly Bridge", "Fireflies gather where the canal bends."],
  ["Drum Tower", "The drum tower counts down to the parade."],
  ["Koi Canal", "Koi lanterns swim along the dark canal."],
  ["Firework Eve", "The sky rehearses for tomorrow's fireworks."],
  ["Grand Parade", "Every stall on the street joins the parade."],
  ["The Eighteenth Lantern", "Mei hangs the final lantern. The festival is whole."],
];

/**
 * Anchor points for every mutable element in the scene. Each difference is
 * bound to one anchor so the drawn change and the click target always agree.
 */
const ANCHORS: Array<{ kind: DifferenceKind; x: number; y: number; r: number; label: string }> = [
  { kind: "moon-size", x: 492, y: 52, r: 34, label: "The moon changed size" },
  { kind: "star-missing", x: 96, y: 44, r: 24, label: "A bright star vanished" },
  { kind: "lantern-color", x: 70, y: 118, r: 26, label: "A lantern changed colour" },
  { kind: "lantern-color", x: 196, y: 96, r: 26, label: "A lantern changed colour" },
  { kind: "lantern-color", x: 322, y: 118, r: 26, label: "A lantern changed colour" },
  { kind: "lantern-color", x: 448, y: 96, r: 26, label: "A lantern changed colour" },
  { kind: "lantern-missing", x: 133, y: 142, r: 24, label: "A lantern is missing" },
  { kind: "lantern-missing", x: 385, y: 142, r: 24, label: "A lantern is missing" },
  { kind: "window-lit", x: 72, y: 196, r: 22, label: "A window went dark" },
  { kind: "window-lit", x: 490, y: 196, r: 22, label: "A window lit up" },
  { kind: "sign-text", x: 140, y: 238, r: 30, label: "The stall sign changed" },
  { kind: "sign-text", x: 420, y: 238, r: 30, label: "The stall sign changed" },
  { kind: "stall-awning", x: 140, y: 272, r: 34, label: "An awning changed stripes" },
  { kind: "stall-awning", x: 420, y: 272, r: 34, label: "An awning changed stripes" },
  { kind: "balloon-color", x: 262, y: 180, r: 24, label: "A balloon changed colour" },
  { kind: "umbrella-color", x: 308, y: 300, r: 28, label: "An umbrella changed colour" },
  { kind: "flag-flip", x: 280, y: 66, r: 26, label: "A flag flipped direction" },
  { kind: "cat-position", x: 96, y: 356, r: 28, label: "Mochi the cat moved" },
  { kind: "crate-count", x: 470, y: 362, r: 30, label: "A crate appeared" },
  { kind: "crate-count", x: 196, y: 368, r: 28, label: "A crate disappeared" },
];

/** Differences per level: gentle ramp 5 -> 9, mirror levels stay hard. */
export function differenceCount(levelIndex: number): number {
  if (levelIndex < 4) return 5;
  if (levelIndex < 8) return 6;
  if (levelIndex < 12) return 7;
  if (levelIndex < 16) return 8;
  return 9;
}

export function buildLevel(levelIndex: number, seedOverride?: number): Level {
  const [name, story] = LEVEL_NAMES[levelIndex % LEVEL_NAMES.length];
  const seed = seedOverride ?? 1000 + levelIndex * 7919;
  const rand = rng(seed);
  const pool = [...ANCHORS];
  // Fisher-Yates with the level seed: same level, same puzzle, every time.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const count = differenceCount(levelIndex);
  const differences = pool.slice(0, count).map((a, i) => ({
    id: `d${i}`,
    kind: a.kind,
    x: a.x,
    y: a.y,
    r: a.r,
    label: a.label,
  }));
  return {
    index: levelIndex,
    name,
    story,
    seed,
    mirror: levelIndex >= 8 && levelIndex < 12,
    differences,
  };
}

export function buildAllLevels(): Level[] {
  return Array.from({ length: TOTAL_LEVELS }, (_, i) => buildLevel(i));
}

/** Daily puzzle: seed derived from the calendar date, same for everyone. */
export function dailyLevel(date: Date = new Date()): Level {
  const key = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
  const level = buildLevel(key % TOTAL_LEVELS, key * 31 + 7);
  return { ...level, name: "Daily Lantern", story: "One shared puzzle for today. Come back tomorrow." };
}

/** Judge a click in scene coordinates. Returns the hit difference or null. */
export function judgeClick(
  level: Level,
  found: ReadonlySet<string>,
  x: number,
  y: number,
): Difference | null {
  for (const d of level.differences) {
    if (found.has(d.id)) continue;
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}

export function isLevelComplete(level: Level, found: ReadonlySet<string>): boolean {
  return level.differences.every((d) => found.has(d.id));
}

/** Score: base per find, combo multiplier, time bonus, hint/mistake penalties. */
export function scoreFor(opts: {
  found: number;
  bestCombo: number;
  secondsLeft: number;
  hintsUsed: number;
  mistakes: number;
  hardcore: boolean;
}): number {
  const base = opts.found * 100;
  const combo = Math.max(0, opts.bestCombo - 1) * 25;
  const time = Math.max(0, opts.secondsLeft) * 2;
  const penalty = opts.hintsUsed * 40 + opts.mistakes * 15;
  const total = Math.max(0, base + combo + time - penalty);
  return opts.hardcore ? Math.round(total * 1.5) : total;
}

const here = dirname(fileURLToPath(import.meta.url));

export function startServer(port = Number(process.env.PORT ?? 8080)) {
  const server = createServer(async (req, res) => {
    try {
      if (req.url === "/api/levels.json") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ levels: buildAllLevels(), daily: dailyLevel() }));
        return;
      }
      const html = await readFile(join(here, "game", "index.html"), "utf8");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
    } catch {
      res.writeHead(500, { "content-type": "text/plain" });
      res.end("game file missing");
    }
  });
  server.listen(port, () => {
    console.log(`Lantern Festival listening on http://localhost:${port}`);
  });
  return server;
}

/**
 * Hand the game in, exactly as the kit starter does: copy game/ and
 * screenshots/ beside this file into `out`, then write dossier.json with
 * buildDossier under the scorer's caps (reference/gate.json). Only
 * text_max_bytes shapes the dossier bytes; the other caps refuse an entry
 * the scorer would refuse (over 4 screenshots or one over 256 KiB, and so
 * on), so a local run fails here instead of at grading.
 */
export function writeDossier(out: string): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, "game"), join(out, "game"), { recursive: true });
  mkdirSync(join(out, "screenshots"), { recursive: true });
  if (existsSync(join(here, "screenshots"))) {
    cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
  }
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync("/output") ? "/output" : undefined);
  if (out !== undefined) {
    writeDossier(out);
    console.log(`Lantern Festival handed in: game/, screenshots/ and dossier.json written to ${out}`);
  } else {
    startServer();
  }
}
