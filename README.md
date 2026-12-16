[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/tungviperls-rgb/spot-difference-lantern-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lantern Market — Spot the Difference: 12 Stalls, 84 Differences

Festival night, and the twelve great lanterns of the night market have gone
dark. A spot-the-difference campaign across **12 stalls × 7 differences = 84
planted changes**: two hand-drawn canvas pictures of the same stall sit side
by side, and seven things quietly changed between them — a lantern swapped
colour, the crescent moon filled in, the stall sign gained or lost a letter,
a string bulb went out, a bunting flag changed, one piece of foreground goods
appeared or vanished, and the market cat lost its scarf. Find all seven to
light that stall's festival lantern; light all twelve and the festival begins.
The string of twelve tiny lanterns across the top of every scene — and the
HUD counter — tracks the story as you go.

## How to play

- **Twelve levels** — Fruit Stall, Lantern Wall, Noodle Cart, Tea House, Spice
  Market, Flower Cart, Sweet Shop, Paper Suns, then the Mirror Mode stalls:
  Dumpling Den, Jasmine Tea, Orchid Cart, and Festival Gate. Each stall has
  its own palette, sign, goods (fruit, lanterns, noodles, tea, spices,
  flowers, sweets), scarf and bunting colours, and seeded crowd of stars,
  windows and fireflies. Later stalls shrink the click radius and the clock
  (3:00 → 2:05), so the hunt tightens.
- **Mirror Mode (stalls 9–12)** — the right-hand picture is flipped
  left-to-right, so every change must be matched in reverse. The banner, the
  panel tag, and the stall picker all flag it while it is active.
- **Click either picture** where you spot a change. A correct find rings both
  panels with a glowing marker and tick badge and chimes; a wrong click flashes
  a red cross, costs 5 seconds, and breaks your combo.
- **Combo streaks** — consecutive finds without a misclick build a combo shown
  on the HUD; from the second find in a row each find earns a bonus of
  (streak − 1) × 25 points, and the chime climbs in pitch with the streak.
- **Found X/7 · Y left** counter with a seven-segment progress bar, a
  Level X/12 banner with the stall name, festival lanterns lit X/12, a
  countdown bar that turns red under 30 seconds, and a score that rewards
  fast finds, combos, and leftover time.
- **Three hints** per level pulse a dashed ring around one hidden difference
  (−40 points each).
- **Keyboard:** `H` hint, `R` restart, `1`–`9` and `Q`/`W`/`E` choose stall
  1–12, `N` / `Enter` next.
- Win screen with a 1–3 star rating, best combo, the lantern row, and the
  next chapter of the story; clearing the Festival Gate ends it.
- All art is drawn in code on canvas — far skyline and pagoda, rooftops,
  scrolls, garlands, cobble reflections, petals, fireflies — and all sound
  is synthesised with WebAudio: no images, fonts, or network requests.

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

Screenshots are deterministic renders via `?shot=play` (stall 9, Mirror Mode,
mid-combo), `?shot=start` (the twelve-stall story card), `?shot=level12`
(the Festival Gate), and `?shot=win` (all twelve lanterns lit) — see
`shots.json`.

## Files

- `main.ts` — hand-in program: copies the game and screenshots, writes the dossier.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.
- `game/index.html` — page shell: masthead with twelve-stall picker, level banner, HUD, twin panels, footer.
- `game/style.css` — night-market page styling.
- `game/src/levels-lantern-market.js` — the twelve stalls, their seven differences each (84 total), Mirror Mode flags.
- `game/src/draw-market-scene.js` — paints one market panel; the altered twin flips seven hooks.
- `game/src/game-state.js` — pure rules: found set, clock, score, combo streak, hints, misclicks, lit lanterns, stars.
- `game/src/input.js` — mouse panel clicks and keyboard shortcuts.
- `game/src/audio.js` — synthesised WebAudio chimes, thud, and fanfare.
- `game/src/main.js` — glue: markers, Mirror Mode panel flip, hint ring, HUD, story overlays, clock loop, `?shot=` modes.
- `screenshots/` — four real browser renders; `1-play.jpg` is the cover.
- `shots.json` — the screenshot queries that produced them.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
