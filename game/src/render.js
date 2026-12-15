// Rendering: the twin panels with their markers, the HUD (counter, clock,
// score, streak, hints), the scene-select menu and the end-of-scene cards.
import { W, H, PANEL, DIFFICULTIES, PALETTE } from './config.js';
import { SCENES, PW, PH } from './scenes.js';
import { remaining, starsFor, finalScore } from './state.js';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = 'Verdana, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Clickable rectangles for the current screen; input.js hit-tests these.
export function buttonsFor(game, save) {
  const buttons = [];
  if (!game || game.screen === 'menu') {
    SCENES.forEach((scene, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      buttons.push({
        id: `scene-${i}`, x: 44 + col * 408, y: 196 + row * 238, w: 384, h: 218,
        disabled: i >= (save ? save.unlocked : 1),
      });
    });
    DIFFICULTIES.forEach((d, i) => {
      buttons.push({ id: `diff-${i}`, x: 296 + i * 176, y: 138, w: 164, h: 40 });
    });
    return buttons;
  }
  buttons.push({ id: 'hint', x: 1052, y: 18, w: 104, h: 44 });
  buttons.push({ id: 'pause', x: 1166, y: 18, w: 44, h: 44 });
  buttons.push({ id: 'menu', x: 1220, y: 18, w: 44, h: 44 });
  if (game.screen === 'won' || game.screen === 'lost') {
    buttons.push({ id: 'next', x: 440, y: 512, w: 180, h: 52 });
    buttons.push({ id: 'replay', x: 636, y: 512, w: 150, h: 52 });
    buttons.push({ id: 'tomenu', x: 802, y: 512, w: 130, h: 52 });
  }
  if (game.screen === 'paused') {
    buttons.push({ id: 'resume', x: 520, y: 392, w: 240, h: 54 });
    buttons.push({ id: 'tomenu', x: 520, y: 462, w: 240, h: 54 });
  }
  return buttons;
}

function drawButton(ctx, b, label, opts = {}) {
  const { fill = '#2c2166', fg = PALETTE.paper, size = 19, edge = PALETTE.hudEdge } = opts;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = edge; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, size, fg, 'center');
}

