// Pure game state for Lantern Market: which differences are found, the
// clock, score, hints and misclicks. No DOM and no canvas in here, so the
// rules stay testable and main.js only wires state to the page.

export const HINTS_PER_LEVEL = 3;
export const MISCLICK_PENALTY_SECONDS = 5;

export function createGame(levels) {
  return {
    levels,
    levelIndex: 0,
    phase: "start", // start | playing | won | lost
    foundIds: new Set(),
    secondsLeft: levels[0].seconds,
    score: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintId: null,
    hintUntil: 0,
    misclicks: 0,
    lastMisclick: null,
    message: "Click a difference in either picture.",
    messageKind: "info",
  };
}

export function currentLevel(game) {
  return game.levels[game.levelIndex];
}

export function remainingCount(game) {
  return currentLevel(game).diffs.length - game.foundIds.size;
}

export function startLevel(game, levelIndex, keepScore = true) {
  game.levelIndex = levelIndex;
  game.phase = "playing";
  game.foundIds = new Set();
  game.secondsLeft = currentLevel(game).seconds;
  if (!keepScore) game.score = 0;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.hintId = null;
  game.misclicks = 0;
  game.lastMisclick = null;
  game.message = `${currentLevel(game).name}: find all ${currentLevel(game).diffs.length} differences!`;
  game.messageKind = "info";
  return game;
}

// A click in panel coordinates. Returns "found", "already", "miss", or
// "ignored" so main.js can play the right sound and redraw.
export function clickPanel(game, x, y, panel) {
  if (game.phase !== "playing") return "ignored";
  const level = currentLevel(game);
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of level.diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = d;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (game.foundIds.has(nearest.id)) {
      game.message = "Already found that one — keep hunting!";
      game.messageKind = "info";
      return "already";
    }
    game.foundIds.add(nearest.id);
    game.score += 100 + Math.round(game.secondsLeft / 6);
    if (game.hintId === nearest.id) game.hintId = null;
    const left = remainingCount(game);
    if (left === 0) {
      game.phase = "won";
      game.score += Math.round(game.secondsLeft) * 5;
      game.message = "Every difference found — the market is yours!";
    } else {
      game.message = `${nearest.label}. ${left} to go!`;
    }
    game.messageKind = "good";
    return "found";
  }
  game.misclicks += 1;
  game.secondsLeft = Math.max(0, game.secondsLeft - MISCLICK_PENALTY_SECONDS);
  game.lastMisclick = { x, y, panel, at: performance.now() };
  game.message = `Not a difference — minus ${MISCLICK_PENALTY_SECONDS} seconds!`;
  game.messageKind = "bad";
  if (game.secondsLeft <= 0) game.phase = "lost";
  return "miss";
}

export function useHint(game, now) {
  if (game.phase !== "playing") return null;
  if (game.hintsLeft <= 0) {
    game.message = "No hints left — trust your eyes!";
    game.messageKind = "bad";
    return null;
  }
  const unfound = currentLevel(game).diffs.filter((d) => !game.foundIds.has(d.id));
  if (unfound.length === 0) return null;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 40);
  game.hintId = pick.id;
  game.hintUntil = now + 2200;
  game.message = "A hint glows on both pictures…";
  game.messageKind = "info";
  return pick;
}

export function tickClock(game, elapsedSeconds) {
  if (game.phase !== "playing") return;
  game.secondsLeft = Math.max(0, game.secondsLeft - elapsedSeconds);
  if (game.secondsLeft <= 0) {
    game.phase = "lost";
    game.message = "Time up! The lanterns dim… try again.";
    game.messageKind = "bad";
  }
}

export function starRating(game) {
  if (game.phase !== "won") return 0;
  const level = currentLevel(game);
  const timeShare = game.secondsLeft / level.seconds;
  if (timeShare > 0.45 && game.misclicks <= 2) return 3;
  if (timeShare > 0.2 && game.misclicks <= 5) return 2;
  return 1;
}

export function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}
