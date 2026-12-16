[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lantern Festival — Spot the Difference

A spot-the-difference game set on one festival street that keeps changing.
Two pictures, a handful of quiet changes: a lantern turns teal, a tea sign
becomes MINT, the moon shrinks, Mochi the cat slips to a new spot. Find them
all before the lanterns burn down.

Competition: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

## What's inside

- **Story mode — 18 levels.** Follow Mei hanging eighteen lanterns, from
  *First Lantern* to *The Eighteenth Lantern*. Differences ramp from 5 to 9
  per level (122 in total), each level with its own palette and story beat.
- **Mirror Market (levels 9–12).** The right picture is mirrored — every
  change is still there, flipped. Clicks are un-mirrored for you.
- **Blitz mode.** 90 seconds, endless streets, wrong clicks cost 3 seconds.
  Chain finds within 6 seconds to build a combo multiplier up to x9.
- **Daily Lantern.** One shared puzzle per day, seeded by the calendar date,
  with a streak counter.
- **Hardcore mode.** No hints, three mistakes ends the night, 1.5x score.
- **Smart hints.** Three escalating stages: quadrant → neighbourhood ring →
  exact ring, so a hint helps without giving the answer away at once.
- **Juice:** particle bursts, floating score popups, combo streaks, panel
  shake on mistakes, WebAudio chimes (mutable), stars per level, and full
  progress saved in `localStorage`.
- **Hand-painted scene, zero assets.** The whole street — stalls, signs,
  balloon seller, umbrella walker, drum tower, fireflies, Mochi — is drawn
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

Tests cover the level ramp and total difference count, mirror-level range,
determinism (including the daily seed), click judging, win detection,
scoring, that the HTML and TypeScript anchor tables match exactly, and that
the game makes no network requests.

## Layout

- `main.ts` — entrypoint: hand-in (dossier) + static server + shared level/scoring logic
- `main.test.ts` — logic tests
- `game/index.html` — the complete game (scene painter + UI + modes)
- `screenshots/` — 1280x800 JPEG captures from the running game (`menu.jpg` is the cover)
- `vendor/makefun-game.ts` — vendored make.fun library (`buildDossier`), unmodified
