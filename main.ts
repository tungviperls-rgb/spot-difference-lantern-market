// Lantern Festival — Spot the Difference (V4: Dawn Market + Ghost Race)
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
  | "star-missing"
  | "firework-color"
  | "kite-color"
  | "clock-hands"
  | "dog-position";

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
export const TOTAL_LEVELS = 24;
/** Six play modes; Zen is untimed, Ghost Race pits you against a rival finder. */
export const MODES = ["story", "blitz", "daily", "hardcore", "zen", "ghost"] as const;
export type Mode = (typeof MODES)[number];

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
  ["Dawn Market", "Grey light, fresh steam — the morning market opens under the lanterns."],
  ["Kite Over the Canal", "A paper kite climbs to greet the first birds."],
  ["Mirror Dawn I", "Dawn in the mirror stalls: the street reflects itself awake."],
  ["Mirror Dawn II", "Two suns, two streets — only one set of changes is real."],
  ["Mirror Dawn III", "Mochi chases her reflection through the waking market."],
  ["The Twenty-Fourth Lantern", "Mei hangs one last lantern for the road home. Ten changes hide here."],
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
  { kind: "firework-color", x: 168, y: 64, r: 30, label: "The firework changed colour" },
  { kind: "kite-color", x: 392, y: 58, r: 28, label: "The kite changed colour" },
  { kind: "clock-hands", x: 280, y: 205, r: 24, label: "The tower clock jumped" },
  { kind: "dog-position", x: 330, y: 392, r: 26, label: "Bun the dog trotted off" },
];

/** Differences per level: ramp 5 -> 10 across 24 levels (180 in total). */
export function differenceCount(levelIndex: number): number {
  if (levelIndex < 4) return 5;
  if (levelIndex < 8) return 6;
  if (levelIndex < 12) return 7;
  if (levelIndex < 16) return 8;
  if (levelIndex < 20) return 9;
  return 10;
}

/** Mirror chapters: Mirror Market (9-12) and Mirror Dawn (21-24). */
export function isMirrorLevel(levelIndex: number): boolean {
  return (levelIndex >= 8 && levelIndex < 12) || levelIndex >= 20;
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
    mirror: isMirrorLevel(levelIndex),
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

/**
 * Ghost Race rival: finds one difference every `ghostInterval` seconds
 * (faster on later levels), so the race bar creeps up while you search.
 */
export function ghostInterval(levelIndex: number): number {
  return Math.max(6, 13 - Math.floor(levelIndex / 3));
}
export function ghostFoundAt(level: Level, elapsedSeconds: number): number {
  return Math.min(level.differences.length, Math.floor(elapsedSeconds / ghostInterval(level.index)));
}

/** Zen mode: no clock, unlimited hints, mistakes never cost points. */
export function zenScore(found: number, bestCombo: number): number {
  return found * 100 + Math.max(0, bestCombo - 1) * 25;
}

/** Accuracy + a festival rank title for the win card. */
export function accuracy(found: number, mistakes: number): number {
  return found + mistakes === 0 ? 100 : Math.round((found / (found + mistakes)) * 100);
}
export function rankTitle(acc: number, seconds: number, hintsUsed: number): string {
  if (acc === 100 && hintsUsed === 0 && seconds < 90) return "Lantern Master";
  if (acc >= 90 && hintsUsed === 0) return "Sharp-Eyed Keeper";
  if (acc >= 75) return "Festival Watcher";
  if (acc >= 50) return "Lantern Apprentice";
  return "Wandering Guest";
}

/** Achievement badges shown on the menu and unlocked on the win card. */
export const ACHIEVEMENTS = [
  { id: "first-find", name: "First Lantern", how: "Find your first difference" },
  { id: "combo-5", name: "Combo Keeper", how: "Reach a x5 combo" },
  { id: "flawless", name: "Flawless Night", how: "Finish a level with no mistakes or hints" },
  { id: "mirror-master", name: "Mirror Master", how: "Clear a Mirror Market or Mirror Dawn level" },
  { id: "dawn", name: "Dawn Walker", how: "Reach the Dawn Market (level 19)" },
  { id: "ghost-beater", name: "Ghost Beater", how: "Beat the ghost in Ghost Race" },
  { id: "daily-3", name: "Three-Day Streak", how: "Keep a 3-day Daily Lantern streak" },
  { id: "all-stars", name: "Twenty-Four Lanterns", how: "Earn a star on all 24 levels" },
] as const;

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
