[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lantern Festival — Spot the Difference

A spot-the-difference game set on one festival street that keeps changing,
from first lantern to dawn market. Two pictures, a handful of quiet changes:
a lantern turns teal, a tea sign becomes MINT, the moon shrinks, the tower
clock jumps, Mochi the cat and Bun the dog slip to new spots. Find them all
before the lanterns burn down — or race the ghost who is finding them too.

Competition: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

## What's inside

- **Story mode — 24 levels, 180 differences.** Follow Mei hanging twenty-four
  lanterns, from *First Lantern* through the *Dawn Market* chapter (levels
  19–24, the sky lightens toward morning) to *The Twenty-Fourth Lantern*.
  Differences ramp from 5 to 10 per level, each with its own palette and
  story beat. 24 mutable elements: lanterns, signs, awnings, moon, star,
  windows, flags, balloons, umbrella, crates, firework, kite, tower clock,
  Mochi the cat and Bun the dog.
- **Two mirror chapters.** Mirror Market (levels 9–12) and Mirror Dawn
  (levels 21–24): the right picture is mirrored — every change is still
  there, flipped. Clicks are un-mirrored for you.
- **Six modes.** Blitz (90 seconds, endless streets, wrong clicks cost 3s,
  combo multiplier up to x9); Daily Lantern (one shared date-seeded puzzle,
  streak counter); Hardcore (no hints, three mistakes ends the night, 1.5x
  score); **Zen** (no clock, unlimited hints, mistakes cost nothing); and
  **Ghost Race** (a rival ghost finds one difference every few seconds —
  the race bar shows who leads; finish first for a +300 bonus).
- **Named checklist + numbered rings.** Every find is named in a checklist
  under the boards ("✓ 3. The tower clock jumped") while the rest stay
  "? ? ?", and green rings carry numbers matching the checklist.
- **Achievements + ranks.** Eight badges (First Lantern … Twenty-Four
  Lanterns) on the menu, unlocks announced on the win card, which also
  shows accuracy %, a rank title (Lantern Master … Wandering Guest), best
  combo, time, bonuses, penalties and total festival stars.
- **Smart hints.** Three escalating stages: quadrant → neighbourhood ring →
  exact ring, so a hint helps without giving the answer away at once.
- **Juice:** particle bursts, floating score popups, combo streaks, panel
  shake on mistakes, WebAudio chimes (mutable), stars per level, and full
  progress saved in `localStorage`.
- **Hand-painted scene, zero assets.** The whole street — stalls, signs,
  balloon seller, umbrella walker, drum tower, firework, kite, fireflies,
  Mochi and Bun — is drawn
  procedurally on canvas. No images, no CDN, no network: the game is one
  self-contained HTML file and works offline. Responsive down to phones
  (panels stack).

## How to play

1. Pick a mode (Story is the main journey).
2. Compare the ORIGINAL (left) with the changed picture (right).
3. Click a difference on **either** picture. Green rings mark finds.
4. Fast consecutive finds build your combo; mistakes break it.
5. Finish a level for stars, a time bonus, and the next lantern.

## Run it

```bash
node main.ts          # Node >= 22, no dependencies
# open http://localhost:8080
```

Or just open `game/index.html` in any browser — it is fully self-contained.
`main.ts` also serves the deterministic level manifest at `/api/levels.json`.

Hand-in mode copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` there with the vendored make.fun library:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Test

```bash
node --test main.test.ts
```

Tests (12) cover the 24-level ramp and 180-difference total, both mirror
chapters, the Dawn Market finale, determinism (including the daily seed),
click judging, win detection, scoring, the ghost-race schedule, Zen scoring,
accuracy/ranks, the six modes and eight achievements, that the HTML and
TypeScript anchor tables match exactly (24 anchors), and that the game makes
no network requests.

## Layout

- `main.ts` — entrypoint: hand-in (dossier) + static server + shared level/scoring logic
- `main.test.ts` — logic tests
- `game/index.html` — the complete game (scene painter + UI + modes)
- `screenshots/` — 1280x800 JPEG captures from the running game (`1-play.jpg` is the cover)
- `vendor/makefun-game.ts` — vendored make.fun library (`buildDossier`), unmodified
