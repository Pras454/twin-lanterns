// Game state: which scene and set are in play, what has been found, the
// clock, score, streak, hints, and the campaign record kept between visits.
import { DIFFICULTIES, SCORE } from './config.js';
import { SCENES } from './scenes.js';
import { seededShuffle } from './rng.js';

const SAVE_KEY = 'twin-lanterns-save-v1';

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* private mode: play without saving */ }
  return { unlocked: 1, best: {}, stars: {}, totalScore: 0 };
}

export function storeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* ignore */ }
}

export function newGame(sceneIndex, difficultyIndex, seed) {
  const scene = SCENES[sceneIndex];
  const difficulty = DIFFICULTIES[difficultyIndex];
  // The set picks its differences by seed, so replays hunt a fresh subset.
  const order = seededShuffle(scene.diffs.map((_, i) => i), seed + scene.seed);
  const active = order.slice(0, difficulty.diffs).sort((a, b) => a - b);
  return {
    screen: 'play', // menu | play | won | lost | paused
    sceneIndex,
    difficultyIndex,
    seed,
    active,                 // diff indexes planted in the twin panel
    found: new Set(),       // diff indexes the player has marked
    score: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: difficulty.hints,
    hint: null,             // { diff, startedAt } while a hint ring shows
    secondsLeft: difficulty.seconds,
    elapsed: 0,
    flash: null,            // { x, y, panel, ok, startedAt, text }
    crosshair: { x: 302, y: 270, panel: 0, visible: false },
    lastFindLabel: '',
  };
}

export function remaining(game) {
  return game.active.length - game.found.size;
}

// A click in panel coordinates. Returns 'found' | 'miss' | 'already'.
// Several planted differences sit close enough that their click radii
// overlap, so the click goes to the still-hidden difference it fits best
// (smallest distance-to-radius ratio), never to whichever comes first in
// the list; an already-found neighbour cannot block a hidden one. Only a
// click that reaches no hidden difference but lands on a found one counts
// as 'already'.
export function markAt(game, panel, x, y, now) {
  const difficulty = DIFFICULTIES[game.difficultyIndex];
  let best = null; // { index, diff, ratio } of the best-fitting hidden diff
  let onFound = false;
  for (const index of game.active) {
    const diff = SCENES[game.sceneIndex].diffs[index];
    const reach = diff.r * difficulty.tolerance;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist > reach) continue;
    if (game.found.has(index)) { onFound = true; continue; }
    const ratio = dist / reach;
    if (!best || ratio < best.ratio) best = { index, diff, ratio };
  }
  if (best) {
    const { index, diff } = best;
    game.found.add(index);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = SCORE.find + (game.streak - 1) * SCORE.streakStep;
    game.score += gained;
    game.lastFindLabel = diff.label;
    game.flash = { x: diff.x, y: diff.y, panel, ok: true, startedAt: now, text: `+${gained}` };
    if (game.hint && game.hint.diff === index) game.hint = null;
    return 'found';
  }
  if (onFound) return 'already';
  game.misses += 1;
  game.streak = 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - SCORE.missSeconds);
  game.flash = { x, y, panel, ok: false, startedAt: now, text: `-${SCORE.missSeconds}s` };
  return 'miss';
}

// Spend a hint: ring one still-hidden difference for a few seconds.
export function useHint(game, now) {
  if (game.hintsLeft <= 0 || game.hint) return null;
  const hidden = game.active.filter((i) => !game.found.has(i));
  if (!hidden.length) return null;
  const diff = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - SCORE.hintCost);
  game.hint = { diff, startedAt: now };
  return diff;
}

// Stars: one for clearing, one for accuracy, one for time to spare.
export function starsFor(game) {
  const difficulty = DIFFICULTIES[game.difficultyIndex];
  let stars = 1;
  if (game.misses <= 2) stars += 1;
  if (game.secondsLeft >= difficulty.seconds * 0.3) stars += 1;
  return stars;
}

export function finalScore(game) {
  return game.score + Math.round(game.secondsLeft) * SCORE.timeBonusPerSecond;
}
