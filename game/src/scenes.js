// The six picture scenes. Each painter draws one rich little world in
// panel-local coordinates (604x540); the right-hand panel passes a set of
// active difference indexes, and the painter quietly changes exactly those
// details. Seeded scatter (stars, cobbles, leaves) is identical in both
// panels, so every visible difference is one of the ten planted ones.
import { mulberry32, hashString } from './rng.js';

export const PW = 604;
export const PH = 540;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
}
function stars(ctx, seed, count, maxY, color = '#ffffff') {
  const rng = mulberry32(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rng() * PW, y = rng() * maxY, r = 0.8 + rng() * 1.7;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    circ(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}
function cloud(ctx, x, y, s, fill, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [30, 4, 20], [-30, 6, 18], [8, -12, 20], [-12, -8, 16]]) {
    circ(ctx, x + dx * s, y + dy * s, r * s, fill);
  }
  ctx.restore();
}
function bird(ctx, x, y, s, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y); ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; circ(ctx, x, y, r, g);
}
function signBoard(ctx, x, y, w, h, bg, text, fg) {
  rr(ctx, x, y, w, h, 6); ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = fg; ctx.font = `bold ${Math.round(h * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

// ---------------------------------------------------------------- scene 1
function paintNightMarket(ctx, m, t) {
  sky(ctx, [[0, '#1b1440'], [0.55, '#33205e'], [1, '#4a2560']]);
  stars(ctx, 101, 90, 300);
  // moon (diff 0: crescent becomes full)
  glow(ctx, 516, 74, 74, 'rgba(255,230,160,0.35)');
  circ(ctx, 516, 74, 30, '#ffe9b0');
  if (!m.has(0)) circ(ctx, 500, 64, 27, '#241a4e');
  circ(ctx, 506, 84, 5, 'rgba(210,180,110,0.5)'); circ(ctx, 528, 62, 4, 'rgba(210,180,110,0.5)');
  // rooftops silhouette with lit windows (diff 7: one window goes dark)
  ctx.fillStyle = '#241847';
  ctx.beginPath(); ctx.moveTo(0, 300);
  for (const [x, y] of [[70, 252], [150, 292], [230, 240], [320, 288], [410, 246], [500, 290], [604, 258], [604, 340], [0, 340]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  const winRng = mulberry32(77);
  for (let i = 0; i < 26; i++) {
    const x = 14 + winRng() * 570, y = 272 + winRng() * 52;
    ctx.fillStyle = winRng() > 0.3 ? '#ffca6a' : '#8a6a3a';
    ctx.fillRect(x, y, 9, 12);
  }
  // one hero window above the noodle stall (diff 7: it goes dark)
  glow(ctx, 330, 266, 26, m.has(7) ? 'rgba(0,0,0,0)' : 'rgba(255,202,106,0.4)');
  ctx.fillStyle = m.has(7) ? '#191038' : '#ffd98a';
  ctx.fillRect(323, 258, 14, 17);
  ctx.strokeStyle = '#120b30'; ctx.lineWidth = 2; ctx.strokeRect(323, 258, 14, 17);
  ctx.beginPath(); ctx.moveTo(330, 258); ctx.lineTo(330, 275); ctx.stroke();
  // string lights, two swags (diff 6: a bulb is missing)
  for (const [y0, sag, seed] of [[120, 54, 5], [168, 44, 9]]) {
    ctx.strokeStyle = 'rgba(10,6,30,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PW / 2, y0 + sag * 2, PW + 6, y0 - 8); ctx.stroke();
    const cols = ['#ffb84d', '#ff6b5e', '#2ec4b6', '#ffd93d', '#ff8fab'];
    for (let i = 0; i < 15; i++) {
      if (m.has(6) && seed === 5 && i === 10) continue;
      const u = (i + 0.5) / 15;
      const x = -6 + (PW + 12) * u;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      glow(ctx, x, y + 9, 17, 'rgba(255,190,90,0.28)');
      circ(ctx, x, y + 9, 5.2, cols[(i + seed) % cols.length]);
      ctx.fillStyle = '#2a1c50'; ctx.fillRect(x - 2, y, 4, 5);
    }
  }
  // ground + cobbles
  ctx.fillStyle = '#2e1d52'; ctx.fillRect(0, 452, PW, PH - 452);
  const cob = mulberry32(31);
  ctx.strokeStyle = 'rgba(150,120,220,0.16)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const x = cob() * PW, y = 462 + cob() * 66;
    ctx.beginPath(); ctx.ellipse(x, y, 16 + cob() * 16, 5 + cob() * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // puddle with a star reflection (diff 9: reflection gone)
  ctx.beginPath(); ctx.ellipse(452, 508, 74, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(90,110,220,0.35)'; ctx.fill();
  if (!m.has(9)) {
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    const cx = 452, cy = 508;
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 10;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.55;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  // three stalls
  const stalls = [
    { x: 26, awn: '#c73e54', awnAlt: '#f4e3c1', sign: 'TEA', signBg: '#7a2e3f', goods: ['#7fb069', '#a7c957', '#386641'] },
    { x: 222, awn: '#1d7874', awnAlt: '#f4e3c1', sign: 'NOODLES', signBg: '#134e4a', goods: ['#f2cc8f', '#e07a5f', '#f4f1de'] },
    { x: 418, awn: '#5e548e', awnAlt: '#f4e3c1', sign: m.has(2) ? 'MILK' : 'SILK', signBg: '#3d348b', goods: ['#ff8fab', '#ffc2d1', '#b5838d'] },
  ];
  stalls.forEach((s, si) => {
    // posts + counter
    ctx.fillStyle = '#4a2c1a';
    ctx.fillRect(s.x + 6, 330, 8, 128); ctx.fillRect(s.x + 146, 330, 8, 128);
    rr(ctx, s.x, 404, 160, 54, 5); ctx.fillStyle = '#6b4226'; ctx.fill();
    ctx.fillStyle = '#7d4f2c'; ctx.fillRect(s.x, 404, 160, 10);
    // goods on the counter
    const grng = mulberry32(50 + si);
    for (let i = 0; i < 7; i++) {
      const gx = s.x + 16 + i * 20, gy = 392 - (i % 2) * 8;
      circ(ctx, gx, gy, 9, s.goods[i % 3]);
      circ(ctx, gx - 3, gy - 3, 3, 'rgba(255,255,255,0.35)');
    }
    for (let i = 0; i < 4; i++) { // jars
      const jx = s.x + 22 + i * 38;
      rr(ctx, jx, 368, 16, 24, 4); ctx.fillStyle = s.goods[(i + 1) % 3]; ctx.fill();
      ctx.fillStyle = '#3a2415'; ctx.fillRect(jx + 2, 364, 12, 6);
    }
    // striped awning (diff 5: middle stall awning turns coral)
    const awn = si === 1 && m.has(5) ? '#e76f51' : s.awn;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? s.awnAlt : awn;
      ctx.beginPath();
      ctx.moveTo(s.x - 8 + i * 22, 330); ctx.lineTo(s.x + 14 + i * 22, 330);
      ctx.lineTo(s.x + 6 + i * 22, 292); ctx.lineTo(s.x - 16 + i * 22, 292);
      ctx.closePath(); ctx.fill();
      circ(ctx, s.x + 3 + i * 22, 332, 11, i % 2 ? s.awnAlt : awn);
    }
    signBoard(ctx, s.x + 26, 340, 108, 30, s.signBg, s.sign, '#ffe9b0');
    // hanging lanterns (diff 1: left lantern turns teal)
    for (const [lx, col] of [[s.x + 18, si === 0 && m.has(1) ? '#2ec4b6' : '#ff5964'], [s.x + 142, '#ffb84d']]) {
      ctx.strokeStyle = '#1c123f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 330); ctx.lineTo(lx, 352); ctx.stroke();
      glow(ctx, lx, 368, 30, 'rgba(255,170,80,0.30)');
      ctx.beginPath(); ctx.ellipse(lx, 368, 13, 17, 0, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = 'rgba(90,20,20,0.45)'; ctx.lineWidth = 1.4;
      for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.ellipse(lx, 368, Math.abs(dx) + 3, 17, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#ffd93d'; ctx.fillRect(lx - 2, 385, 4, 9);
    }
  });
  // steam over the noodle stall (diff 8: one swirl fewer)
  ctx.strokeStyle = 'rgba(255,246,227,0.92)'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  const swirls = m.has(8) ? [268, 336] : [268, 302, 336];
  for (const sx of swirls) {
    ctx.beginPath();
    ctx.moveTo(sx, 356);
    ctx.bezierCurveTo(sx - 10, 338, sx + 10, 326, sx, 306);
    ctx.stroke();
  }
  // crates, barrels, cat (diff 3: cat gone; diff 4: extra barrel)
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(178, 420, 40, 38); ctx.fillRect(186, 386, 34, 34);
  ctx.strokeStyle = '#5e3a1e'; ctx.lineWidth = 2.4;
  ctx.strokeRect(178, 420, 40, 38); ctx.strokeRect(186, 386, 34, 34);
  ctx.beginPath(); ctx.moveTo(178, 420); ctx.lineTo(218, 458); ctx.moveTo(218, 420); ctx.lineTo(178, 458); ctx.stroke();
  const barrels = m.has(4) ? [396, 428] : [396];
  for (const bx of barrels) {
    rr(ctx, bx, 416, 30, 44, 9); ctx.fillStyle = '#7d4f2c'; ctx.fill();
    ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(bx, 428); ctx.lineTo(bx + 30, 428); ctx.moveTo(bx, 448); ctx.lineTo(bx + 30, 448); ctx.stroke();
  }
  if (!m.has(3)) {
    const cx = 203, cy = 378;
    ctx.fillStyle = '#574b9e';
    ctx.beginPath(); ctx.ellipse(cx, cy, 17, 11, 0, 0, Math.PI * 2); ctx.fill(); // body
    ctx.beginPath(); ctx.ellipse(cx + 8, cy + 3, 8, 6, 0, 0, Math.PI * 2); ctx.fillStyle = '#cfc6ff'; ctx.fill();
    circ(ctx, cx + 15, cy - 9, 9, '#574b9e'); // head
    tri(ctx, cx + 8, cy - 15, cx + 11, cy - 24, cx + 14, cy - 15, '#574b9e');
    tri(ctx, cx + 16, cy - 16, cx + 20, cy - 24, cx + 22, cy - 14, '#574b9e');
    ctx.strokeStyle = '#574b9e'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 2); ctx.quadraticCurveTo(cx - 28, cy - 8, cx - 22, cy - 20); ctx.stroke();
    circ(ctx, cx + 18, cy - 10, 1.8, '#ffd93d'); // eye
  }
}

// ---------------------------------------------------------------- scene 2
function paintHarbor(ctx, m, t) {
  sky(ctx, [[0, '#2a4d8f'], [0.42, '#e8907c'], [0.62, '#f7c59f'], [1, '#f7c59f']]);
  cloud(ctx, 120, 84, 1.1, '#f6d8c3', 0.9);
  cloud(ctx, 430, 60, 0.9, '#f2c9b8', 0.85);
  if (m.has(5)) cloud(ctx, 286, 128, 0.75, '#f6d8c3', 0.9); // diff 5: extra cloud
  // sun (diff 4: sun grows)
  const sunR = m.has(4) ? 46 : 34;
  glow(ctx, 300, 316, 130, 'rgba(255,190,110,0.45)');
  circ(ctx, 300, 316, sunR, '#ffd98a');
  circ(ctx, 300, 316, sunR - 9, '#ffe9b0');
  // distant headland
  ctx.fillStyle = '#5b4a7a';
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.quadraticCurveTo(120, 282, 250, 326);
  ctx.lineTo(250, 352); ctx.lineTo(0, 352); ctx.closePath(); ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 340, 0, PH);
  sea.addColorStop(0, '#e8907c'); sea.addColorStop(0.25, '#3d7ea6'); sea.addColorStop(1, '#1d4e6e');
  ctx.fillStyle = sea; ctx.fillRect(0, 340, PW, PH - 340);
  // sun reflection (diff 8: reflection path gone)
  if (!m.has(8)) {
    const rrng = mulberry32(19);
    ctx.fillStyle = 'rgba(255,217,138,0.75)';
    for (let i = 0; i < 26; i++) {
      const y = 352 + i * 7, w = 16 + rrng() * 52 + i * 1.6;
      ctx.globalAlpha = 0.75 - i * 0.02;
      rr(ctx, 300 - w / 2 + (rrng() - 0.5) * 26, y, w, 3.4, 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // wave strokes
  const wrng = mulberry32(23);
  ctx.strokeStyle = 'rgba(220,245,255,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const x = wrng() * PW, y = 356 + wrng() * 168, w = 14 + wrng() * 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke();
  }
  // lighthouse on rocks (diff 0: stripes turn teal; diff 9: lamp dark)
  ctx.fillStyle = '#4a3b5e';
  ctx.beginPath(); ctx.moveTo(452, 430); ctx.lineTo(486, 388); ctx.lineTo(548, 388); ctx.lineTo(584, 430);
  ctx.lineTo(584, 452); ctx.lineTo(452, 452); ctx.closePath(); ctx.fill();
  const stripe = m.has(0) ? '#1d7874' : '#c73e54';
  for (let i = 0; i < 5; i++) {
    const y = 388 - i * 34, wTop = 44 - i * 3.4, wBot = 47.4 - i * 3.4;
    ctx.fillStyle = i % 2 ? '#f4f1de' : stripe;
    ctx.beginPath();
    ctx.moveTo(518 - wBot / 2, y); ctx.lineTo(518 + wBot / 2, y);
    ctx.lineTo(518 + wTop / 2, y - 34); ctx.lineTo(518 - wTop / 2, y - 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2b2350'; ctx.fillRect(494, 196, 48, 10); // gallery
  if (!m.has(9)) glow(ctx, 518, 182, 56, 'rgba(255,230,150,0.55)');
  rr(ctx, 502, 164, 32, 34, 4); ctx.fillStyle = m.has(9) ? '#3a3a55' : '#ffe9b0'; ctx.fill();
  tri(ctx, 496, 166, 540, 166, 518, 138, '#2b2350');
  ctx.fillStyle = '#2b2350'; rr(ctx, 510, 356, 16, 32, 7); ctx.fill(); // door
  // sailboats (diff 1: big sail turns coral; diff 7: boat name changes)
  const boat = (x, y, s, sail, hull, name) => {
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 86 * s); ctx.stroke();
    tri(ctx, x + 3 * s, y - 84 * s, x + 3 * s, y - 8 * s, x + 52 * s, y - 8 * s, sail);
    tri(ctx, x - 3 * s, y - 78 * s, x - 3 * s, y - 8 * s, x - 40 * s, y - 8 * s, '#f4f1de');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(x - 46 * s, y); ctx.lineTo(x + 56 * s, y); ctx.lineTo(x + 40 * s, y + 20 * s);
    ctx.lineTo(x - 30 * s, y + 20 * s); ctx.closePath(); ctx.fill();
    if (name) {
      ctx.fillStyle = '#fff6e3'; ctx.font = `bold ${Math.round(13 * s)}px Georgia, serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name, x + 4 * s, y + 10 * s);
    }
  };
  boat(150, 404, 1.15, m.has(1) ? '#ff6b5e' : '#f4f1de', '#7a3b2e', m.has(7) ? 'WAVE' : 'WREN');
  boat(356, 438, 0.8, '#a8dadc', '#1d4e6e', null);
  boat(78, 472, 0.62, '#ffd93d', '#386641', null);
  // flag on the big boat (diff 6: flag colour flips)
  tri(ctx, 150, 306, 150, 320, 172, 313, m.has(6) ? '#2ec4b6' : '#c73e54');
  // buoy (diff 3: buoy turns yellow)
  const buoyCol = m.has(3) ? '#ffd93d' : '#e63946';
  ctx.fillStyle = buoyCol;
  ctx.beginPath(); ctx.moveTo(252, 492); ctx.lineTo(270, 492); ctx.lineTo(266, 514); ctx.lineTo(256, 514); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4f1de'; ctx.fillRect(254, 500, 14, 5);
  circ(ctx, 261, 486, 5, buoyCol);
  // gulls (diff 2: one gull missing)
  const gulls = [[96, 120], [150, 96], [210, 140], [470, 110], [520, 84]];
  gulls.forEach(([x, y], i) => { if (!(m.has(2) && i === 2)) bird(ctx, x, y, 1, '#2b2350'); });
  // dock in the foreground
  ctx.fillStyle = '#5e3a1e'; ctx.fillRect(0, 500, 210, 14);
  ctx.fillStyle = '#4a2c1a';
  for (const px of [18, 92, 176]) ctx.fillRect(px, 500, 12, 40);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * 36, 500); ctx.lineTo(i * 36, 514); ctx.stroke(); }
  // crates + coiled rope on the dock
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(28, 462, 38, 38); ctx.fillRect(70, 472, 30, 28);
  ctx.strokeStyle = '#5e3a1e'; ctx.lineWidth = 2.4;
  ctx.strokeRect(28, 462, 38, 38); ctx.strokeRect(70, 472, 30, 28);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  for (const r of [13, 8]) { ctx.beginPath(); ctx.ellipse(150, 494, r + 6, r * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
}

// ---------------------------------------------------------------- scene 3
function paintAlpine(ctx, m, t) {
  sky(ctx, [[0, '#7fb2e5'], [0.6, '#cfe8f7'], [1, '#eef7fd']]);
  cloud(ctx, 110, 70, 1, '#ffffff', 0.95);
  cloud(ctx, 470, 52, 0.85, '#ffffff', 0.9);
  circ(ctx, 548, 66, 26, '#ffd93d'); glow(ctx, 548, 66, 60, 'rgba(255,217,61,0.4)');
  // mountains (diff 8: snow cap shrinks on the tall peak)
  const peak = (x, base, h, w, capScale) => {
    tri(ctx, x - w / 2, base, x + w / 2, base, x, base - h, '#6a86b8');
    tri(ctx, x, base - h, x + w / 2, base, x + w * 0.12, base, '#55709f');
    const capH = h * 0.34 * capScale, capW = w * 0.34 * capScale;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - capW / 2, base - h + capH);
    ctx.lineTo(x - capW * 0.18, base - h + capH * 0.72);
    ctx.lineTo(x + capW * 0.1, base - h + capH * 0.95);
    ctx.lineTo(x + capW * 0.3, base - h + capH * 0.7);
    ctx.lineTo(x + capW / 2, base - h + capH);
    ctx.lineTo(x, base - h);
    ctx.closePath(); ctx.fill();
  };
  peak(120, 330, 210, 300, 1);
  peak(320, 340, 268, 340, m.has(8) ? 0.45 : 1);
  peak(520, 332, 196, 290, 1);
  // snow field
  ctx.fillStyle = '#f4faff'; ctx.fillRect(0, 330, PW, PH - 330);
  ctx.fillStyle = '#dceefb';
  ctx.beginPath(); ctx.ellipse(140, 392, 190, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(480, 452, 210, 30, 0, 0, Math.PI * 2); ctx.fill();
  // pine trees (diff 4: one pine missing)
  const pine = (x, y, s) => {
    ctx.fillStyle = '#5e3a1e'; ctx.fillRect(x - 3 * s, y - 12 * s, 6 * s, 14 * s);
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s, top = y - (66 - i * 20) * s;
      tri(ctx, x - w / 2, top + 30 * s, x + w / 2, top + 30 * s, x, top, i % 2 ? '#1d5c46' : '#237a5a');
      tri(ctx, x - w * 0.2, top + 12 * s, x + w * 0.2, top + 12 * s, x, top, '#ffffff');
    }
  };
  const pines = [[36, 420, 1.15], [84, 452, 0.9], [540, 428, 1.2], [574, 466, 0.95], [492, 392, 0.75], [140, 392, 0.7]];
  pines.forEach(([x, y, s], i) => { if (!(m.has(4) && i === 2)) pine(x, y, s); });
  // chalets (diff 3: left roof turns green; diff 9: door colour; diff 1: window dark)
  const chalet = (x, y, s, roof, door, darkWin) => {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x, y, 118 * s, 76 * s);
    ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + i * 15 * s); ctx.lineTo(x + 118 * s, y + i * 15 * s); ctx.stroke(); }
    tri(ctx, x - 14 * s, y + 4 * s, x + 132 * s, y + 4 * s, x + 59 * s, y - 52 * s, roof);
    tri(ctx, x + 30 * s, y - 26 * s, x + 88 * s, y - 26 * s, x + 59 * s, y - 52 * s, '#ffffff');
    rr(ctx, x + 48 * s, y + 34 * s, 24 * s, 42 * s, 8 * s); ctx.fillStyle = door; ctx.fill();
    circ(ctx, x + 66 * s, y + 56 * s, 2.6 * s, '#ffd93d');
    for (const [wx, wy] of [[14, 20], [86, 20], [14, 50], [86, 50]]) {
      const dark = darkWin && wx === 86 && wy === 20;
      rr(ctx, x + wx * s, y + wy * s, 18 * s, 18 * s, 3);
      ctx.fillStyle = dark ? '#33415e' : '#ffca6a'; ctx.fill();
      ctx.strokeStyle = '#5e3a1e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + (wx + 9) * s, y + wy * s); ctx.lineTo(x + (wx + 9) * s, y + (wy + 18) * s);
      ctx.stroke();
    }
    // chimney
    ctx.fillStyle = '#7a7a8a'; ctx.fillRect(x + 92 * s, y - 44 * s, 14 * s, 30 * s);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 90 * s, y - 48 * s, 18 * s, 6 * s);
  };
  chalet(120, 398, 1, m.has(3) ? '#237a5a' : '#a63d40', m.has(9) ? '#1d7874' : '#c73e54', m.has(1));
  chalet(392, 414, 0.86, '#7a4a8a', '#386641', false);
  // chimney smoke (diff 5: smoke rings vanish)
  if (!m.has(5)) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [x, y, r] of [[226, 338, 9], [238, 318, 12], [254, 294, 15], [492, 356, 8], [504, 338, 11]]) circ(ctx, x, y, r, 'rgba(255,255,255,0.85)');
  }
  // church tower with clock (diff 0: clock hands move)
  ctx.fillStyle = '#e8ddc8'; ctx.fillRect(300, 300, 52, 150);
  tri(ctx, 292, 302, 360, 302, 326, 236, '#386641');
  circ(ctx, 326, 232, 5, '#ffd93d');
  circ(ctx, 326, 336, 19, '#fff6e3');
  ctx.strokeStyle = '#2b2350'; ctx.lineWidth = 2.6; ctx.stroke();
  const hourA = m.has(0) ? -0.5 : -2.2, minA = m.has(0) ? 2.6 : 0.4;
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(326, 336); ctx.lineTo(326 + Math.cos(hourA) * 10, 336 + Math.sin(hourA) * 10); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(326, 336); ctx.lineTo(326 + Math.cos(minA) * 15, 336 + Math.sin(minA) * 15); ctx.stroke();
  rr(ctx, 314, 392, 24, 40, 10); ctx.fillStyle = '#5e3a1e'; ctx.fill();
  rr(ctx, 316, 364, 20, 24, 9); ctx.fillStyle = '#ffca6a'; ctx.fill();
  // flag on the tower (diff 7: flag turns gold)
  tri(ctx, 326, 232, 326, 244, 348, 238, m.has(7) ? '#ffd93d' : '#c73e54');
  // snowman (diff 2: scarf turns violet)
  circ(ctx, 64, 508, 24, '#ffffff'); circ(ctx, 64, 470, 17, '#ffffff'); circ(ctx, 64, 442, 12, '#ffffff');
  circ(ctx, 60, 439, 2, '#2b2350'); circ(ctx, 68, 439, 2, '#2b2350');
  tri(ctx, 64, 443, 64, 448, 78, 446, '#e76f51');
  ctx.fillStyle = m.has(2) ? '#6c5ce7' : '#c73e54';
  rr(ctx, 50, 452, 28, 8, 4); ctx.fill(); ctx.fillRect(70, 458, 8, 20);
  circ(ctx, 64, 470, 2.6, '#2b2350'); circ(ctx, 64, 482, 2.6, '#2b2350');
  ctx.strokeStyle = '#5e3a1e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(48, 468); ctx.lineTo(28, 448); ctx.moveTo(80, 468); ctx.lineTo(100, 450); ctx.stroke();
  // sled (diff 6: sled turns teal)
  const sledCol = m.has(6) ? '#1d7874' : '#c73e54';
  ctx.strokeStyle = sledCol; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(430, 512); ctx.lineTo(512, 512); ctx.quadraticCurveTo(528, 512, 526, 498); ctx.stroke();
  ctx.fillStyle = sledCol; rr(ctx, 442, 492, 66, 9, 4); ctx.fill();
  ctx.fillRect(450, 501, 6, 11); ctx.fillRect(492, 501, 6, 11);
  // fence + path + falling snow
  ctx.fillStyle = '#8a5a33';
  for (let i = 0; i < 7; i++) ctx.fillRect(246 + i * 26, 478 + (i % 2) * 3, 6, 30);
  ctx.fillRect(242, 488, 172, 5);
  const snow = mulberry32(41);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.5 + snow() * 0.5; circ(ctx, snow() * PW, snow() * PH, 1.6 + snow() * 2.2, '#ffffff'); }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- scene 4
