// Logic tests for Lantern Festival V4. Run: node --test main.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ACHIEVEMENTS, accuracy, buildAllLevels, buildLevel, dailyLevel,
  differenceCount, ghostFoundAt, ghostInterval, isLevelComplete,
  isMirrorLevel, judgeClick, MODES, rankTitle, scoreFor, TOTAL_LEVELS,
  zenScore,
} from "./main.ts";

test("24 levels, difference ramp 5..10, 180 differences total", () => {
  const levels = buildAllLevels();
  assert.equal(levels.length, TOTAL_LEVELS);
  assert.equal(levels.length, 24);
  let total = 0;
  for (const lvl of levels) {
    assert.equal(lvl.differences.length, differenceCount(lvl.index));
    total += lvl.differences.length;
    const keys = new Set(lvl.differences.map((d) => `${d.kind}@${d.x}`));
    assert.equal(keys.size, lvl.differences.length, "no duplicate anchors in a level");
    for (const d of lvl.differences) {
      assert.ok(d.x >= 0 && d.x <= 560 && d.y >= 0 && d.y <= 420, "anchor inside scene");
      assert.ok(d.r >= 20, "click radius generous enough");
      assert.ok(d.label.length > 8, "every difference has a checklist label");
    }
  }
  assert.equal(total, 180);
  assert.equal(differenceCount(0), 5);
  assert.equal(differenceCount(23), 10);
});

test("mirror chapters are Mirror Market 9-12 and Mirror Dawn 21-24", () => {
  const mirror = buildAllLevels().filter((l) => l.mirror).map((l) => l.index);
  assert.deepEqual(mirror, [8, 9, 10, 11, 20, 21, 22, 23]);
  assert.equal(isMirrorLevel(18), false, "Dawn Market opener is not mirrored");
  assert.equal(isMirrorLevel(23), true);
});

test("Dawn Market chapter: levels 19-24 named, finale has 10 differences", () => {
  const levels = buildAllLevels();
  assert.equal(levels[18].name, "Dawn Market");
  assert.equal(levels[23].name, "The Twenty-Fourth Lantern");
  assert.equal(levels[23].differences.length, 10);
  assert.equal(new Set(levels.map((l) => l.name)).size, 24, "level names unique");
});

test("levels are deterministic; daily is stable within a day, changes next day", () => {
  assert.deepEqual(buildLevel(19), buildLevel(19));
  const a = dailyLevel(new Date(2026, 11, 17, 9, 0));
  const b = dailyLevel(new Date(2026, 11, 17, 23, 59));
  const c = dailyLevel(new Date(2026, 11, 18, 0, 1));
  assert.deepEqual(a.differences, b.differences);
  assert.notDeepEqual(a.differences, c.differences);
});

test("click judging: centre hits, far miss, found ones are skipped", () => {
  const lvl = buildLevel(18);
  const found = new Set<string>();
  const d0 = lvl.differences[0];
  assert.equal(judgeClick(lvl, found, d0.x, d0.y)?.id, d0.id);
  assert.equal(judgeClick(lvl, found, 280, 410), null);
  found.add(d0.id);
  assert.notEqual(judgeClick(lvl, found, d0.x, d0.y)?.id, d0.id);
});

test("win detection needs every difference", () => {
  const lvl = buildLevel(23);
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

test("ghost race: rival finds on a schedule, faster on later levels, capped", () => {
  assert.equal(ghostInterval(0), 13);
  assert.equal(ghostInterval(23), 6);
  const lvl = buildLevel(13);
  assert.equal(ghostFoundAt(lvl, 0), 0);
  assert.equal(ghostFoundAt(lvl, ghostInterval(13) * 3 + 1), 3);
  assert.equal(ghostFoundAt(lvl, 100000), lvl.differences.length, "ghost caps at level total");
});

test("zen scoring ignores mistakes and hints; accuracy and ranks behave", () => {
  assert.equal(zenScore(9, 1), 900);
  assert.equal(zenScore(9, 5), 1000);
  assert.equal(accuracy(9, 0), 100);
  assert.equal(accuracy(9, 1), 90);
  assert.equal(accuracy(0, 0), 100);
  assert.equal(rankTitle(100, 60, 0), "Lantern Master");
  assert.equal(rankTitle(90, 300, 0), "Sharp-Eyed Keeper");
  assert.equal(rankTitle(40, 300, 3), "Wandering Guest");
});

test("six modes and eight achievements are declared", () => {
  assert.deepEqual([...MODES], ["story", "blitz", "daily", "hardcore", "zen", "ghost"]);
  assert.equal(ACHIEVEMENTS.length, 8);
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, 8);
});

test("game/index.html anchors match main.ts anchors exactly (24 anchors)", () => {
  const html = readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
  const ts = readFileSync(new URL("./main.ts", import.meta.url), "utf8");
  const grab = (src: string) =>
    [...src.matchAll(/kind: "([\w-]+)", x: (\d+), y: (\d+), r: (\d+)/g)]
      .map((m) => m.slice(1).join(":")).sort();
  assert.deepEqual(grab(html), grab(ts));
  assert.equal(grab(html).length, 24);
});

test("game is self-contained and ships all six modes + checklist + race bar", () => {
  const html = readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
  assert.ok(!/https?:\/\//.test(html), "no external URLs");
  assert.ok(!/<script[^>]+src=/.test(html), "no external scripts");
  assert.ok(!/<link[^>]+href=/.test(html), "no external stylesheets");
  for (const mode of MODES) {
    assert.ok(html.includes(`data-mode="${mode}"`), `mode ${mode} present`);
  }
  assert.ok(html.includes("localStorage"), "progress persists");
  assert.ok(html.includes('id="checklist"'), "named checklist present");
  assert.ok(html.includes('id="race"'), "ghost race bar present");
  assert.ok(html.includes("TOTAL_LEVELS = 24"), "24 levels in the game");
  assert.ok(html.includes("Dawn Market"), "dawn chapter present");
});
