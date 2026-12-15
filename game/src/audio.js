// Tiny WebAudio synth: a chime ladder for finds, a soft thud for misses,
// a fanfare for a cleared scene. No audio files, everything is oscillators.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.16) {
  if (muted || !ensureContext()) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

// Each find climbs one rung of a pentatonic ladder with the streak.
export function playFind(streak) {
  const ladder = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  const note = ladder[Math.min(streak, ladder.length - 1)];
  tone(note, 0, 0.35, 'sine', 0.18);
  tone(note * 2, 0.02, 0.22, 'triangle', 0.07);
}

export function playMiss() {
  tone(140, 0, 0.18, 'triangle', 0.14);
  tone(98, 0.03, 0.22, 'sine', 0.12);
}

export function playHint() {
  tone(987.77, 0, 0.3, 'sine', 0.1);
  tone(1318.51, 0.12, 0.35, 'sine', 0.1);
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.16));
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.13));
}

export function playClick() {
  tone(740, 0, 0.08, 'triangle', 0.06);
}
