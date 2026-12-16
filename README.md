[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lantern Market — Spot the Difference

A night-market spot-the-difference game. Two hand-drawn canvas pictures of the
same market stall sit side by side, and seven things quietly changed between
them: a lantern swapped colour, the crescent moon filled in, the stall sign
gained (or lost) a letter, a string bulb went out, a bunting flag changed, one
piece of foreground goods appeared or vanished, and the market cat lost its red
scarf. Find all seven before the lanterns dim.

## How to play

- **Three levels** — Fruit Stall, Lantern Wall, and Noodle Cart — each with its
  own palette, sign, and goods. Later levels shrink the click radius and the
  clock (3:00 → 2:45 → 2:30), so the hunt tightens.
- **Click either picture** where you spot a change. A correct find rings both
  panels with a glowing marker and tick badge and chimes; a wrong click flashes
  a red cross and costs 5 seconds.
- **Found X/7 · Y left** counter, countdown bar that turns red under 30 seconds,
  and a score that rewards fast finds and leftover time.
- **Three hints** per level pulse a dashed ring around one hidden difference
  (−40 points each).
- **Keyboard:** `H` hint, `R` restart, `1`–`3` choose level, `N` / `Enter` next.
- Win screen with a 1–3 star rating based on time left and misclicks.
- All art is drawn in code on canvas and all sound is synthesised with
  WebAudio — no images, fonts, or network requests.

## How to run

Serve the `game/` folder with any static HTTP server and open it in desktop
Chrome, for example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

To hand the entry in (copies `game/` and `screenshots/` to the output folder
and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic renders via `?shot=play`, `?shot=start`,
`?shot=level2`, and `?shot=win` (see `shots.json`).

## Files

- `main.ts` — hand-in program: copies the game and screenshots, writes the dossier.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `game/index.html` — page shell: masthead, HUD, twin panels, footer.
- `game/style.css` — night-market page styling.
- `game/src/levels-lantern-market.js` — the three levels and their seven differences each.
- `game/src/draw-market-scene.js` — paints one market panel; the altered twin flips seven hooks.
- `game/src/game-state.js` — pure rules: found set, clock, score, hints, misclicks, stars.
- `game/src/input.js` — mouse panel clicks and keyboard shortcuts.
- `game/src/audio.js` — synthesised WebAudio chimes, thud, and fanfare.
- `game/src/main.js` — glue: markers, hint ring, HUD, overlays, clock loop, `?shot=` modes.
- `screenshots/` — four real browser renders; `1-play.jpg` is the cover.
- `shots.json` — the screenshot queries that produced them.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