function drawPanel(ctx, game, panelIndex, now) {
  const scene = SCENES[game.sceneIndex];
  const x = panelIndex === 0 ? PANEL.leftX : PANEL.rightX;
  const y = PANEL.y;
  // frame + drop shadow
  rr(ctx, x - 5, y - 3, PANEL.w + 10, PANEL.h + 12, 16);
  ctx.fillStyle = 'rgba(6,3,24,0.55)'; ctx.fill();
  ctx.save();
  rr(ctx, x, y, PANEL.w, PANEL.h, 12); ctx.clip();
  ctx.translate(x, y);
  const mods = panelIndex === 1 ? new Set(game.active) : new Set();
  scene.paint(ctx, mods, now);
  // hint ring on the twin panel
  if (panelIndex === 1 && game.hint) {
    const diff = scene.diffs[game.hint.diff];
    const age = now - game.hint.startedAt;
    const radius = Math.max(diff.r + 14, 150 - age * 46);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4.4;
    ctx.setLineDash([14, 10]); ctx.lineDashOffset = -now * 40;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // found markers on both panels
  for (const index of game.found) {
    const diff = scene.diffs[index];
    const r = Math.max(21, diff.r * 0.84);
    ctx.strokeStyle = 'rgba(23,18,51,0.65)'; ctx.lineWidth = 7.4;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r - 4.6, 0, Math.PI * 2); ctx.stroke();
    // tick badge
    ctx.beginPath(); ctx.arc(diff.x + r * 0.72, diff.y - r * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.teal; ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(diff.x + r * 0.72 - 5, diff.y - r * 0.72);
    ctx.lineTo(diff.x + r * 0.72 - 1.4, diff.y - r * 0.72 + 4.4);
    ctx.lineTo(diff.x + r * 0.72 + 5.4, diff.y - r * 0.72 - 4.6);
    ctx.stroke();
  }
  // on a loss, reveal what was still hiding
  if (game.screen === 'lost') {
    for (const index of game.active) {
      if (game.found.has(index)) continue;
      const diff = scene.diffs[index];
      ctx.strokeStyle = PALETTE.coral; ctx.lineWidth = 4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(diff.x, diff.y, Math.max(21, diff.r * 0.84), 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // click flash
  if (game.flash && game.flash.panel === panelIndex) {
    const age = now - game.flash.startedAt;
    if (age < 0.9) {
      const { x: fx, y: fy, ok } = game.flash;
      ctx.globalAlpha = 1 - age / 0.9;
      if (ok) {
        ctx.strokeStyle = '#7bf1d3'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(fx, fy, 26 + age * 66, 0, Math.PI * 2); ctx.stroke();
        text(ctx, game.flash.text, fx, fy - 44 - age * 34, 27, '#7bf1d3', 'center');
      } else {
        ctx.strokeStyle = PALETTE.coral; ctx.lineWidth = 5.4; ctx.lineCap = 'round';
        const s = 15;
        ctx.beginPath();
        ctx.moveTo(fx - s, fy - s); ctx.lineTo(fx + s, fy + s);
        ctx.moveTo(fx + s, fy - s); ctx.lineTo(fx - s, fy + s);
        ctx.stroke();
        text(ctx, game.flash.text, fx, fy - 34 - age * 26, 24, PALETTE.coral, 'center');
      }
      ctx.globalAlpha = 1;
    }
  }
  // keyboard crosshair
  if (game.crosshair.visible && game.crosshair.panel === panelIndex && game.screen === 'play') {
    const { x: cx, y: cy } = game.crosshair;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 27, cy); ctx.lineTo(cx - 9, cy);
    ctx.moveTo(cx + 9, cy); ctx.lineTo(cx + 27, cy);
    ctx.moveTo(cx, cy - 27); ctx.lineTo(cx, cy - 9);
    ctx.moveTo(cx, cy + 9); ctx.lineTo(cx, cy + 27);
    ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x, y, PANEL.w, PANEL.h, 12);
  ctx.strokeStyle = PALETTE.hudEdge; ctx.lineWidth = 3; ctx.stroke();
  // panel tag
  const tag = panelIndex === 0 ? 'ORIGINAL' : 'THE TWIN';
  rr(ctx, x + 14, y + 12, 118, 30, 15);
  ctx.fillStyle = 'rgba(23,18,51,0.78)'; ctx.fill();
  text(ctx, tag, x + 73, y + 28, 15, PALETTE.paper, 'center');
}

function drawHud(ctx, game, now) {
  const scene = SCENES[game.sceneIndex];
  const difficulty = DIFFICULTIES[game.difficultyIndex];
  // title + scene
  text(ctx, 'TWIN LANTERNS', 26, 34, 27, PALETTE.gold, 'left', 'bold', 'Georgia, serif');
  text(ctx, `${scene.name} · ${difficulty.name} set`, 26, 66, 17, '#cfc6ff');
  // found pips
  const total = game.active.length;
  for (let i = 0; i < total; i++) {
    const px = 28 + i * 30, py = 92;
    ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.size ? PALETTE.teal : '#332a6e'; ctx.fill();
    ctx.strokeStyle = PALETTE.hudEdge; ctx.lineWidth = 2; ctx.stroke();
    if (i < game.found.size) {
      ctx.strokeStyle = '#0d2b28'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px - 4.4, py); ctx.lineTo(px - 1, py + 4); ctx.lineTo(px + 5, py - 4.4); ctx.stroke();
    }
  }
  // the counter the brief asks for, big in the middle
  const left = remaining(game);
  rr(ctx, 452, 14, 376, 64, 16);
  ctx.fillStyle = PALETTE.hudBg; ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.6; ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND!' : `${left} TO FIND`, 640, 38, 34, PALETTE.paper, 'center', 'bold', 'Georgia, serif');
  text(ctx, `${game.found.size} of ${total} differences marked`, 640, 64, 15, '#cfc6ff', 'center');
  // clock + bar, kept clear of the score block on its right: the bar ends
  // at x=950 so SCORE (right-aligned at 1036) and STREAK never sit on it
  const urgent = game.secondsLeft <= 30 && game.screen === 'play';
  const clockColor = urgent && Math.floor(now * 2) % 2 === 0 ? PALETTE.coral : PALETTE.paper;
  text(ctx, formatClock(game.secondsLeft), 899, 38, 36, clockColor, 'center', 'bold', 'Georgia, serif');
  rr(ctx, 848, 62, 102, 13, 6.5); ctx.fillStyle = '#332a6e'; ctx.fill();
  const frac = Math.max(0, game.secondsLeft / difficulty.seconds);
  if (frac > 0) {
    rr(ctx, 848, 62, Math.max(13, 102 * frac), 13, 6.5);
    ctx.fillStyle = urgent ? PALETTE.coral : PALETTE.teal; ctx.fill();
  }
  text(ctx, 'TIME', 899, 92, 13, '#8f84d8', 'center');
  // score + streak
  text(ctx, `${game.score}`, 1036, 38, 32, PALETTE.gold, 'right', 'bold', 'Georgia, serif');
  text(ctx, 'SCORE', 1036, 66, 13, '#8f84d8', 'right');
  if (game.streak >= 2) {
    text(ctx, `STREAK x${game.streak}`, 1036, 92, 17, '#ffb84d', 'right');
  }
  // buttons
  const buttons = buttonsFor(game, null);
  const hint = buttons.find((b) => b.id === 'hint');
  drawButton(ctx, hint, `HINT · ${game.hintsLeft}`, {
    fill: game.hintsLeft > 0 ? '#7a4a12' : '#332a6e',
    fg: game.hintsLeft > 0 ? '#ffe9b0' : '#8f84d8', size: 18,
  });
  drawButton(ctx, buttons.find((b) => b.id === 'pause'), '❚❚', { size: 17 });
  drawButton(ctx, buttons.find((b) => b.id === 'menu'), '☰', { size: 20 });
  // footer: controls + last find
  text(ctx, 'Click a difference in either picture · wrong click −5s · H hint · P pause · arrows + Enter also mark',
    26, 688, 16, '#8f84d8');
  if (game.lastFindLabel) {
    text(ctx, `Found: ${game.lastFindLabel}`, 1254, 688, 17, '#7bf1d3', 'right', 'bold', 'Georgia, serif');
  }
}

function drawStars(ctx, cx, y, earned, size = 30) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2 + 16);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5;
      const r = k % 2 ? size * 0.46 : size;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? PALETTE.gold : '#332a6e';
    ctx.fill();
    ctx.strokeStyle = i < earned ? '#b8860b' : PALETTE.hudEdge; ctx.lineWidth = 2.4; ctx.stroke();
  }
}

