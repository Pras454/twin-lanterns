// Twin Lanterns — layout, difficulty sets and scoring rules.
export const W = 1280;
export const H = 720;

// The two picture panels. Scene painters draw in panel-local coordinates.
export const PANEL = { w: 604, h: 540, y: 116, leftX: 24, rightX: 652 };

// Difficulty sets: how many of a scene's ten planted differences are in play,
// the clock, the click tolerance and the hint allowance.
export const DIFFICULTIES = [
  { id: 'gentle', name: 'Gentle', diffs: 5, seconds: 240, tolerance: 1.25, hints: 4, blurb: '5 differences · 4:00 · wide clicks' },
  { id: 'classic', name: 'Classic', diffs: 7, seconds: 210, tolerance: 1.0, hints: 3, blurb: '7 differences · 3:30 · the house set' },
  { id: 'sharp', name: 'Sharp', diffs: 9, seconds: 180, tolerance: 0.85, hints: 2, blurb: '9 differences · 3:00 · tight clicks' },
  { id: 'master', name: 'Master', diffs: 10, seconds: 150, tolerance: 0.7, hints: 1, blurb: 'all 10 differences · 2:30 · one hint' },
];

export const SCORE = {
  find: 100,          // base points per difference found
  streakStep: 25,     // extra per consecutive find without a miss
  missSeconds: 5,     // clock penalty for a wrong click
  hintCost: 150,      // points a hint takes back
  timeBonusPerSecond: 2,
};

export const PALETTE = {
  ink: '#171233',
  paper: '#fff6e3',
  gold: '#ffc94d',
  coral: '#ff6b5e',
  teal: '#2ec4b6',
  violet: '#6c5ce7',
  hudBg: '#1d1745',
  hudEdge: '#3a2f7a',
};
