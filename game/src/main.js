// Lantern Market glue: draws both panels with found markers, hint ring
// and misclick cross, keeps the HUD honest, runs the clock, shows the
// start / win / time-up cards, and wires clicks and keys into the rules
// in game-state.js. In Mirror Mode (stalls 9-12) the right panel is
// painted flipped and its markers/hint ring are mirrored to match.
// A ?shot=play|start|level12|win query freezes a deterministic
// mid-game moment for screenshots.

import { LEVELS } from "./levels-lantern-market.js";
import { drawMarketScene } from "./draw-market-scene.js";
import {
  createGame, currentLevel, remainingCount, startLevel, clickPanel,
  useHint, tickClock, starRating, formatClock,
} from "./game-state.js";
import { bindPanelClicks, bindKeys } from "./input.js";
import {
  playFindChime, playMisclickThud, playHintShimmer, playWinFanfare, playLoseTone,
} from "./audio.js";

const leftCanvas = document.getElementById("panel-left");
const rightCanvas = document.getElementById("panel-right");
const foundCounter = document.getElementById("found-counter");
const timerEl = document.getElementById("timer");
const timerFill = document.getElementById("timer-fill");
const scoreEl = document.getElementById("score");
const hintButton = document.getElementById("hint-button");
const restartButton = document.getElementById("restart-button");
const messageEl = document.getElementById("message");
const overlay = document.getElementById("overlay");
const levelTabs = [...document.querySelectorAll(".level-tab")];
const levelChip = document.getElementById("level-chip");
const levelName = document.getElementById("level-name");
const mirrorBadge = document.getElementById("mirror-badge");
const lanternsLit = document.getElementById("lanterns-lit");
const segments = [...document.querySelectorAll("#progress-segments .segment")];
const comboBadge = document.getElementById("combo-badge");
const rightTag = document.getElementById("right-tag");

const game = createGame(LEVELS);
const foundAt = new Map();
let scoreAtLevelStart = 0;
let frozenNow = null;

function now() {
  return frozenNow ?? performance.now();
}

function beginLevel(index, resetScore = false) {
  if (resetScore) game.score = 0;
  scoreAtLevelStart = game.score;
  foundAt.clear();
  startLevel(game, index, true);
  hideOverlay();
  render();
}

