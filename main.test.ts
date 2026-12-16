// Logic tests for Lantern Festival V3. Run: node --test main.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildAllLevels, buildLevel, dailyLevel, differenceCount,
  isLevelComplete, judgeClick, scoreFor, TOTAL_LEVELS,
} from "./main.ts";

test("18 levels, difference ramp 5..9, 122 differences total", () => {
  const levels = buildAllLevels();
  assert.equal(levels.length, TOTAL_LEVELS);
  assert.equal(levels.length, 18);
  let total = 0;
  for (const lvl of levels) {
    assert.equal(lvl.differences.length, differenceCount(lvl.index));
    total += lvl.differences.length;
    const keys = new Set(lvl.differences.map((d) => `${d.kind}@${d.x}`));
    assert.equal(keys.size, lvl.differences.length, "no duplicate anchors in a level");
    for (const d of lvl.differences) {
      assert.ok(d.x >= 0 && d.x <= 560 && d.y >= 0 && d.y <= 420, "anchor inside scene");
      assert.ok(d.r >= 20, "click radius generous enough");
    }
  }
  assert.equal(total, 122);
});

test("mirror levels are exactly 9-12 (indexes 8-11)", () => {
  const mirror = buildAllLevels().filter((l) => l.mirror).map((l) => l.index);
  assert.deepEqual(mirror, [8, 9, 10, 11]);
});

test("levels are deterministic; daily is stable within a day, changes next day", () => {
  assert.deepEqual(buildLevel(7), buildLevel(7));
  const a = dailyLevel(new Date(2026, 11, 17, 9, 0));
  const b = dailyLevel(new Date(2026, 11, 17, 23, 59));
  const c = dailyLevel(new Date(2026, 11, 18, 0, 1));
  assert.deepEqual(a.differences, b.differences);
  assert.notDeepEqual(a.differences, c.differences);
});

test("click judging: centre hits, far miss, found ones are skipped", () => {
  const lvl = buildLevel(0);
  const found = new Set<string>();
  const d0 = lvl.differences[0];
  assert.equal(judgeClick(lvl, found, d0.x, d0.y)?.id, d0.id);
  assert.equal(judgeClick(lvl, found, 280, 410), null);
  found.add(d0.id);
  assert.notEqual(judgeClick(lvl, found, d0.x, d0.y)?.id, d0.id);
});

test("win detection needs every difference", () => {
  const lvl = buildLevel(17);
  const found = new Set(lvl.differences.map((d) => d.id));
  assert.equal(isLevelComplete(lvl, found), true);
  found.delete(lvl.differences[0].id);
  assert.equal(isLevelComplete(lvl, found), false);
});

test("scoring: combo and time add, hints/mistakes subtract, hardcore x1.5", () => {
  const base = scoreFor({ found: 6, bestCombo: 1, secondsLeft: 0, hintsUsed: 0, mistakes: 0, hardcore: false });
  assert.equal(base, 600);
  const rich = scoreFor({ found: 6, bestCombo: 5, secondsLeft: 60, hintsUsed: 1, mistakes: 2, hardcore: false });
  assert.equal(rich, 600 + 100 + 120 - 40 - 30);
  assert.equal(
    scoreFor({ found: 6, bestCombo: 1, secondsLeft: 0, hintsUsed: 0, mistakes: 0, hardcore: true }),
    900,
  );
  assert.equal(
    scoreFor({ found: 0, bestCombo: 1, secondsLeft: 0, hintsUsed: 9, mistakes: 9, hardcore: false }),
    0,
    "score never goes negative",
  );
});

test("game/index.html anchors match main.ts anchors exactly", () => {
  const html = readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
  const ts = readFileSync(new URL("./main.ts", import.meta.url), "utf8");
  const grab = (src: string) =>
    [...src.matchAll(/kind: "([\w-]+)", x: (\d+), y: (\d+), r: (\d+)/g)]
      .map((m) => m.slice(1).join(":")).sort();
  assert.deepEqual(grab(html), grab(ts));
  assert.equal(grab(html).length, 20);
});

test("game is self-contained: no network, CDN, or external assets", () => {
  const html = readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
  assert.ok(!/https?:\/\//.test(html), "no external URLs");
  assert.ok(!/<script[^>]+src=/.test(html), "no external scripts");
  assert.ok(!/<link[^>]+href=/.test(html), "no external stylesheets");
  for (const mode of ["story", "blitz", "daily", "hardcore"]) {
    assert.ok(html.includes(`data-mode="${mode}"`), `mode ${mode} present`);
  }
  assert.ok(html.includes("localStorage"), "progress persists");
});
