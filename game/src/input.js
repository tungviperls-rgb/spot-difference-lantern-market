// Mouse and keyboard input. Clicks on either panel are converted from
// page pixels into panel coordinates (600 x 540) and handed to the game;
// keys cover hint, restart, level choice, and next level.

import { PANEL_WIDTH, PANEL_HEIGHT } from "./levels-lantern-market.js";

export function panelPointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (PANEL_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (PANEL_HEIGHT / rect.height),
  };
}

export function bindPanelClicks(leftCanvas, rightCanvas, onPanelClick) {
  const bind = (canvas, panel) => {
    canvas.addEventListener("pointerdown", (event) => {
      const point = panelPointFromEvent(canvas, event);
      onPanelClick(point.x, point.y, panel);
    });
  };
  bind(leftCanvas, "left");
  bind(rightCanvas, "right");
}

export function bindKeys(handlers) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "h") handlers.onHint();
    else if (key === "r") handlers.onRestart();
    else if (key === "n" || key === "enter") handlers.onNext();
    else if (key >= "1" && key <= "3") handlers.onLevel(Number(key) - 1);
  });
}