function drawEndCard(ctx, game) {
  const won = game.screen === 'won';
  ctx.fillStyle = 'rgba(10,6,32,0.62)'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 360, 150, 560, 420, 22);
  ctx.fillStyle = '#211a52'; ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
  const scene = SCENES[game.sceneIndex];
  text(ctx, won ? 'SCENE CLEARED!' : 'OUT OF TIME', 640, 206, 40, won ? PALETTE.gold : PALETTE.coral, 'center', 'bold', 'Georgia, serif');
  text(ctx, scene.name, 640, 244, 20, '#cfc6ff', 'center');
  if (won) drawStars(ctx, 640, 302, starsFor(game), 32);
  else text(ctx, `${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} still hiding — circled in red`, 640, 302, 19, PALETTE.paper, 'center');
  const rows = [
    ['Differences found', `${game.found.size} / ${game.active.length}`],
    ['Best streak', `x${Math.max(1, game.bestStreak)}`],
    ['Wrong clicks', `${game.misses}`],
    ['Time left', formatClock(game.secondsLeft)],
    ['Final score', `${won ? finalScore(game) : game.score}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 356 + i * 30;
    text(ctx, label, 452, y, 18, '#cfc6ff');
    text(ctx, value, 828, y, 19, PALETTE.paper, 'right');
  });
  const buttons = buttonsFor(game, null);
  const next = buttons.find((b) => b.id === 'next');
  drawButton(ctx, next, game.sceneIndex < SCENES.length - 1 ? 'NEXT SCENE ▶' : 'PLAY AGAIN ▶',
    { fill: '#1d7874', fg: '#eafffb', size: 19 });
  drawButton(ctx, buttons.find((b) => b.id === 'replay'), 'REPLAY', { size: 18 });
  drawButton(ctx, buttons.find((b) => b.id === 'tomenu'), 'MENU', { size: 18 });
}

function drawPaused(ctx, game) {
  ctx.fillStyle = 'rgba(10,6,32,0.66)'; ctx.fillRect(0, 0, W, H);
  rr(ctx, 450, 240, 380, 300, 22);
  ctx.fillStyle = '#211a52'; ctx.fill();
  ctx.strokeStyle = PALETTE.hudEdge; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'PAUSED', 640, 308, 38, PALETTE.paper, 'center', 'bold', 'Georgia, serif');
  text(ctx, 'The twin pictures are covered.', 640, 348, 17, '#cfc6ff', 'center');
  const buttons = buttonsFor(game, null);
  drawButton(ctx, buttons.find((b) => b.id === 'resume'), 'RESUME', { fill: '#1d7874', fg: '#eafffb', size: 20 });
  drawButton(ctx, buttons.find((b) => b.id === 'tomenu'), 'SCENE MENU', { size: 19 });
}

export function drawMenu(ctx, save, difficultyIndex, now) {
  text(ctx, 'TWIN LANTERNS', 640, 52, 52, PALETTE.gold, 'center', 'bold', 'Georgia, serif');
  text(ctx, 'Two near-identical pictures. Mark every difference before the clock runs out.',
    640, 96, 19, '#cfc6ff', 'center');
  // difficulty selector
  const buttons = buttonsFor(null, save);
  DIFFICULTIES.forEach((d, i) => {
    const b = buttons.find((x) => x.id === `diff-${i}`);
    drawButton(ctx, b, d.name.toUpperCase(), {
      fill: i === difficultyIndex ? '#7a4a12' : '#2c2166',
      fg: i === difficultyIndex ? '#ffe9b0' : PALETTE.paper,
      edge: i === difficultyIndex ? PALETTE.gold : PALETTE.hudEdge, size: 18,
    });
  });
  text(ctx, DIFFICULTIES[difficultyIndex].blurb, 640, 126, 15, '#8f84d8', 'center');
  // scene cards with live thumbnails
  SCENES.forEach((scene, i) => {
    const b = buttons.find((x) => x.id === `scene-${i}`);
    const locked = b.disabled;
    rr(ctx, b.x - 4, b.y - 2, b.w + 8, b.h + 8, 18);
    ctx.fillStyle = 'rgba(6,3,24,0.5)'; ctx.fill();
    ctx.save();
    rr(ctx, b.x, b.y, b.w, 148, 14); ctx.clip();
    // cover-crop with one uniform scale, so the thumbnail keeps the
    // scene's proportions instead of squashing it flat
    const thumbScale = Math.max(b.w / PW, 148 / PH);
    ctx.translate(b.x, b.y + (148 - PH * thumbScale) / 2);
    ctx.scale(thumbScale, thumbScale);
    scene.paint(ctx, new Set(), now);
    ctx.restore();
    if (locked) {
      ctx.fillStyle = 'rgba(16,10,44,0.72)';
      rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
      text(ctx, '🔒', b.x + b.w / 2, b.y + 74, 40, PALETTE.paper, 'center');
      text(ctx, 'Clear the scene before to unlock', b.x + b.w / 2, b.y + 122, 16, '#cfc6ff', 'center');
    }
    rr(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.strokeStyle = PALETTE.hudEdge; ctx.lineWidth = 2.6; ctx.stroke();
    text(ctx, `${i + 1}. ${scene.name}`, b.x + 18, b.y + 172, 21, PALETTE.paper, 'left', 'bold', 'Georgia, serif');
    const stars = save.stars[scene.id] || 0;
    if (stars) drawStars(ctx, b.x + b.w - 62, b.y + 172, stars, 12);
    const best = save.best[scene.id];
    // keep the subtitle clear of the best-score tag on the same line
    let sub = scene.sub;
    if (best) {
      ctx.font = 'bold 15px Verdana, sans-serif';
      const maxSubWidth = b.w - 36 - 92;
      while (sub.length > 4 && ctx.measureText(sub).width > maxSubWidth) {
        sub = `${sub.slice(0, -2).trimEnd()}…`;
      }
    }
    text(ctx, sub, b.x + 18, b.y + 198, 15, '#8f84d8');
    if (best) text(ctx, `best ${best}`, b.x + b.w - 18, b.y + 198, 14, PALETTE.gold, 'right');
  });
  text(ctx, `Campaign score ${save.totalScore} · wrong click −5s · hints cost 150 · keyboard: arrows + Enter, H, P, M`,
    640, 696, 16, '#8f84d8', 'center');
}

export function drawGame(ctx, game, now) {
  drawPanel(ctx, game, 0, now);
  drawPanel(ctx, game, 1, now);
  drawHud(ctx, game, now);
  if (game.screen === 'won' || game.screen === 'lost') drawEndCard(ctx, game);
  if (game.screen === 'paused') drawPaused(ctx, game);
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1d1745'); g.addColorStop(1, '#14102a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint lantern dots along the top edge
  for (let i = 0; i < 24; i++) {
    const x = 30 + i * 53, y = 8 + (i % 3) * 3;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = ['rgba(255,184,77,0.5)', 'rgba(255,107,94,0.45)', 'rgba(46,196,182,0.45)'][i % 3];
    ctx.fill();
  }
}
