// Pointer and keyboard input. Clicks land in panel coordinates for marking,
// or on HUD/menu buttons; arrow keys drive a crosshair for keyboard play.
import { PANEL } from './config.js';
import { PW, PH } from './scenes.js';
import { buttonsFor } from './render.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

// Which panel a point is in, and where inside it. Null outside both.
export function panelHit(point) {
  for (const [panel, x0] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    const x = point.x - x0, y = point.y - PANEL.y;
    if (x >= 0 && x < PW && y >= 0 && y < PH) return { panel, x, y };
  }
  return null;
}

export function buttonHit(game, save, point) {
  for (const b of buttonsFor(game, save)) {
    if (b.disabled) continue;
    if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) return b.id;
  }
  return null;
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointerdown', (event) => {
    handlers.onPointer(canvasPoint(canvas, event));
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    handlers.onKey(key);
  });
}

// Move the keyboard crosshair, hopping panels at the edges.
export function moveCrosshair(game, dx, dy) {
  const c = game.crosshair;
  c.visible = true;
  c.x += dx; c.y += dy;
  if (c.x < 8 && c.panel === 1) { c.panel = 0; c.x = PW - 12; }
  if (c.x > PW - 8 && c.panel === 0) { c.panel = 1; c.x = 12; }
  c.x = Math.max(8, Math.min(PW - 8, c.x));
  c.y = Math.max(8, Math.min(PH - 8, c.y));
}