function drawFoundMarker(ctx, diff, ageMs) {
  const pop = Math.min(1, ageMs / 260);
  const ease = 1 + Math.sin(pop * Math.PI) * 0.18;
  const rx = Math.max(30, Math.min(56, diff.r)) * ease;
  const ry = rx * 0.8;
  ctx.save();
  ctx.lineWidth = 7;
  ctx.strokeStyle = "rgba(20,60,10,0.85)";
  ctx.beginPath();
  ctx.ellipse(diff.x, diff.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = "#8dff6a";
  ctx.shadowColor = "rgba(141,255,106,0.9)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(diff.x, diff.y, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // Tick badge on the ring's shoulder.
  const bx = diff.x + rx * 0.78;
  const by = diff.y - ry * 0.78;
  ctx.fillStyle = "#2f9e1f";
  ctx.beginPath();
  ctx.arc(bx, by, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 5);
  ctx.lineTo(bx + 7, by - 6);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, diff, timeMs) {
  const pulse = 1 + Math.sin(timeMs / 160) * 0.1;
  const rx = Math.max(34, diff.r + 8) * pulse;
  ctx.save();
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "#ffd166";
  ctx.shadowColor = "rgba(255,209,102,0.95)";
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.ellipse(diff.x, diff.y, rx, rx * 0.82, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawMisclickCross(ctx, misclick, timeMs) {
  const age = timeMs - misclick.at;
  if (age > 750) return;
  ctx.save();
  ctx.globalAlpha = 1 - age / 750;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#ff5964";
  ctx.shadowColor = "rgba(255,89,100,0.9)";
  ctx.shadowBlur = 10;
  const r = 15;
  ctx.beginPath();
  ctx.moveTo(misclick.x - r, misclick.y - r);
  ctx.lineTo(misclick.x + r, misclick.y + r);
  ctx.moveTo(misclick.x + r, misclick.y - r);
  ctx.lineTo(misclick.x - r, misclick.y + r);
  ctx.stroke();
  ctx.restore();
}

function drawPanel(canvas, altered, panelName) {
  const ctx = canvas.getContext("2d");
  const level = currentLevel(game);
  const mirrored = altered && level.mirror;
  if (mirrored) {
    // Mirror Mode: paint the changed twin flipped left-to-right.
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    drawMarketScene(ctx, level, altered, game.litStalls.size);
    ctx.restore();
  } else {
    drawMarketScene(ctx, level, altered, game.litStalls.size);
  }
  const place = (diff) => (mirrored ? { ...diff, x: canvas.width - diff.x } : diff);
  const timeMs = now();
  for (const diff of level.diffs) {
    if (game.foundIds.has(diff.id)) {
      drawFoundMarker(ctx, place(diff), timeMs - (foundAt.get(diff.id) ?? timeMs - 1000));
    }
  }
  if (game.hintId && timeMs < game.hintUntil) {
    const hinted = level.diffs.find((d) => d.id === game.hintId);
    if (hinted && !game.foundIds.has(hinted.id)) drawHintRing(ctx, place(hinted), timeMs);
  }
  if (game.lastMisclick && game.lastMisclick.panel === panelName) {
    drawMisclickCross(ctx, game.lastMisclick, timeMs);
  }
}

function renderHud() {
  const level = currentLevel(game);
  const found = game.foundIds.size;
  const left = remainingCount(game);
  foundCounter.innerHTML =
    `Found ${found}/${level.diffs.length} · <strong>${left} left</strong>`;
  levelChip.textContent = `Level ${game.levelIndex + 1}/${LEVELS.length}`;
  levelName.textContent = level.name;
  mirrorBadge.hidden = !level.mirror;
  lanternsLit.textContent = `Festival lanterns lit ${game.litStalls.size}/${LEVELS.length}`;
  segments.forEach((seg, i) => seg.classList.toggle("on", i < found));
  comboBadge.textContent = game.streak >= 2
    ? `Combo ×${game.streak} · +${game.lastComboBonus}`
    : `Combo ×${game.streak}`;
  comboBadge.classList.toggle("hot", game.streak >= 2);
  rightTag.textContent = level.mirror ? "Mirror image — spot the changes" : "Spot the changes";
  timerEl.textContent = formatClock(game.secondsLeft);
  const share = Math.max(0, Math.min(1, game.secondsLeft / level.seconds));
  timerFill.style.width = `${share * 100}%`;
  const urgent = game.secondsLeft <= 30 && game.phase === "playing";
  timerEl.classList.toggle("urgent", urgent);
  timerFill.classList.toggle("urgent", urgent);
  scoreEl.textContent = String(game.score);
  hintButton.textContent = `Hint (${game.hintsLeft})`;
  hintButton.disabled = game.phase !== "playing" || game.hintsLeft <= 0;
  messageEl.textContent = game.message;
  messageEl.classList.toggle("bad", game.messageKind === "bad");
  levelTabs.forEach((tab, i) => tab.classList.toggle("active", i === game.levelIndex));
}

function render() {
  drawPanel(leftCanvas, false, "left");
  drawPanel(rightCanvas, true, "right");
  renderHud();
}

function hideOverlay() {
  overlay.hidden = true;
  overlay.innerHTML = "";
}

function lanternRow() {
  const dots = LEVELS.map((_, i) =>
    `<span class="festival-lantern${game.litStalls.has(i) ? " lit" : ""}"></span>`).join("");
  return `<div class="lantern-row">${dots}</div>
    <div class="lantern-caption">Festival lanterns lit ${game.litStalls.size}/${LEVELS.length}</div>`;
}

function showStartCard() {
  game.phase = "start";
  overlay.hidden = false;
  overlay.innerHTML = `
    <div class="overlay-card">
      <h2>Lantern Market — 12 Stalls, 84 Differences</h2>
      <p class="story">Festival night, and the twelve great lanterns have gone dark.
      At every stall, seven things changed between the two pictures — find them
      all to light that stall's lantern again.</p>
      ${lanternRow()}
      <p>Click each difference in either picture. Wrong clicks cost 5 seconds and
      break your combo; streaks of finds earn bonus points. Three hints per stall.
      Stalls 9–12 are <strong>Mirror Mode</strong>: the right picture is flipped.</p>
      <div class="level-cards">
        ${LEVELS.map((level, i) => `
          <button type="button" class="level-card${level.mirror ? " mirror-card" : ""}" data-start-level="${i}">
            <b>${i + 1}. ${level.name}${game.litStalls.has(i) ? " · lit" : ""}</b>
            <span>${level.tagline}</span>
            <span>7 differences · ${formatClock(level.seconds)}${level.mirror ? ` · <span class="mirror-tag">Mirror</span>` : ""}</span>
          </button>`).join("")}
      </div>
    </div>`;
  overlay.querySelectorAll("[data-start-level]").forEach((button) => {
    button.addEventListener("click", () => beginLevel(Number(button.dataset.startLevel), true));
  });
}

function showEndCard() {
  const level = currentLevel(game);
  overlay.hidden = false;
  if (game.phase === "won") {
    const stars = starRating(game);
    const starText = "★".repeat(stars) + "☆".repeat(3 - stars);
    const isLast = game.levelIndex === LEVELS.length - 1;
    const allLit = game.litStalls.size === LEVELS.length;
    overlay.innerHTML = `
      <div class="overlay-card">
        <h2>${allLit ? "All twelve lanterns blaze!" : `${level.name} complete!`}</h2>
        <div class="stars">${starText}</div>
        ${lanternRow()}
        <p class="story">${allLit
          ? "Every stall searched, every difference found — the festival can begin. The market cat approves."
          : `The ${level.name} lantern flares back to life. ${LEVELS.length - game.litStalls.size} still wait in the dark.`}</p>
        <p>All 7 differences found with ${formatClock(game.secondsLeft)} to spare ·
        best combo ×${game.bestStreak} · ${game.misclicks} misclick${game.misclicks === 1 ? "" : "s"} ·
        ${game.hintsLeft} hint${game.hintsLeft === 1 ? "" : "s"} left</p>
        <p>Score <strong>${game.score}</strong></p>
        <button type="button" class="big-button" id="next-button">
          ${isLast ? "Play again from the Fruit Stall" : `Next stall: ${LEVELS[game.levelIndex + 1].name}${LEVELS[game.levelIndex + 1].mirror ? " (Mirror Mode)" : ""}`}
        </button>
      </div>`;
    document.getElementById("next-button").addEventListener("click", goNext);
  } else if (game.phase === "lost") {
    overlay.innerHTML = `
      <div class="overlay-card">
        <h2>The lantern stays dark…</h2>
        ${lanternRow()}
        <p>You found ${game.foundIds.size} of 7 differences in ${level.name}.
        ${remainingCount(game)} stayed hidden in the market crowd, and this
        stall's festival lantern is still unlit.</p>
        <button type="button" class="big-button" id="retry-button">Try ${level.name} again</button>
      </div>`;
    document.getElementById("retry-button").addEventListener("click", restartLevel);
  }
}

function restartLevel() {
  game.score = scoreAtLevelStart;
  beginLevel(game.levelIndex);
}

function goNext() {
  if (game.phase === "start") beginLevel(0, true);
  else if (game.phase === "won") beginLevel((game.levelIndex + 1) % LEVELS.length);
  else if (game.phase === "lost") restartLevel();
}

function askHint() {
  const pick = useHint(game, now());
  if (pick) playHintShimmer();
  render();
}

bindPanelClicks(leftCanvas, rightCanvas, (x, y, panel) => {
  const before = new Set(game.foundIds);
  const result = clickPanel(game, x, y, panel);
  if (result === "found") {
    for (const id of game.foundIds) {
      if (!before.has(id)) foundAt.set(id, now());
    }
    if (game.phase === "won") {
      playWinFanfare();
      showEndCard();
    } else {
      playFindChime(game.foundIds.size + game.streak); // pitch climbs with the combo
    }
  } else if (result === "miss") {
    playMisclickThud();
    if (game.phase === "lost") {
      playLoseTone();
      showEndCard();
    }
  }
  render();
});

bindKeys({
  onHint: askHint,
  onRestart: () => { if (game.phase !== "start") restartLevel(); },
  onNext: goNext,
  onLevel: (index) => beginLevel(index, index === 0),
});

hintButton.addEventListener("click", askHint);
restartButton.addEventListener("click", () => {
  if (game.phase !== "start") restartLevel();
});
levelTabs.forEach((tab, i) => {
  tab.addEventListener("click", () => beginLevel(i, i === 0));
});

// Deterministic screenshot moments: ?shot=play|start|level12|win
// (level2 / level4 kept as aliases). The cover shot is a real Mirror
// Mode moment at stall 9 of 12, mid-combo, with eight lanterns lit.
function applyShotMode(shot) {
  frozenNow = 100000;
  const settle = (ids) => {
    for (const id of ids) {
      game.foundIds.add(id);
      foundAt.set(id, frozenNow - 2000);
    }
  };
  const lightThrough = (index) => {
    game.litStalls = new Set(Array.from({ length: index }, (_, i) => i));
  };
  if (shot === "play") {
    beginLevel(8, true); // Dumpling Den, first Mirror Mode stall
    lightThrough(8);
    settle(["hero-lantern", "stall-sign", "market-cat"]);
    game.secondsLeft = 88;
    game.score = 2450;
    game.hintsLeft = 2;
    game.streak = 3;
    game.bestStreak = 3;
    game.lastComboBonus = 50;
    game.hintId = "string-bulb";
    game.hintUntil = frozenNow + 60000;
    game.message = "The cat lost its scarf. Combo x3 (+50)! 4 to go — a hint glows in the mirror.";
    game.messageKind = "good";
  } else if (shot === "level12" || shot === "level2" || shot === "level4") {
    beginLevel(11); // Festival Gate, the final Mirror Mode stall
    lightThrough(11);
    settle(["hero-lantern", "moon", "bunting-flag", "foreground-goods"]);
    game.secondsLeft = 64;
    game.score = 5120;
    game.hintsLeft = 2;
    game.streak = 4;
    game.bestStreak = 4;
    game.lastComboBonus = 75;
    game.message = "A festival lantern vanished from the stack. Combo x4 (+75)! 3 to go!";
    game.messageKind = "good";
  } else if (shot === "win") {
    beginLevel(11, true);
    lightThrough(12);
    settle(currentLevel(game).diffs.map((d) => d.id));
    game.phase = "won";
    game.secondsLeft = 58;
    game.score = 6840;
    game.hintsLeft = 1;
    game.misclicks = 1;
    game.streak = 6;
    game.bestStreak = 6;
    game.lastComboBonus = 125;
    game.message = "Every difference found — all twelve festival lanterns are lit!";
    game.messageKind = "good";
    showEndCard();
  } else {
    beginLevel(8, true);
    lightThrough(8);
    showStartCard();
    game.message = "Eight lanterns lit. Pick the next stall — Mirror Mode awaits.";
  }
  render();
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) {
  applyShotMode(shot);
} else {
  beginLevel(0, true);
  showStartCard();
  render();
  let last = performance.now();
  const frame = (timeMs) => {
    const dt = Math.min(0.1, (timeMs - last) / 1000);
    last = timeMs;
    const wasPlaying = game.phase === "playing";
    tickClock(game, dt);
    if (wasPlaying && game.phase === "lost") {
      playLoseTone();
      showEndCard();
    }
    if (game.hintId && timeMs >= game.hintUntil) game.hintId = null;
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