function paintAutumnPark(ctx, m, t) {
  sky(ctx, [[0, '#f7d9a8'], [0.5, '#f9e7c3'], [1, '#fdf3d8']]);
  circ(ctx, 84, 72, 30, '#ffb84d'); glow(ctx, 84, 72, 76, 'rgba(255,184,77,0.45)');
  cloud(ctx, 330, 66, 1, '#ffffff', 0.9);
  if (!m.has(8)) cloud(ctx, 512, 104, 0.8, '#ffffff', 0.85); // diff 8: cloud gone
  // distant tree line
  const line = mulberry32(61);
  for (let i = 0; i < 16; i++) {
    const x = i * 40 + line() * 18, r = 34 + line() * 26;
    circ(ctx, x, 268 - line() * 22, r, ['#d97b4f', '#c95d3b', '#e8a04c', '#b84a39'][i % 4]);
  }
  ctx.fillStyle = '#a8b56b'; ctx.fillRect(0, 292, PW, PH - 292);
  ctx.fillStyle = '#97a55c';
  ctx.beginPath(); ctx.ellipse(120, 360, 200, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(520, 420, 190, 36, 0, 0, Math.PI * 2); ctx.fill();
  // winding path
  ctx.fillStyle = '#e8d3a2';
  ctx.beginPath();
  ctx.moveTo(258, PH); ctx.quadraticCurveTo(300, 440, 268, 368);
  ctx.quadraticCurveTo(250, 322, 292, 292); ctx.lineTo(348, 292);
  ctx.quadraticCurveTo(316, 340, 340, 396); ctx.quadraticCurveTo(366, 462, 356, PH);
  ctx.closePath(); ctx.fill();
  // pond with ducks (diff 0: a duck fewer)
  ctx.beginPath(); ctx.ellipse(462, 470, 118, 44, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7fc8bc'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(462, 462, 104, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#93d8cb'; ctx.fill();
  const duck = (x, y, s) => {
    ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f4f1de'; ctx.fill();
    circ(ctx, x + 14 * s, y - 9 * s, 7 * s, '#1d7874');
    tri(ctx, x + 20 * s, y - 10 * s, x + 20 * s, y - 5 * s, x + 29 * s, y - 7 * s, '#ffb84d');
    ctx.beginPath(); ctx.ellipse(x - 3 * s, y - 2 * s, 10 * s, 5.4 * s, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#d9d2b8'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 8 * s, 22 * s, 5 * s, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  };
  duck(420, 458, 1); duck(492, 484, 0.85);
  if (!m.has(0)) duck(516, 448, 0.7);
  // big trees (diff 7: fruit dots appear on the left tree)
  const bigTree = (x, y, s, cols, fruit) => {
    ctx.fillStyle = '#5e3a1e';
    ctx.beginPath();
    ctx.moveTo(x - 11 * s, y); ctx.quadraticCurveTo(x - 6 * s, y - 90 * s, x - 26 * s, y - 128 * s);
    ctx.lineTo(x - 14 * s, y - 132 * s); ctx.quadraticCurveTo(x - 2 * s, y - 100 * s, x + 2 * s, y - 96 * s);
    ctx.quadraticCurveTo(x + 8 * s, y - 118 * s, x + 30 * s, y - 140 * s);
    ctx.lineTo(x + 38 * s, y - 132 * s); ctx.quadraticCurveTo(x + 12 * s, y - 92 * s, x + 11 * s, y);
    ctx.closePath(); ctx.fill();
    const blobs = [[0, -168, 62], [-52, -138, 44], [54, -142, 46], [-26, -196, 42], [30, -198, 44], [0, -128, 48]];
    blobs.forEach(([dx, dy, r], i) => circ(ctx, x + dx * s, y + dy * s, r * s, cols[i % cols.length]));
    const leafRng = mulberry32(Math.round(x));
    for (let i = 0; i < 26; i++) {
      const a = leafRng() * Math.PI * 2, d = leafRng() * 74 * s;
      circ(ctx, x + Math.cos(a) * d, y - 162 * s + Math.sin(a) * d * 0.72, 5 * s, cols[i % cols.length]);
    }
    if (fruit) {
      const fr = mulberry32(99);
      for (let i = 0; i < 14; i++) {
        const a = fr() * Math.PI * 2, d = 18 + fr() * 56 * s;
        circ(ctx, x + Math.cos(a) * d, y - 162 * s + Math.sin(a) * d * 0.72, 5.4, '#c73e54');
        circ(ctx, x + Math.cos(a) * d - 1.6, y - 162 * s + Math.sin(a) * d * 0.72 - 1.6, 1.8, '#ffb3ba');
      }
    }
  };
  bigTree(118, 446, 1.12, ['#e07a3f', '#c95d3b', '#f2a541', '#d97b4f'], m.has(7));
  bigTree(516, 402, 0.92, ['#b84a39', '#e8a04c', '#c95d3b', '#f2a541'], false);
  // squirrel on the left trunk (diff 6: squirrel gone)
  if (!m.has(6)) {
    const x = 142, y = 372;
    ctx.fillStyle = '#a85b2a';
    ctx.beginPath(); ctx.ellipse(x, y, 11, 15, 0.25, 0, Math.PI * 2); ctx.fill();
    circ(ctx, x + 8, y - 16, 8.4, '#a85b2a');
    tri(ctx, x + 2, y - 22, x + 5, y - 32, x + 8, y - 22, '#a85b2a');
    tri(ctx, x + 10, y - 23, x + 14, y - 32, x + 16, y - 21, '#a85b2a');
    ctx.strokeStyle = '#8a4520'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 8, y + 10); ctx.quadraticCurveTo(x - 26, y - 6, x - 16, y - 30); ctx.stroke();
    circ(ctx, x + 11, y - 17, 1.9, '#2b1a10');
    circ(ctx, x + 14, y - 4, 5, '#7a4a21'); // acorn
  }
  // bench (diff 3: bench turns teal)
  const benchCol = m.has(3) ? '#1d7874' : '#8a5a33';
  ctx.fillStyle = benchCol;
  for (let i = 0; i < 3; i++) ctx.fillRect(196, 402 + i * 13, 96, 8);
  ctx.fillRect(196, 446, 96, 9);
  ctx.fillStyle = '#3a3a45';
  ctx.fillRect(204, 455, 8, 26); ctx.fillRect(276, 455, 8, 26);
  ctx.fillRect(200, 398, 7, 52); ctx.fillRect(281, 398, 7, 52);
  // lamppost (diff 4: lamp lit in daylight)
  ctx.fillStyle = '#2f3e46'; ctx.fillRect(356, 348, 7, 128);
  ctx.beginPath(); ctx.moveTo(359, 348); ctx.quadraticCurveTo(359, 322, 384, 320); ctx.strokeStyle = '#2f3e46'; ctx.lineWidth = 6; ctx.stroke();
  if (m.has(4)) glow(ctx, 388, 334, 44, 'rgba(255,205,90,0.65)');
  circ(ctx, 388, 334, 11, m.has(4) ? '#ffd93d' : '#e8e4d8');
  ctx.strokeStyle = '#2f3e46'; ctx.lineWidth = 2.6; ctx.stroke();
  tri(ctx, 374, 326, 402, 326, 388, 312, '#2f3e46');
  // kite (diff 1: kite turns violet)
  const kiteCol = m.has(1) ? '#6c5ce7' : '#e63946';
  ctx.save(); ctx.translate(238, 118); ctx.rotate(0.32);
  tri(ctx, 0, -34, 26, 0, 0, 0, kiteCol);
  tri(ctx, 0, -34, -26, 0, 0, 0, '#ffd93d');
  tri(ctx, 0, 40, 26, 0, 0, 0, '#2ec4b6');
  tri(ctx, 0, 40, -26, 0, 0, 0, kiteCol);
  ctx.restore();
  ctx.strokeStyle = 'rgba(90,60,30,0.65)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(244, 152); ctx.quadraticCurveTo(286, 220, 330, 300); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const u = 0.22 + i * 0.2;
    const x = (1 - u) * (1 - u) * 244 + 2 * (1 - u) * u * 286 + u * u * 330;
    const y = (1 - u) * (1 - u) * 152 + 2 * (1 - u) * u * 220 + u * u * 300;
    tri(ctx, x, y, x + 13, y + 4, x + 2, y + 11, ['#e63946', '#ffd93d', '#2ec4b6', '#ff8fab'][i]);
  }
  // picnic blanket + basket (diff 5: blanket turns blue; diff 9: lid open)
  const blanket = m.has(5) ? '#4361ee' : '#c73e54';
  ctx.save(); ctx.translate(96, 500); ctx.transform(1, 0, -0.22, 0.52, 0, 0);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    ctx.fillStyle = (i + j) % 2 ? '#fff6e3' : blanket;
    ctx.fillRect(i * 30, j * 30, 30, 30);
  }
  ctx.restore();
  rr(ctx, 150, 486, 44, 30, 5); ctx.fillStyle = '#b07a45'; ctx.fill();
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 2.4; ctx.stroke();
  if (m.has(9)) {
    ctx.save(); ctx.translate(150, 486); ctx.rotate(-0.85);
    rr(ctx, 0, -9, 44, 10, 4); ctx.fillStyle = '#c98d54'; ctx.fill(); ctx.restore();
    circ(ctx, 162, 484, 7, '#e63946'); circ(ctx, 178, 482, 7, '#ffb84d');
  } else {
    rr(ctx, 148, 478, 48, 11, 5); ctx.fillStyle = '#c98d54'; ctx.fill();
  }
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(172, 486, 17, Math.PI, 0); ctx.stroke();
  // leaf piles + falling leaves (diff 2: a pile is missing)
  const pile = (x, y, s) => {
    const pr = mulberry32(Math.round(x * 3));
    for (let i = 0; i < 16; i++) {
      circ(ctx, x + (pr() - 0.5) * 74 * s, y - pr() * 15 * s, (6 + pr() * 7) * s,
        ['#e07a3f', '#c95d3b', '#f2a541', '#a85b2a'][i % 4]);
    }
  };
  pile(238, 508, 1);
  if (!m.has(2)) pile(392, 524, 0.9);
  const fall = mulberry32(53);
  for (let i = 0; i < 22; i++) {
    const x = fall() * PW, y = 150 + fall() * 330;
    ctx.save(); ctx.translate(x, y); ctx.rotate(fall() * Math.PI);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = ['#e07a3f', '#f2a541', '#c95d3b'][i % 3]; ctx.fill(); ctx.restore();
  }
}

// ---------------------------------------------------------------- scene 5
function paintOasis(ctx, m, t) {
  sky(ctx, [[0, '#3b2a63'], [0.45, '#9a4a7a'], [0.72, '#e88a5e'], [1, '#f7c59f']]);
  stars(ctx, 211, 60, 190);
  // low sun (diff 6: sun climbs and shrinks)
  const sunY = m.has(6) ? 218 : 272, sunR = m.has(6) ? 30 : 42;
  glow(ctx, 302, sunY, 120, 'rgba(255,170,90,0.5)');
  circ(ctx, 302, sunY, sunR, '#ffb84d');
  circ(ctx, 302, sunY, sunR - 10, '#ffd98a');
  bird(ctx, 150, 120, 1, '#2b1a3e'); bird(ctx, 196, 96, 0.8, '#2b1a3e');
  if (!m.has(5)) bird(ctx, 452, 108, 0.9, '#2b1a3e'); // diff 5: a bird fewer
  // dunes
  const dune = (y, col, lift) => {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(0, y);
    ctx.quadraticCurveTo(160, y - lift, 330, y - lift * 0.3);
    ctx.quadraticCurveTo(480, y + lift * 0.35, PW, y - lift * 0.55);
    ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath(); ctx.fill();
  };
  dune(330, '#c97b4a', 56);
  dune(392, '#e0a05e', 44);
  dune(462, '#edb877', 34);
  // oasis pond
  ctx.beginPath(); ctx.ellipse(318, 486, 150, 40, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2a9d8f'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(318, 478, 132, 31, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#43b8a8'; ctx.fill();
  if (!m.has(9)) { // diff 9: sun glints on the water gone
    ctx.fillStyle = 'rgba(255,217,138,0.8)';
    const gr = mulberry32(29);
    for (let i = 0; i < 12; i++) { rr(ctx, 262 + gr() * 110, 462 + gr() * 34, 14 + gr() * 26, 3.2, 2); ctx.fill(); }
  }
  // palm trees (diff 0: coconuts fewer on the tall palm)
  const palm = (x, y, s, lean, coconuts) => {
    ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 26 * s, y - 86 * s, x + lean * 58 * s, y - 150 * s); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,55,25,0.55)'; ctx.lineWidth = 2.4 * s;
    for (let i = 1; i < 6; i++) {
      const u = i / 6;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * (x + lean * 26 * s) + u * u * (x + lean * 58 * s);
      const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y - 86 * s) + u * u * (y - 150 * s);
      ctx.beginPath(); ctx.moveTo(px - 6 * s, py); ctx.lineTo(px + 6 * s, py - 3 * s); ctx.stroke();
    }
    const tx = x + lean * 58 * s, ty = y - 150 * s;
    ctx.strokeStyle = '#2d7a4f'; ctx.lineWidth = 6.4 * s;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.92 + i * (Math.PI * 0.94 / 7);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 62 * s, ty + Math.sin(a) * 52 * s - 16 * s,
        tx + Math.cos(a) * 96 * s, ty + Math.sin(a) * 78 * s + 26 * s);
      ctx.stroke();
    }
    for (let i = 0; i < coconuts; i++) {
      circ(ctx, tx - 12 * s + i * 13 * s, ty + 10 * s + (i % 2) * 7 * s, 7.4 * s, '#5e3a1e');
    }
  };
  palm(128, 486, 1.18, 1, m.has(0) ? 2 : 5);
  palm(498, 470, 0.95, -1, 4);
  palm(556, 500, 0.7, -1, 3);
  // tent (diff 2: stripe turns teal)
  tri(ctx, 58, 452, 196, 452, 127, 352, '#e8dcc0');
  tri(ctx, 127, 352, 196, 452, 158, 452, '#d9c9a3');
  ctx.fillStyle = m.has(2) ? '#1d7874' : '#c73e54';
  ctx.beginPath();
  ctx.moveTo(92, 402); ctx.lineTo(162, 402); ctx.lineTo(176, 424); ctx.lineTo(78, 424);
  ctx.closePath(); ctx.fill();
  tri(ctx, 108, 452, 146, 452, 127, 404, '#4a2c1a');
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(127, 352); ctx.lineTo(127, 330); ctx.stroke();
  tri(ctx, 127, 330, 127, 344, 150, 337, '#ffd93d');
  // camel (diff 1: saddle blanket turns violet)
  const camel = (x, y, s) => {
    ctx.fillStyle = '#c98d54';
    ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 27 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 28 * s, 24 * s, 17 * s, 0, Math.PI, 0); ctx.fill(); // hump
    ctx.strokeStyle = '#c98d54'; ctx.lineWidth = 15 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 44 * s, y - 12 * s);
    ctx.quadraticCurveTo(x + 66 * s, y - 44 * s, x + 62 * s, y - 66 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 68 * s, y - 70 * s, 15 * s, 9 * s, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = '#c98d54'; ctx.fill();
    circ(ctx, x + 72 * s, y - 73 * s, 2.2 * s, '#2b1a10');
    tri(ctx, x + 56 * s, y - 76 * s, x + 60 * s, y - 88 * s, x + 64 * s, y - 75 * s, '#b07a45');
    ctx.lineWidth = 9 * s;
    for (const lx of [-36, -22, 30, 44]) {
      ctx.beginPath(); ctx.moveTo(x + lx * s, y + 18 * s);
      ctx.lineTo(x + lx * s + (lx < 0 ? -3 : 3) * s, y + 62 * s); ctx.stroke();
    }
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x - 50 * s, y - 8 * s);
    ctx.quadraticCurveTo(x - 62 * s, y + 16 * s, x - 56 * s, y + 36 * s); ctx.stroke();
    // saddle blanket
    rr(ctx, x - 30 * s, y - 34 * s, 46 * s, 30 * s, 5 * s);
    ctx.fillStyle = m.has(1) ? '#6c5ce7' : '#c73e54'; ctx.fill();
    ctx.fillStyle = '#ffd93d';
    for (let i = 0; i < 4; i++) tri(ctx, x - 24 * s + i * 12 * s, y - 12 * s, x - 18 * s + i * 12 * s, y - 12 * s, x - 21 * s + i * 12 * s, y - 20 * s, '#ffd93d');
  };
  camel(392, 392, 0.92);
  // cacti (diff 3: flower appears)
  const cactus = (x, y, s, flower) => {
    ctx.fillStyle = '#2d7a4f';
    rr(ctx, x - 11 * s, y - 84 * s, 22 * s, 84 * s, 11 * s); ctx.fill();
    rr(ctx, x - 34 * s, y - 58 * s, 15 * s, 34 * s, 7 * s); ctx.fill();
    rr(ctx, x - 34 * s, y - 34 * s, 26 * s, 13 * s, 6 * s); ctx.fill();
    rr(ctx, x + 20 * s, y - 70 * s, 15 * s, 40 * s, 7 * s); ctx.fill();
    rr(ctx, x + 9 * s, y - 42 * s, 26 * s, 13 * s, 6 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 78 * s); ctx.lineTo(x - 4 * s, y - 8 * s); ctx.stroke();
    if (flower) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        circ(ctx, x + Math.cos(a) * 8 * s, y - 90 * s + Math.sin(a) * 8 * s, 6 * s, '#ff8fab');
      }
      circ(ctx, x, y - 90 * s, 5 * s, '#ffd93d');
    }
  };
  cactus(52, 520, 0.9, m.has(3));
  cactus(566, 436, 0.62, false);
  // rug + jars by the tent (diff 7: rug pattern colour; diff 4: a jar missing)
  ctx.save(); ctx.translate(212, 478); ctx.transform(1, 0, -0.3, 0.5, 0, 0);
  ctx.fillStyle = m.has(7) ? '#1d7874' : '#8a3324'; ctx.fillRect(0, 0, 104, 64);
  ctx.strokeStyle = '#ffd93d'; ctx.lineWidth = 4; ctx.strokeRect(8, 8, 88, 48);
  ctx.fillStyle = '#ffd93d';
  for (const [dx, dy] of [[30, 32], [52, 32], [74, 32]]) {
    ctx.beginPath(); ctx.moveTo(dx, dy - 13); ctx.lineTo(dx + 11, dy); ctx.lineTo(dx, dy + 13); ctx.lineTo(dx - 11, dy);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const jar = (x, y, s, col) => {
    ctx.beginPath();
    ctx.moveTo(x - 8 * s, y - 34 * s); ctx.lineTo(x + 8 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 17 * s, y - 18 * s, x + 13 * s, y);
    ctx.lineTo(x - 13 * s, y);
    ctx.quadraticCurveTo(x - 17 * s, y - 18 * s, x - 8 * s, y - 34 * s);
    ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = 'rgba(255,246,227,0.8)'; ctx.fillRect(x - 12 * s, y - 16 * s, 24 * s, 4 * s);
  };
  jar(196, 470, 1, '#b5651d');
  if (!m.has(4)) jar(228, 476, 0.8, '#1d7874');
  jar(164, 478, 0.72, '#8a3324');
  // rocks (diff 8: a rock appears by the pond)
  const rock = (x, y, s) => {
    ctx.fillStyle = '#9a7a63';
    ctx.beginPath();
    ctx.moveTo(x - 22 * s, y); ctx.lineTo(x - 12 * s, y - 16 * s); ctx.lineTo(x + 6 * s, y - 20 * s);
    ctx.lineTo(x + 22 * s, y - 8 * s); ctx.lineTo(x + 18 * s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 16 * s); ctx.lineTo(x + 6 * s, y - 20 * s); ctx.lineTo(x + 2 * s, y - 6 * s);
    ctx.closePath(); ctx.fill();
  };
  rock(96, 532, 1); rock(522, 528, 0.85);
  if (m.has(8)) rock(452, 500, 0.9);
  // grass tufts at the water edge
  ctx.strokeStyle = '#2d7a4f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const tuft = mulberry32(37);
  for (let i = 0; i < 18; i++) {
    const x = 196 + tuft() * 250, y = 500 + tuft() * 26;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dx, y - 12, x + dx * 1.7, y - 19); ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------- scene 6
function paintReef(ctx, m, t) {
  sky(ctx, [[0, '#0b3d66'], [0.55, '#11618f'], [1, '#0a2e4f']]);
  // light rays
  ctx.fillStyle = 'rgba(190,240,255,0.10)';
  for (const [x, w] of [[70, 54], [210, 76], [380, 60], [510, 84]]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0);
    ctx.lineTo(x + w - 90, PH); ctx.lineTo(x - 130, PH); ctx.closePath(); ctx.fill();
  }
  // distant reef silhouettes
  ctx.fillStyle = 'rgba(8,44,74,0.75)';
  ctx.beginPath(); ctx.moveTo(0, 470);
  for (const [x, y] of [[90, 420], [190, 458], [300, 414], [420, 452], [520, 424], [604, 456], [604, PH], [0, PH]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  // sand
  ctx.fillStyle = '#e8d8a8';
  ctx.beginPath(); ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(200, 472, 400, 496); ctx.quadraticCurveTo(520, 510, PW, 494);
  ctx.lineTo(PW, PH); ctx.lineTo(0, PH); ctx.closePath(); ctx.fill();
  const peb = mulberry32(43);
  for (let i = 0; i < 34; i++) circ(ctx, peb() * PW, 502 + peb() * 32, 2 + peb() * 3.4, 'rgba(160,130,80,0.6)');
  // corals (diff 6: fan coral turns violet)
  const branchCoral = (x, y, s, col) => {
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    const branch = (bx, by, a, len, w, depth) => {
      if (depth === 0 || len < 7) { circ(ctx, bx, by, w * 0.75, col); return; }
      const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      branch(ex, ey, a - 0.42, len * 0.76, w * 0.74, depth - 1);
      branch(ex, ey, a + 0.38, len * 0.8, w * 0.74, depth - 1);
      if (depth > 2) branch(ex, ey, a + 0.02, len * 0.7, w * 0.66, depth - 1);
    };
    branch(x, y, -Math.PI / 2, 44 * s, 11 * s, 4);
  };
  branchCoral(74, 512, 1.05, '#ff8c69');
  branchCoral(540, 516, 0.9, '#ff6b9d');
  // fan coral
  ctx.save(); ctx.translate(452, 512);
  ctx.strokeStyle = m.has(6) ? '#9b5de5' : '#f15bb5'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (i - 6) * 0.17;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * 44, Math.sin(a) * 56, Math.cos(a) * 72, Math.sin(a) * 92);
    ctx.stroke();
  }
  for (const r of [30, 52, 74]) {
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r, 0, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
  }
  ctx.restore();
  // brain coral + anemone
  ctx.beginPath(); ctx.ellipse(168, 516, 42, 26, 0, Math.PI, 0); ctx.fillStyle = '#e9c46a'; ctx.fill();
  ctx.strokeStyle = 'rgba(150,105,30,0.65)'; ctx.lineWidth = 2.6;
  for (const r of [12, 22, 32]) { ctx.beginPath(); ctx.ellipse(168, 516, r + 8, r * 0.62, 0, Math.PI, 0); ctx.stroke(); }
  ctx.strokeStyle = '#2ec4b6'; ctx.lineWidth = 4.6; ctx.lineCap = 'round';
  const anem = mulberry32(17);
  for (let i = 0; i < 16; i++) {
    const x = 258 + anem() * 44;
    ctx.beginPath(); ctx.moveTo(x, 522);
    ctx.quadraticCurveTo(x + (anem() - 0.5) * 16, 500, x + (anem() - 0.5) * 24, 486 - anem() * 12);
    ctx.stroke();
    circ(ctx, x + (anem() - 0.5) * 24, 484 - anem() * 12, 3.4, '#7bf1d3');
  }
  // seaweed (diff 7: the tall kelp grows)
  const kelp = (x, h, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 528);
    ctx.bezierCurveTo(x - 18, 528 - h * 0.36, x + 18, 528 - h * 0.66, x - 6, 528 - h);
    ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 1; i < 5; i++) {
      const y = 528 - h * i / 5;
      ctx.beginPath(); ctx.ellipse(x + (i % 2 ? 15 : -15), y, 14, 6, i % 2 ? -0.6 : 0.6, 0, Math.PI * 2); ctx.fill();
    }
  };
  kelp(118, m.has(7) ? 238 : 168, '#1d7874');
  kelp(584, 148, '#237a5a');
  kelp(28, 120, '#1d7874');
  // treasure chest (diff 2: lid opens on gems)
  rr(ctx, 316, 478, 84, 44, 6); ctx.fillStyle = '#7a4a21'; ctx.fill();
  ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5e3a1e'; ctx.fillRect(316, 494, 84, 7);
  if (m.has(2)) {
    ctx.save(); ctx.translate(316, 478); ctx.rotate(-0.72);
    rr(ctx, 0, -24, 84, 26, 10); ctx.fillStyle = '#8a5a33'; ctx.fill();
    ctx.strokeStyle = '#4a2c1a'; ctx.stroke(); ctx.restore();
    glow(ctx, 358, 472, 52, 'rgba(255,220,120,0.5)');
    for (const [gx, gy, gc] of [[334, 474, '#ffd93d'], [352, 466, '#ff5964'], [370, 474, '#2ec4b6'], [386, 468, '#ffd93d'], [344, 480, '#f4f1de']]) {
      circ(ctx, gx, gy, 7, gc); circ(ctx, gx - 2, gy - 2, 2.4, 'rgba(255,255,255,0.7)');
    }
  } else {
    ctx.beginPath(); ctx.ellipse(358, 478, 42, 22, 0, Math.PI, 0);
    ctx.fillStyle = '#8a5a33'; ctx.fill();
    ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 3; ctx.stroke();
  }
  rr(ctx, 349, 486, 18, 22, 4); ctx.fillStyle = '#ffd93d'; ctx.fill();
  circ(ctx, 358, 496, 4, '#7a4a21');
  // clam with pearl (diff 8: pearl appears)
  ctx.beginPath(); ctx.ellipse(492, 530, 30, 13, 0, 0, Math.PI * 2); ctx.fillStyle = '#b5838d'; ctx.fill();
  ctx.save(); ctx.translate(492, 528); ctx.rotate(m.has(8) ? -0.62 : -0.16);
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 14, 0, Math.PI, 0); ctx.fillStyle = '#d8a7b1'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,90,0.6)'; ctx.lineWidth = 2.2;
  for (const r of [12, 20, 28]) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.46, 0, Math.PI, 0); ctx.stroke(); }
  ctx.restore();
  if (m.has(8)) { circ(ctx, 492, 522, 8, '#fff6e3'); circ(ctx, 489, 519, 2.6, '#ffffff'); }
  // starfish (diff 4: starfish turns teal)
  const star = (x, y, r, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.48 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    circ(ctx, x, y, r * 0.16, 'rgba(255,255,255,0.55)');
  };
  star(228, 512, 24, m.has(4) ? '#2ec4b6' : '#ff9f45');
  star(548, 486, 15, '#ff6b9d');
  // anchor (diff 9: anchor gone)
  if (!m.has(9)) {
    ctx.strokeStyle = '#5a6a7a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(404, 452); ctx.lineTo(404, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(380, 470); ctx.lineTo(428, 470); ctx.stroke();
    ctx.beginPath(); ctx.arc(404, 502, 30, 0.25, Math.PI - 0.25); ctx.stroke();
    circ(ctx, 404, 444, 9, 'rgba(0,0,0,0)');
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(404, 444, 9, 0, Math.PI * 2); ctx.stroke();
    tri(ctx, 374, 502, 388, 488, 392, 508, '#5a6a7a');
    tri(ctx, 434, 502, 420, 488, 416, 508, '#5a6a7a');
  }
  // fish school (diff 0: the lead fish turns gold)
  const fish = (x, y, s, col, flip = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 10.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    tri(ctx, -19, 0, -33, -11, -33, 11, col);
    tri(ctx, -2, -9, 8, -17, 10, -8, col);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(6, 0, 4.4, 9.4, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 13, -2.6, 2.6, '#10243a');
    ctx.restore();
  };
  fish(196, 168, 1.15, m.has(0) ? '#ffd93d' : '#ff8c42');
  fish(140, 204, 0.9, '#ff8c42'); fish(258, 206, 0.95, '#f4a261');
  fish(104, 150, 0.75, '#f4a261'); fish(308, 160, 0.8, '#ff8c42');
  fish(452, 252, 0.85, '#4cc9f0', -1); fish(506, 222, 0.7, '#4361ee', -1);
  fish(398, 286, 0.65, '#4cc9f0', -1);
  // turtle (diff 1: a shell spot appears)
  const tx = 400, ty = 128;
  ctx.fillStyle = '#5a9367';
  for (const [fx, fy, a] of [[-44, 16, 0.7], [40, 18, -0.6], [-38, -14, -0.8], [44, -12, 0.8]]) {
    ctx.save(); ctx.translate(tx + fx, ty + fy); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 8.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  circ(ctx, tx + 58, ty - 4, 13, '#6fae7c');
  circ(ctx, tx + 63, ty - 8, 2.6, '#10243a');
  ctx.beginPath(); ctx.ellipse(tx, ty, 52, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3d7a52'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(tx, ty, 42, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4c9464'; ctx.fill();
  ctx.strokeStyle = 'rgba(20,60,35,0.55)'; ctx.lineWidth = 2.6;
  for (const [sx, sy, sr] of [[-22, -8, 13], [4, -14, 15], [26, 2, 12], [-8, 12, 14], [-34, 8, 10]]) {
    ctx.beginPath(); ctx.ellipse(tx + sx, ty + sy, sr, sr * 0.74, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (m.has(1)) circ(ctx, tx + 14, ty + 16, 8, '#ffd93d');
  // jellyfish (diff 3: jellyfish gone)
  if (!m.has(3)) {
    const jx = 120, jy = 300;
    glow(ctx, jx, jy, 58, 'rgba(255,150,200,0.30)');
    ctx.beginPath(); ctx.ellipse(jx, jy, 34, 27, 0, Math.PI, 0);
    ctx.fillStyle = 'rgba(255,150,200,0.82)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(jx - 10, jy - 12, 13, 9, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,200,0.75)'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const sx = jx - 26 + i * 10.4;
      ctx.beginPath(); ctx.moveTo(sx, jy + 2);
      ctx.bezierCurveTo(sx - 8, jy + 26, sx + 8, jy + 44, sx - 3, jy + 70);
      ctx.stroke();
    }
  }
  // bubbles (diff 5: bubble column thins)
  const bub = mulberry32(71);
  ctx.strokeStyle = 'rgba(220,250,255,0.8)'; ctx.lineWidth = 1.8;
  const bubbleCount = m.has(5) ? 9 : 24;
  for (let i = 0; i < bubbleCount; i++) {
    const x = 60 + bub() * 480, y = 60 + bub() * 400, r = 2.6 + bub() * 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    circ(ctx, x - r * 0.34, y - r * 0.34, r * 0.24, 'rgba(255,255,255,0.85)');
  }
}

// ---------------------------------------------------------------- registry
// diffs: click centre + radius in panel coordinates, with a player's label.
export const SCENES = [
  {
    id: 'night-market', name: 'Lantern Night Market', sub: 'Stalls, steam and one watchful cat',
    paint: paintNightMarket,
    diffs: [
      { x: 516, y: 74, r: 40, label: 'the moon filled in' },
      { x: 44, y: 368, r: 27, label: 'a lantern changed colour' },
      { x: 498, y: 355, r: 42, label: 'the SILK sign now reads MILK' },
      { x: 203, y: 372, r: 33, label: 'the cat slipped away' },
      { x: 443, y: 438, r: 33, label: 'an extra barrel appeared' },
      { x: 302, y: 312, r: 47, label: 'the noodle awning turned coral' },
      { x: 425, y: 170, r: 27, label: 'a string bulb went missing' },
      { x: 330, y: 266, r: 30, label: 'a rooftop window went dark' },
      { x: 302, y: 330, r: 33, label: 'a steam swirl vanished' },
      { x: 452, y: 508, r: 38, label: 'the puddle lost its star' },
    ],
  },
  {
    id: 'harbor-dawn', name: 'Harbor at Dawn', sub: 'First light, gulls and a striped lighthouse',
    paint: paintHarbor,
    diffs: [
      { x: 518, y: 300, r: 55, label: 'the lighthouse stripes turned teal' },
      { x: 175, y: 358, r: 47, label: 'the big sail turned coral' },
      { x: 210, y: 140, r: 29, label: 'a gull flew off' },
      { x: 261, y: 498, r: 29, label: 'the buoy turned yellow' },
      { x: 300, y: 316, r: 55, label: 'the sun grew' },
      { x: 286, y: 128, r: 43, label: 'an extra cloud drifted in' },
      { x: 161, y: 313, r: 27, label: 'the boat flag changed colour' },
      { x: 154, y: 415, r: 33, label: 'WREN became WAVE' },
      { x: 300, y: 432, r: 57, label: 'the sun-path on the water vanished' },
      { x: 518, y: 180, r: 37, label: 'the lighthouse lamp went dark' },
    ],
  },
  {
    id: 'alpine-village', name: 'Alpine Village', sub: 'Snow, chalets and a clock that lies',
    paint: paintAlpine,
    diffs: [
      { x: 326, y: 336, r: 33, label: 'the tower clock jumped' },
      { x: 215, y: 427, r: 27, label: 'a chalet window went dark' },
      { x: 64, y: 458, r: 29, label: "the snowman's scarf turned violet" },
      { x: 179, y: 372, r: 50, label: 'the left roof turned green' },
      { x: 540, y: 392, r: 47, label: 'a pine tree vanished' },
      { x: 240, y: 316, r: 43, label: 'the chimney smoke cleared' },
      { x: 478, y: 502, r: 47, label: 'the sled turned teal' },
      { x: 337, y: 238, r: 27, label: 'the tower flag turned gold' },
      { x: 320, y: 112, r: 49, label: 'the snow cap shrank' },
      { x: 180, y: 453, r: 29, label: 'the chalet door changed colour' },
    ],
  },
  {
    id: 'autumn-park', name: 'Autumn Park', sub: 'Ducks, a kite and a picnic thief',
    paint: paintAutumnPark,
    diffs: [
      { x: 516, y: 448, r: 33, label: 'a duck paddled away' },
      { x: 238, y: 118, r: 43, label: 'the kite changed colour' },
      { x: 392, y: 516, r: 43, label: 'a leaf pile was swept up' },
      { x: 244, y: 426, r: 50, label: 'the bench turned teal' },
      { x: 388, y: 334, r: 33, label: 'the park lamp lit up' },
      { x: 140, y: 506, r: 50, label: 'the picnic blanket turned blue' },
      { x: 142, y: 366, r: 36, label: 'the squirrel scampered off' },
      { x: 118, y: 264, r: 58, label: 'fruit appeared in the left tree' },
      { x: 512, y: 104, r: 46, label: 'a cloud drifted away' },
      { x: 172, y: 492, r: 36, label: 'the picnic basket opened' },
    ],
  },
  {
    id: 'desert-oasis', name: 'Desert Oasis', sub: 'Palms, a patient camel and low sun',
    paint: paintOasis,
    diffs: [
      { x: 196, y: 322, r: 40, label: 'coconuts went missing' },
      { x: 385, y: 366, r: 43, label: "the camel's blanket turned violet" },
      { x: 127, y: 413, r: 47, label: 'the tent stripe turned teal' },
      { x: 52, y: 438, r: 33, label: 'the cactus flowered' },
      { x: 228, y: 458, r: 30, label: 'a water jar vanished' },
      { x: 452, y: 108, r: 29, label: 'a bird flew off' },
      { x: 302, y: 245, r: 58, label: 'the sun climbed' },
      { x: 262, y: 494, r: 50, label: 'the rug changed colour' },
      { x: 452, y: 492, r: 33, label: 'a rock appeared by the pond' },
      { x: 318, y: 478, r: 52, label: 'the sun-glints left the water' },
    ],
  },
  {
    id: 'coral-reef', name: 'Coral Reef', sub: 'A turtle, a chest and a jellyfish glow',
    paint: paintReef,
    diffs: [
      { x: 196, y: 168, r: 40, label: 'the lead fish turned gold' },
      { x: 414, y: 144, r: 40, label: 'a gold spot grew on the turtle' },
      { x: 358, y: 478, r: 50, label: 'the treasure chest opened' },
      { x: 120, y: 316, r: 52, label: 'the jellyfish drifted away' },
      { x: 228, y: 512, r: 33, label: 'the starfish turned teal' },
      { x: 302, y: 250, r: 60, label: 'the bubbles thinned out' },
      { x: 452, y: 462, r: 52, label: 'the fan coral turned violet' },
      { x: 112, y: 330, r: 50, label: 'the kelp grew taller' },
      { x: 492, y: 518, r: 36, label: 'the clam revealed a pearl' },
      { x: 404, y: 482, r: 47, label: 'the anchor vanished' },
    ],
  },
];

for (const scene of SCENES) scene.seed = hashString(scene.id);
