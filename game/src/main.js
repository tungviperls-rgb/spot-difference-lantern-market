// Lantern Market glue: draws both panels with found markers, hint ring
// and misclick cross, keeps the HUD honest, runs the clock, shows the
// start / win / time-up cards, and wires clicks and keys into the rules
// in game-state.js. A ?shot=play|start|level2|win query freezes a
// deterministic mid-game moment for screenshots.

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
  drawMarketScene(ctx, level, altered);
  const timeMs = now();
  for (const diff of level.diffs) {
    if (game.foundIds.has(diff.id)) {
      drawFoundMarker(ctx, diff, timeMs - (foundAt.get(diff.id) ?? timeMs - 1000));
    }
  }
  if (game.hintId && timeMs < game.hintUntil) {
    const hinted = level.diffs.find((d) => d.id === game.hintId);
    if (hinted && !game.foundIds.has(hinted.id)) drawHintRing(ctx, hinted, timeMs);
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

function showStartCard() {
  game.phase = "start";
  overlay.hidden = false;
  overlay.innerHTML = `
    <div class="overlay-card">
      <h2>Lantern Market</h2>
      <p>Two pictures of the night market — seven things changed between them.
      Click each difference in either picture before the lanterns dim.
      A wrong click costs 5 seconds. Three hints glow if you get stuck.</p>
      <div class="level-cards">
        ${LEVELS.map((level, i) => `
          <button type="button" class="level-card" data-start-level="${i}">
            <b>${i + 1}. ${level.name}</b>
            <span>${level.tagline}</span>
            <span>7 differences · ${formatClock(level.seconds)}</span>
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
    overlay.innerHTML = `
      <div class="overlay-card">
        <h2>${level.name} complete!</h2>
        <div class="stars">${starText}</div>
        <p>All 7 differences found with ${formatClock(game.secondsLeft)} to spare.</p>
        <p>Score <strong>${game.score}</strong> · ${game.misclicks} misclick${game.misclicks === 1 ? "" : "s"}</p>
        <button type="button" class="big-button" id="next-button">
          ${isLast ? "Play again from the Fruit Stall" : `Next: ${LEVELS[game.levelIndex + 1].name}`}
        </button>
      </div>`;
    document.getElementById("next-button").addEventListener("click", goNext);
  } else if (game.phase === "lost") {
    overlay.innerHTML = `
      <div class="overlay-card">
        <h2>The lanterns dimmed…</h2>
        <p>You found ${game.foundIds.size} of 7 differences in ${level.name}.
        ${remainingCount(game)} stayed hidden in the market crowd.</p>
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
      playFindChime(game.foundIds.size);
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

// Deterministic screenshot moments: ?shot=play|start|level2|win
function applyShotMode(shot) {
  frozenNow = 100000;
  const settle = (ids) => {
    for (const id of ids) {
      game.foundIds.add(id);
      foundAt.set(id, frozenNow - 2000);
    }
  };
  if (shot === "play") {
    beginLevel(0, true);
    settle(["hero-lantern", "stall-sign", "market-cat"]);
    game.secondsLeft = 107;
    game.score = 850;
    game.hintsLeft = 2;
    game.hintId = "string-bulb";
    game.hintUntil = frozenNow + 60000;
    game.message = "The cat lost its red scarf. 4 to go — a hint glows!";
    game.messageKind = "good";
  } else if (shot === "level2") {
    beginLevel(1);
    settle(["hero-lantern", "moon", "bunting-flag", "foreground-goods"]);
    game.secondsLeft = 84;
    game.score = 1420;
    game.hintsLeft = 2;
    game.message = "A lantern vanished from the stack. 3 to go!";
    game.messageKind = "good";
  } else if (shot === "win") {
    beginLevel(0, true);
    settle(currentLevel(game).diffs.map((d) => d.id));
    game.phase = "won";
    game.secondsLeft = 73;
    game.score = 1980;
    game.hintsLeft = 1;
    game.misclicks = 1;
    game.message = "Every difference found — the market is yours!";
    game.messageKind = "good";
    showEndCard();
  } else {
    beginLevel(0, true);
    showStartCard();
    game.message = "Pick a stall to start hunting.";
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
