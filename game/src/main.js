// Twin Lanterns — boot, the frame loop, screen flow and the deterministic
// screenshot poses (?shot=play|hint|win|levels) used for the entry dossier.
import { SCENES } from './scenes.js';
import { newGame, loadSave, storeSave, markAt, useHint, remaining, starsFor, finalScore } from './state.js';
import { drawBackground, drawGame, drawMenu } from './render.js';
import { attachInput, panelHit, buttonHit, moveCrosshair } from './input.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let save = loadSave();
let difficultyIndex = 2; // Sharp: 9 differences, the fullest hunt
let game = null;         // null while on the menu
let lastTick = performance.now() / 1000;

function startScene(sceneIndex, seed = (Date.now() % 100000) + sceneIndex * 7919) {
  game = newGame(sceneIndex, difficultyIndex, seed);
  audio.playClick();
}

function finishIfDone() {
  if (!game || game.screen !== 'play') return;
  if (remaining(game) === 0) {
    game.screen = 'won';
    audio.playWin();
    const scene = SCENES[game.sceneIndex];
    const stars = starsFor(game);
    save.stars[scene.id] = Math.max(save.stars[scene.id] || 0, stars);
    save.best[scene.id] = Math.max(save.best[scene.id] || 0, finalScore(game));
    save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
    save.totalScore = Object.values(save.best).reduce((a, b) => a + b, 0);
    storeSave(save);
  } else if (game.secondsLeft <= 0) {
    game.screen = 'lost';
    audio.playLose();
  }
}

function doMark(panel, x, y) {
  if (!game || game.screen !== 'play') return;
  const now = performance.now() / 1000;
  const result = markAt(game, panel, x, y, now);
  if (result === 'found') audio.playFind(game.streak - 1);
  else if (result === 'miss') audio.playMiss();
  finishIfDone();
}

function doHint() {
  if (!game || game.screen !== 'play') return;
  if (useHint(game, performance.now() / 1000) !== null) audio.playHint();
}

function onButton(id) {
  if (!id) return false;
  if (id.startsWith('scene-')) { startScene(Number(id.slice(6))); return true; }
  if (id.startsWith('diff-')) { difficultyIndex = Number(id.slice(5)); audio.playClick(); return true; }
  if (!game) return false;
  switch (id) {
    case 'hint': doHint(); return true;
    case 'pause':
      if (game.screen === 'play') game.screen = 'paused';
      else if (game.screen === 'paused') game.screen = 'play';
      return true;
    case 'resume': game.screen = 'play'; return true;
    case 'menu': case 'tomenu': game = null; audio.playClick(); return true;
    case 'replay': startScene(game.sceneIndex); return true;
    case 'next': {
      const next = game.sceneIndex < SCENES.length - 1 ? game.sceneIndex + 1 : 0;
      if (game.screen === 'lost') startScene(game.sceneIndex);
      else startScene(next);
      return true;
    }
    default: return false;
  }
}

attachInput(canvas, {
  onPointer(point) {
    if (onButton(buttonHit(game, save, point))) return;
    const hit = panelHit(point);
    if (hit) doMark(hit.panel, hit.x, hit.y);
  },
  onKey(key) {
    if (key === 'm' || key === 'M') { audio.setMuted(!audio.isMuted()); return; }
    if (!game) {
      const n = Number(key);
      if (n >= 1 && n <= SCENES.length && n - 1 < save.unlocked) startScene(n - 1);
      return;
    }
    if (key === 'h' || key === 'H') doHint();
    else if (key === 'p' || key === 'P' || key === 'Escape') onButton('pause');
    else if (key.startsWith('Arrow')) {
      const step = 26;
      moveCrosshair(game,
        key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0,
        key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0);
    } else if (key === 'Enter' || key === ' ') {
      const c = game.crosshair;
      if (c.visible) doMark(c.panel, c.x, c.y);
    }
  },
});

// Deterministic poses for the dossier screenshots: real game states, frozen.
function poseForShot() {
  const now = performance.now() / 1000;
  if (shot === 'levels') {
    save = { unlocked: 6, stars: { 'night-market': 3, 'harbor-dawn': 2, 'alpine-village': 3, 'autumn-park': 2 },
      best: { 'night-market': 1640, 'harbor-dawn': 1210, 'alpine-village': 1585, 'autumn-park': 1130 }, totalScore: 5565 };
    game = null;
    return;
  }
  if (shot === 'play') {
    game = newGame(0, 2, 4242);
    game.active = [0, 1, 2, 3, 4, 5, 6, 7, 9];
    for (const i of [0, 1, 3, 5]) game.found.add(i);
    game.score = 475; game.streak = 4; game.bestStreak = 4;
    game.secondsLeft = 112; game.lastFindLabel = SCENES[0].diffs[5].label;
    game.flash = { x: 302, y: 312, panel: 1, ok: true, startedAt: 12.5 - 0.18, text: '+175' };
    return;
  }
  if (shot === 'hint') {
    game = newGame(1, 2, 777);
    game.active = [0, 1, 2, 3, 4, 5, 7, 8, 9];
    for (const i of [1, 3]) game.found.add(i);
    game.score = 225; game.streak = 2; game.bestStreak = 2;
    game.secondsLeft = 138; game.hintsLeft = 1;
    game.hint = { diff: 0, startedAt: 12.5 - 1.15 };
    game.lastFindLabel = SCENES[1].diffs[3].label;
    return;
  }
  if (shot === 'win') {
    game = newGame(2, 2, 31337);
    game.active = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (const i of game.active) game.found.add(i);
    game.score = 1275; game.streak = 9; game.bestStreak = 9; game.misses = 1;
    game.secondsLeft = 74; game.screen = 'won';
    game.lastFindLabel = SCENES[2].diffs[8].label;
  }
}
if (shot) poseForShot();

function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.1, now - lastTick);
  lastTick = now;
  if (game && game.screen === 'play' && !shot) {
    game.elapsed += dt;
    game.secondsLeft = Math.max(0, game.secondsLeft - dt);
    if (game.hint && now - game.hint.startedAt > 3.2) game.hint = null;
    finishIfDone();
  }
  drawBackground(ctx);
  if (game) drawGame(ctx, game, shot ? 12.5 : now);
  else drawMenu(ctx, save, difficultyIndex, shot ? 12.5 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
