// Canvas painters for the five plates. Each plate is painted twice from the
// same code with the same seeded decoration; `flip` swaps exactly the seven
// listed details, so the twins differ only where the game says they do.

import { PANEL_W, PANEL_H } from './scenes.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function circ(c, x, y, r, fill) {
  c.fillStyle = fill;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}

function poly(c, pts, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}

function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function text(c, s, x, y, size, col, align = 'center', weight = 700, font = 'Georgia, serif') {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

function pine(c, x, y, s, col, snow) {
  c.fillStyle = '#4a3220';
  c.fillRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s);
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, top = y - (86 - i * 24) * s;
    poly(c, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], col);
    if (snow) poly(c, [[x - w / 4, top + 18 * s], [x + w / 4, top + 18 * s], [x, top]], 'rgba(240,248,255,.85)');
  }
}

function catSilhouette(c, x, y, s, col) {
  ell(c, x, y, 16 * s, 11 * s, col);
  circ(c, x + 14 * s, y - 10 * s, 9 * s, col);
  poly(c, [[x + 7 * s, y - 16 * s], [x + 10 * s, y - 25 * s], [x + 14 * s, y - 17 * s]], col);
  poly(c, [[x + 15 * s, y - 17 * s], [x + 20 * s, y - 25 * s], [x + 22 * s, y - 15 * s]], col);
  c.strokeStyle = col; c.lineWidth = 4 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 14 * s, y + 2 * s);
  c.quadraticCurveTo(x - 26 * s, y - 8 * s, x - 20 * s, y - 20 * s); c.stroke();
  circ(c, x + 11 * s, y - 11 * s, 1.6 * s, '#ffe9a8');
  circ(c, x + 18 * s, y - 11 * s, 1.6 * s, '#ffe9a8');
}

function paintTrain(c, flip, seed) {
  const r = rng(seed);
  grad(c, 0, 0, PANEL_W, PANEL_H, [[0, '#101d42'], [0.55, '#27406e'], [1, '#3d5a86']]);
  for (let i = 0; i < 90; i++) circ(c, r() * PANEL_W, r() * 210, r() * 1.6 + 0.4, `rgba(255,255,255,${0.35 + r() * 0.6})`);
  // moon — difference 1
  glow(c, 518, 62, 62, 'rgba(255,236,170,.35)');
  circ(c, 518, 62, 27, '#f7e7b4');
  if (flip) circ(c, 532, 54, 24, '#16264e');
  else { circ(c, 508, 54, 5, '#e8d193'); circ(c, 526, 72, 4, '#e8d193'); }
  // mountains
  poly(c, [[0, 250], [90, 130], [170, 250]], '#2c4470');
  poly(c, [[120, 250], [250, 105], [380, 250]], '#243a63');
  poly(c, [[330, 250], [470, 140], [590, 250]], '#2c4470');
  poly(c, [[250, 105], [226, 140], [244, 134], [256, 146], [272, 136]], '#eef6ff');
  poly(c, [[90, 130], [72, 156], [88, 150], [100, 160]], '#eef6ff');
  // birds on a wire — difference 7
  line(c, 380, 128, 560, 104, 'rgba(10,16,34,.8)', 2);
  const birds = flip ? [420, 486] : [420, 448, 486];
  for (const bx of birds) {
    const by = 128 - (bx - 380) * 0.133;
    ell(c, bx, by - 6, 8, 6, '#0d1730');
    circ(c, bx + 7, by - 11, 4.5, '#0d1730');
    poly(c, [[bx + 11, by - 11], [bx + 17, by - 9], [bx + 11, by - 8]], '#ffb35c');
    line(c, bx - 7, by - 7, bx - 15, by - 3, '#0d1730', 3);
  }
  // snow ground
  grad(c, 0, 330, PANEL_W, 140, [[0, '#dfeaf6'], [1, '#b9cfe6']]);
  ell(c, 120, 356, 190, 26, '#eef5fc');
  ell(c, 470, 470, 260, 44, '#c9dcef');
  for (let i = 0; i < 26; i++) pine(c, 8 + r() * 574, 268 + r() * 66, 0.5 + r() * 0.55, '#173d33', true);
  // station building
  c.fillStyle = '#5b3a2e'; c.fillRect(34, 168, 150, 176);
  c.fillStyle = '#6d4636'; c.fillRect(34, 168, 150, 14);
  poly(c, [[22, 172], [109, 116], [196, 172]], '#3c2a3a');
  poly(c, [[22, 172], [109, 116], [196, 172], [184, 172], [109, 128], [34, 172]], '#eef6ff');
  for (const wx of [52, 132]) {
    glow(c, wx + 13, 268, 34, 'rgba(255,190,90,.4)');
    c.fillStyle = '#ffd98a'; rr(c, wx, 246, 27, 44, 4); c.fill();
    line(c, wx + 13, 246, wx + 13, 290, '#5b3a2e', 3);
    line(c, wx, 268, wx + 27, 268, '#5b3a2e', 3);
  }
  c.fillStyle = '#33222e'; rr(c, 92, 272, 34, 72, 5); c.fill();
  circ(c, 119, 310, 3, '#ffd166');
  // station clock — difference 2
  circ(c, 104, 148, 21, '#f6ecd2');
  c.strokeStyle = '#33222e'; c.lineWidth = 4;
  c.beginPath(); c.arc(104, 148, 21, 0, TAU); c.stroke();
  const hourA = (flip ? 9 : 8) / 12 * TAU - Math.PI / 2;
  line(c, 104, 148, 104 + Math.cos(hourA) * 11, 148 + Math.sin(hourA) * 11, '#33222e', 3.5);
  line(c, 104, 148, 104, 148 - 16, '#33222e', 2.5);
  // sign — difference 5
  c.fillStyle = '#20304f'; rr(c, 126, 88, 140, 32, 6); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 2; rr(c, 126, 88, 140, 32, 6); c.stroke();
  text(c, flip ? 'ALPINE' : 'ALPINE ★', 196, 105, 19, '#ffe9a8', 'center', 700, 'Georgia, serif');
  // platform lamps — difference 4 (middle)
  for (const [lx, mid] of [[222, false], [292, true], [548, false]]) {
    line(c, lx, 344, lx, 232, '#1c2942', 5);
    if (!(mid && flip)) glow(c, lx, 222, 46, 'rgba(255,205,110,.5)');
    circ(c, lx, 222, 10, mid && flip ? '#5a6a86' : '#ffe2a0');
    poly(c, [[lx - 14, 216], [lx + 14, 216], [lx, 202]], '#1c2942');
  }
  // train
  const ty = 268;
  c.fillStyle = '#7a2436'; rr(c, 238, ty, 330, 86, 14); c.fill();
  c.fillStyle = '#93293f'; rr(c, 238, ty, 330, 26, 12); c.fill();
  c.fillStyle = '#f2c14e'; c.fillRect(238, ty + 58, 330, 7);
  text(c, 'NIGHT MAIL · 7', 404, ty + 72, 13, '#ffe9a8', 'center', 700, 'Georgia, serif');
  for (let i = 0; i < 5; i++) {
    const wx = 258 + i * 62;
    glow(c, wx + 20, ty + 34, 30, 'rgba(255,205,110,.35)');
    c.fillStyle = '#ffe3a1'; rr(c, wx, ty + 16, 42, 36, 7); c.fill();
    c.strokeStyle = '#4c1622'; c.lineWidth = 3; rr(c, wx, ty + 16, 42, 36, 7); c.stroke();
    if (i === 2 && flip) catSilhouette(c, wx + 18, ty + 40, 0.85, '#2b2030'); // difference 3
    else if (i % 2 === 0) { circ(c, wx + 21, ty + 32, 8, '#8a5a3b'); ell(c, wx + 21, ty + 48, 11, 8, '#33526e'); }
    else { c.fillStyle = '#c96f4a'; c.fillRect(wx + 4, ty + 16, 9, 36); c.fillRect(wx + 29, ty + 16, 9, 36); }
  }
  for (const wx of [282, 356, 470, 530]) {
    circ(c, wx, ty + 92, 15, '#1c2942'); circ(c, wx, ty + 92, 6, '#8fa3bf');
  }
  line(c, 220, ty + 106, 590, ty + 106, '#5a6a86', 4);
  for (let x = 228; x < 590; x += 26) line(c, x, ty + 100, x - 6, ty + 114, '#7c5a3a', 5);
  // steam
  for (let i = 0; i < 7; i++) {
    const sx = 252 - i * 4, sy = ty - 16 - i * 15;
    ell(c, sx, sy, 13 + i * 4, 9 + i * 3, `rgba(240,246,255,${0.75 - i * 0.09})`);
  }
  // snowman — difference 6
  circ(c, 66, 428, 26, '#f4f9ff'); circ(c, 66, 388, 18, '#f4f9ff'); circ(c, 66, 360, 13, '#f4f9ff');
  circ(c, 61, 357, 2.2, '#223'); circ(c, 71, 357, 2.2, '#223');
  poly(c, [[66, 361], [82, 364], [66, 366]], '#f08c2e');
  c.fillStyle = flip ? '#2e9e8f' : '#d6455a';
  rr(c, 50, 372, 32, 9, 4); c.fill();
  rr(c, 72, 378, 9, 24, 4); c.fill();
  line(c, 48, 392, 26, 372, '#6b4a2a', 4);
  line(c, 84, 392, 106, 374, '#6b4a2a', 4);
  // falling snow
  const r2 = rng(seed + 9);
  for (let i = 0; i < 70; i++) circ(c, r2() * PANEL_W, r2() * PANEL_H, 1 + r2() * 2, 'rgba(255,255,255,.75)');
  // luggage + crates
  c.fillStyle = '#8a5a3b'; rr(c, 196, 404, 44, 32, 4); c.fill();
  c.fillStyle = '#a06a42'; rr(c, 204, 378, 34, 28, 4); c.fill();
  line(c, 196, 420, 240, 420, '#5f3d24', 3);
}

function paintReef(c, flip, seed) {
  const r = rng(seed);
  grad(c, 0, 0, PANEL_W, PANEL_H, [[0, '#37b6c9'], [0.5, '#14708f'], [1, '#0b4468']]);
  for (let i = 0; i < 5; i++) {
    poly(c, [[60 + i * 120, 0], [110 + i * 120, 0], [60 + i * 120, 330], [0 + i * 120, 330]], 'rgba(190,245,255,.10)');
  }
  ell(c, 295, -30, 330, 60, 'rgba(220,250,255,.55)');
  for (let i = 0; i < 60; i++) {
    const bx = r() * PANEL_W, by = r() * PANEL_H;
    c.strokeStyle = `rgba(220,250,255,${0.25 + r() * 0.4})`; c.lineWidth = 1.4;
    c.beginPath(); c.arc(bx, by, 2 + r() * 5, 0, TAU); c.stroke();
  }
  // distant reef silhouettes
  poly(c, [[0, 470], [0, 360], [70, 320], [130, 380], [170, 470]], 'rgba(8,60,86,.75)');
  poly(c, [[590, 470], [590, 340], [520, 306], [462, 384], [430, 470]], 'rgba(8,60,86,.75)');
  // sand
  ell(c, 295, 505, 380, 92, '#e8d29a');
  ell(c, 140, 478, 190, 40, '#f2e0ae');
  for (let i = 0; i < 40; i++) circ(c, r() * PANEL_W, 428 + r() * 40, 1.5 + r() * 2.5, 'rgba(190,160,100,.6)');
  // jellyfish — difference 3
  const jelly = (x, y, s, col) => {
    ell(c, x, y, 30 * s, 24 * s, col);
    ell(c, x - 10 * s, y - 8 * s, 10 * s, 7 * s, 'rgba(255,255,255,.55)');
    c.strokeStyle = col; c.lineWidth = 4 * s; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(x + i * 11 * s, y + 16 * s);
      c.quadraticCurveTo(x + i * 11 * s + 8 * s, y + 44 * s, x + i * 11 * s - 4 * s, y + 70 * s);
      c.stroke();
    }
    circ(c, x - 9 * s, y + 2 * s, 2.6 * s, '#17324a');
    circ(c, x + 9 * s, y + 2 * s, 2.6 * s, '#17324a');
  };
  jelly(108, 118, 1, flip ? 'rgba(255,122,182,.88)' : 'rgba(140,220,255,.88)');
  jelly(500, 92, 0.62, 'rgba(201,167,255,.85)');
  jelly(392, 66, 0.45, 'rgba(255,209,102,.8)');
  // turtle — difference 1
  const tx = 300, ty = 150;
  ell(c, tx - 62, ty + 22, 26, 11, '#3f9e7a', 0.6);
  ell(c, tx + 58, ty + 26, 26, 11, '#3f9e7a', -0.6);
  ell(c, tx, ty, 74, 46, '#2e7d63');
  ell(c, tx, ty - 4, 62, 37, '#46a37e');
  for (const [px, py, pr] of [[-34, -12, 15], [0, -20, 17], [34, -12, 15], [-18, 10, 14], [18, 10, 14]]) {
    c.strokeStyle = 'rgba(20,70,52,.65)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(tx + px, ty + py, pr, 0, TAU); c.stroke();
  }
  if (flip) { circ(c, tx, ty - 20, 10, '#ffd166'); text(c, '★', tx, ty - 19, 13, '#a86a12'); }
  circ(c, tx + 84, ty - 8, 17, '#46a37e');
  circ(c, tx + 90, ty - 13, 3, '#10222e');
  c.strokeStyle = '#10222e'; c.lineWidth = 2;
  c.beginPath(); c.arc(tx + 90, ty - 2, 6, 0.2, 1.6); c.stroke();
  // letter in the turtle's flipper
  c.save(); c.translate(tx + 66, ty + 44); c.rotate(-0.25);
  c.fillStyle = '#fdf6e0'; rr(c, -20, -13, 40, 26, 3); c.fill();
  poly(c, [[-20, -13], [20, -13], [0, 3]], '#f0dfae');
  circ(c, 13, 7, 5, '#e2543e');
  c.restore();
  // fish school — difference 5 (lead fish)
  const fish = (x, y, s, col, stripe) => {
    ell(c, x, y, 24 * s, 11 * s, col);
    poly(c, [[x - 20 * s, y], [x - 36 * s, y - 11 * s], [x - 36 * s, y + 11 * s]], col);
    if (stripe) { c.fillStyle = '#fff3d6'; c.fillRect(x - 4 * s, y - 10 * s, 7 * s, 20 * s); }
    circ(c, x + 13 * s, y - 2 * s, 2.6 * s, '#10222e');
    ell(c, x + 2 * s, y + 5 * s, 8 * s, 4 * s, 'rgba(255,255,255,.45)', 0.5);
  };
  fish(430, 226, 1.15, '#ff9f43', !flip);
  fish(372, 262, 0.8, '#ffd166', true);
  fish(486, 268, 0.75, '#ff7ab6', true);
  fish(150, 250, 0.85, '#6ef3d6', true);
  fish(96, 292, 0.65, '#ffd166', false);
  fish(212, 206, 0.6, '#ff9f43', false);
  // corals
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineWidth = 9 * s; c.lineCap = 'round';
    for (const [dx, dy] of [[0, -56], [-24, -40], [24, -44], [-12, -66], [14, -70]]) {
      c.beginPath(); c.moveTo(x, y);
      c.quadraticCurveTo(x + dx * s * 0.4, y + dy * s * 0.6, x + dx * s, y + dy * s); c.stroke();
      circ(c, x + dx * s, y + dy * s, 6 * s, col);
    }
  };
  coral(250, 448, 1, '#ff7a6b');
  coral(356, 456, 0.8, '#ff9f43');
  coral(120, 452, 0.7, '#c96fb8');
  for (let i = 0; i < 9; i++) {
    const ax = 210 + i * 22, ay = 446 + (i % 3) * 8;
    c.strokeStyle = '#ff8fab'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + 6, ay - 18, ax + 2, ay - 30); c.stroke();
    circ(c, ax + 2, ay - 32, 4, '#ffd1e0');
  }
  // clam + pearl — difference 6
  ell(c, 74, 348, 44, 20, '#8a6fc9');
  if (flip) {
    ell(c, 74, 322, 44, 20, '#a78bdb', -0.35);
    glow(c, 74, 334, 30, 'rgba(255,240,210,.75)');
    circ(c, 74, 334, 11, '#fdf3da');
    circ(c, 70, 330, 3.5, '#ffffff');
  } else {
    ell(c, 74, 334, 44, 20, '#a78bdb');
    c.strokeStyle = 'rgba(70,45,120,.6)'; c.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(74 + i * 15, 340, 9, Math.PI, TAU); c.stroke(); }
  }
  // starfish — difference 4
  const star = (x, y, s, col) => {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rad = (i % 2 === 0 ? 22 : 9) * s;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
    circ(c, x, y, 3 * s, 'rgba(255,255,255,.7)');
  };
  star(168, 424, 1, '#ff9f43');
  if (flip) star(216, 442, 0.8, '#ff7ab6');
  // treasure chest — difference 2
  const cx = 486, cy = 402;
  c.fillStyle = '#7a4a26'; rr(c, cx - 46, cy, 92, 48, 6); c.fill();
  line(c, cx - 46, cy + 16, cx + 46, cy + 16, '#5c3719', 3);
  line(c, cx - 46, cy + 32, cx + 46, cy + 32, '#5c3719', 3);
  if (flip) {
    glow(c, cx, cy - 6, 52, 'rgba(255,209,102,.65)');
    for (let i = 0; i < 14; i++) circ(c, cx - 36 + r() * 72, cy - 8 + r() * 12, 6, '#ffd166');
    c.save(); c.translate(cx - 46, cy); c.rotate(-0.9);
    c.fillStyle = '#8a5a30'; rr(c, 0, -26, 92, 26, 12); c.fill();
    c.restore();
    text(c, '✦', cx + 26, cy - 34, 20, '#ffe9a8');
    text(c, '✦', cx - 30, cy - 24, 14, '#ffe9a8');
  } else {
    c.fillStyle = '#8a5a30'; rr(c, cx - 46, cy - 26, 92, 28, 13); c.fill();
  }
  c.fillStyle = '#f2c14e'; rr(c, cx - 9, cy - 8, 18, 24, 4); c.fill();
  circ(c, cx, cy + 3, 4, '#7a4a26');
  // kelp + flower — difference 7
  for (const kx of [528, 548, 566]) {
    c.strokeStyle = '#1e8a5f'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(kx, 470);
    c.bezierCurveTo(kx - 16, 410, kx + 16, 372, kx - 6, 322); c.stroke();
    ell(c, kx - 12, 392, 13, 6, '#27a873', 0.7);
    ell(c, kx + 12, 356, 13, 6, '#27a873', -0.7);
  }
  if (flip) {
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ell(c, 540 + Math.cos(a) * 13, 320 + Math.sin(a) * 13, 10, 6, '#ff7ab6', a);
    }
    circ(c, 540, 320, 7, '#ffd166');
  }
  // post-office sign on a rock
  c.fillStyle = '#5c6b7a'; ell(c, 300, 452, 62, 26, '#5c6b7a');
  c.fillStyle = '#fdf6e0'; rr(c, 252, 404, 96, 34, 6); c.fill();
  text(c, '✉ POST', 300, 422, 17, '#0b4468', 'center', 800, 'Verdana, sans-serif');
}

function paintAlley(c, flip, seed) {
  const r = rng(seed);
  grad(c, 0, 0, PANEL_W, PANEL_H, [[0, '#141a38'], [0.6, '#232a52'], [1, '#2e2a4a']]);
  for (let i = 0; i < 40; i++) circ(c, r() * PANEL_W, r() * 120, 1.2, 'rgba(255,255,255,.6)');
  circ(c, 548, 44, 17, '#f2e3b8');
  circ(c, 556, 38, 14, '#171e40');
  // buildings
  const building = (x, w, col, lit) => {
    c.fillStyle = col; c.fillRect(x, 60, w, 330);
    for (let wy = 84; wy < 360; wy += 44) {
      for (let wx = x + 12; wx < x + w - 18; wx += 34) {
        const on = r() < lit;
        c.fillStyle = on ? '#ffd98a' : 'rgba(120,140,190,.35)';
        rr(c, wx, wy, 20, 28, 3); c.fill();
      }
    }
  };
  building(0, 150, '#2a2f55', 0.55);
  building(430, 160, '#33294f', 0.5);
  building(150, 120, '#252b4d', 0.4);
  building(330, 100, '#2e2a52', 0.45);
  // window cat — difference 7 (top right window)
  c.fillStyle = '#ffd98a'; rr(c, 524, 118, 34, 44, 4); c.fill();
  c.strokeStyle = '#1a1f3d'; c.lineWidth = 3; rr(c, 524, 118, 34, 44, 4); c.stroke();
  if (flip) catSilhouette(c, 538, 150, 0.72, '#2b2030');
  else { c.fillStyle = '#c96f4a'; c.fillRect(524, 118, 9, 44); c.fillRect(549, 118, 9, 44); }
  // tall neon sign — difference 1
  glow(c, 86, 150, 90, flip ? 'rgba(110,243,214,.35)' : 'rgba(255,122,182,.4)');
  c.fillStyle = '#191233'; rr(c, 58, 56, 56, 176, 10); c.fill();
  c.strokeStyle = flip ? '#6ef3d6' : '#ff7ab6'; c.lineWidth = 3; rr(c, 58, 56, 56, 176, 10); c.stroke();
  const glyphs = flip ? ['麺', '湯', '月'] : ['麺', '湯', '星'];
  glyphs.forEach((g, i) => text(c, g, 86, 96 + i * 56, 34, flip ? '#a9fff0' : '#ffc2dc', 'center', 700, 'Georgia, serif'));
  // second sign
  glow(c, 402, 130, 70, 'rgba(255,179,92,.35)');
  c.fillStyle = '#241233'; rr(c, 376, 70, 52, 128, 9); c.fill();
  c.strokeStyle = '#ffb35c'; c.lineWidth = 3; rr(c, 376, 70, 52, 128, 9); c.stroke();
  ['酒', '場'].forEach((g, i) => text(c, g, 402, 106 + i * 54, 30, '#ffe0b3', 'center', 700, 'Georgia, serif'));
  // lantern string — difference 2 (third lantern dark)
  c.strokeStyle = 'rgba(10,12,30,.85)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(110, 58); c.quadraticCurveTo(300, 118, 500, 52); c.stroke();
  const lanternCols = ['#ff7a6b', '#ffd166', '#ff7ab6', '#6ef3d6', '#ffb35c', '#ff7a6b', '#ffd166'];
  lanternCols.forEach((col, i) => {
    const t = i / (lanternCols.length - 1);
    const lx = 130 + t * 350;
    const ly = 66 + Math.sin(t * Math.PI) * 34;
    const dark = flip && i === 3;
    if (!dark) glow(c, lx, ly + 16, 34, 'rgba(255,205,110,.45)');
    ell(c, lx, ly + 16, 15, 18, dark ? '#4a4460' : col);
    c.strokeStyle = 'rgba(90,40,40,.55)'; c.lineWidth = 1.6;
    for (const dx of [-8, 0, 8]) { c.beginPath(); c.ellipse(lx, ly + 16, Math.abs(dx) + 3, 18, 0, 0, TAU); c.stroke(); }
    line(c, lx, ly + 34, lx, ly + 44, '#ffd166', 2);
  });
  // street
  grad(c, 0, 390, PANEL_W, 80, [[0, '#3a3358'], [1, '#241f42']]);
  for (let i = 0; i < 12; i++) ell(c, 30 + r() * 530, 404 + r() * 52, 26 + r() * 30, 5, 'rgba(150,170,255,.16)');
  ell(c, 300, 448, 120, 12, 'rgba(255,122,182,.18)');
  ell(c, 120, 428, 80, 9, 'rgba(110,243,214,.16)');
  // ramen stall
  c.fillStyle = '#4a2e3a'; c.fillRect(140, 268, 190, 132);
  c.fillStyle = '#5d3a48'; c.fillRect(140, 268, 190, 12);
  poly(c, [[128, 272], [342, 272], [318, 232], [152, 232]], '#8a3b4d');
  for (let i = 0; i < 6; i++) poly(c, [[140 + i * 34, 272], [157 + i * 34, 272], [150 + i * 34, 238]], i % 2 ? '#a34a5e' : '#7c3244');
  glow(c, 235, 322, 90, 'rgba(255,190,90,.4)');
  c.fillStyle = '#ffd98a'; c.fillRect(152, 296, 166, 62);
  // noren curtain — difference 5
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#274b73';
    c.fillRect(156 + i * 41, 282, 38, 52);
    text(c, flip ? '湯' : '麺', 175 + i * 41, 308, 22, '#eaf3ff', 'center', 700, 'Georgia, serif');
  }
  // counter, bowls, stools, chef
  c.fillStyle = '#6b4630'; c.fillRect(140, 358, 190, 14);
  circ(c, 235, 330, 17, '#e8b08a');
  c.fillStyle = '#f4f0e6'; rr(c, 216, 306, 38, 12, 5); c.fill();
  circ(c, 229, 329, 2.2, '#2b2030'); circ(c, 241, 329, 2.2, '#2b2030');
  c.strokeStyle = '#2b2030'; c.lineWidth = 2;
  c.beginPath(); c.arc(235, 334, 6, 0.3, Math.PI - 0.3); c.stroke();
  for (const bx of [176, 286]) {
    ell(c, bx, 352, 19, 8, '#e2543e');
    ell(c, bx, 349, 15, 5, '#f7d774');
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4;
    for (const dx of [-7, 3]) {
      c.beginPath(); c.moveTo(bx + dx, 342);
      c.quadraticCurveTo(bx + dx + 6, 330, bx + dx - 2, 318); c.stroke();
    }
  }
  for (const sx of [172, 235, 298]) {
    ell(c, sx, 392, 17, 6, '#8a3b4d');
    line(c, sx, 396, sx, 420, '#3a2a3a', 5);
  }
  // giant noodle-bowl sign — difference 6
  glow(c, 356, 322, 56, 'rgba(255,150,90,.4)');
  ell(c, 356, 334, 40, 17, '#e2543e');
  ell(c, 356, 328, 34, 11, '#f7d774');
  if (flip) circ(c, 388, 322, 12, '#2e2a52');
  c.strokeStyle = '#f7d774'; c.lineWidth = 4; c.lineCap = 'round';
  for (const dx of [-14, 0, 14]) {
    c.beginPath(); c.moveTo(356 + dx, 326);
    c.quadraticCurveTo(356 + dx + 8, 306, 356 + dx - 3, 292); c.stroke();
  }
  line(c, 372, 300, 398, 272, '#d8b98a', 4);
  line(c, 384, 306, 408, 280, '#d8b98a', 4);
  text(c, 'RAMEN', 356, 362, 14, '#ffe9a8', 'center', 800, 'Verdana, sans-serif');
  // vending machine — difference 4
  glow(c, 512, 322, 62, 'rgba(140,220,255,.35)');
  c.fillStyle = '#b83a4d'; rr(c, 478, 244, 68, 156, 8); c.fill();
  c.fillStyle = '#dff4ff'; rr(c, 488, 258, 40, 92, 5); c.fill();
  const drinkCols = ['#ff7a6b', '#ffd166', '#6ef3d6', '#ff7ab6', '#8ecbff', '#ffb35c'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const hero = row === 1 && col === 1;
      c.fillStyle = hero ? (flip ? '#3ecf6e' : '#ff8c2e') : drinkCols[(row * 3 + col) % drinkCols.length];
      rr(c, 493 + col * 12, 264 + row * 30, 9, 22, 3); c.fill();
    }
  }
  c.fillStyle = '#7c2436'; rr(c, 488, 360, 40, 26, 4); c.fill();
  circ(c, 536, 272, 5, '#ffd166');
  // scooter
  ell(c, 84, 424, 46, 20, '#2e9e8f');
  ell(c, 66, 404, 30, 16, '#35b5a3', -0.25);
  c.fillStyle = '#274b73'; rr(c, 52, 386, 52, 13, 6); c.fill();
  line(c, 118, 420, 132, 376, '#c8d4e6', 6);
  line(c, 132, 376, 112, 366, '#c8d4e6', 5);
  circ(c, 110, 362, 7, '#dff4ff');
  glow(c, 140, 388, 26, 'rgba(255,230,160,.6)');
  circ(c, 138, 388, 8, '#ffe9a8');
  circ(c, 52, 444, 16, '#1a1f3d'); circ(c, 52, 444, 6, '#8fa3bf');
  circ(c, 126, 444, 16, '#1a1f3d'); circ(c, 126, 444, 6, '#8fa3bf');
  // alley cat — difference 3
  catSilhouette(c, 452, 414, 1.25, flip ? '#e08a3c' : '#3a3550');
  if (flip) for (const dx of [-8, 2, 12]) line(c, 452 + dx, 400, 452 + dx - 3, 412, '#b85f22', 3);
  ell(c, 452, 432, 34, 6, 'rgba(0,0,0,.35)');
  // crates + bottles
  c.fillStyle = '#6b4630'; rr(c, 356, 404, 40, 36, 4); c.fill();
  line(c, 356, 422, 396, 422, '#4a2e1e', 3);
  for (let i = 0; i < 3; i++) { c.fillStyle = '#2e7d63'; rr(c, 362 + i * 12, 384, 8, 22, 3); c.fill(); }
}

function paintOasis(c, flip, seed) {
  const r = rng(seed);
  grad(c, 0, 0, PANEL_W, PANEL_H, [[0, '#f7c873'], [0.45, '#f2a65e'], [1, '#e07f4a']]);
  // sun — difference 1
  glow(c, 88, 74, 90, 'rgba(255,240,190,.65)');
  if (!flip) {
    c.strokeStyle = 'rgba(255,224,150,.9)'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      line(c, 88 + Math.cos(a) * 44, 74 + Math.sin(a) * 44, 88 + Math.cos(a) * 62, 74 + Math.sin(a) * 62, 'rgba(255,224,150,.9)', 5);
    }
  }
  circ(c, 88, 74, 36, '#ffe9a8');
  circ(c, 88, 74, 30, '#fff3c4');
  // birds — difference 6
  const birds = flip ? [[222, 96], [262, 110], [306, 88]] : [[222, 96], [306, 88]];
  for (const [bx, by] of birds) {
    c.strokeStyle = '#6b3a2a'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx - 13, by); c.quadraticCurveTo(bx - 4, by - 9, bx, by); c.stroke();
    c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 5, by - 9, bx + 14, by); c.stroke();
  }
  // dunes
  ell(c, 90, 300, 300, 90, '#eaa763');
  ell(c, 520, 286, 280, 96, '#e29a58');
  ell(c, 295, 470, 420, 130, '#f0b978');
  ell(c, 90, 452, 220, 62, '#f7c98a');
  c.strokeStyle = 'rgba(190,120,60,.5)'; c.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.moveTo(20 + i * 30, 400 + i * 9);
    c.quadraticCurveTo(150 + i * 30, 386 + i * 9, 300 + i * 26, 402 + i * 9); c.stroke();
  }
  // oasis pool
  ell(c, 470, 438, 104, 26, '#3fa8b8');
  ell(c, 470, 432, 88, 19, '#5cc4cf');
  ell(c, 438, 430, 30, 6, 'rgba(255,255,255,.55)');
  ell(c, 512, 440, 22, 5, 'rgba(255,255,255,.45)');
  // palms — difference 3 (coconuts on the tall palm)
  const palm = (x, y, s, lean, nuts) => {
    c.strokeStyle = '#8a5a30'; c.lineWidth = 11 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 0.4, y - 80 * s, x + lean, y - 150 * s); c.stroke();
    const txp = x + lean, typ = y - 150 * s;
    c.strokeStyle = '#2e8a5f'; c.lineWidth = 7 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      c.beginPath(); c.moveTo(txp, typ);
      c.quadraticCurveTo(txp + Math.cos(a) * 52 * s, typ - Math.sin(a) * 44 * s,
        txp + Math.cos(a) * 84 * s, typ - Math.sin(a) * 30 * s + 26 * s);
      c.stroke();
    }
    for (let i = 0; i < nuts; i++) circ(c, txp - 12 + i * 13, typ + 12, 8 * s, '#6b4a2a');
    return [txp, typ];
  };
  palm(500, 330, 1.05, -26, flip ? 2 : 3);
  palm(408, 352, 0.8, 30, 3);
  palm(52, 360, 0.72, 22, 2);
  // tent — difference 4 (flag)
  poly(c, [[78, 330], [150, 222], [222, 330]], '#a34a5e');
  poly(c, [[150, 222], [222, 330], [186, 330]], '#8a3b4d');
  poly(c, [[126, 330], [150, 272], [174, 330]], '#3a2030');
  c.strokeStyle = '#f2d8a8'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(96, 300); c.lineTo(204, 300); c.stroke();
  for (let i = 0; i < 5; i++) poly(c, [[104 + i * 22, 300], [114 + i * 22, 300], [109 + i * 22, 314]], '#ffd166');
  line(c, 150, 222, 150, 196, '#6b4a2a', 4);
  poly(c, [[150, 196], [182, 205], [150, 216]], flip ? '#2e9e8f' : '#ffd166');
  // second tent
  poly(c, [[238, 348], [292, 268], [346, 348]], '#c96f4a');
  poly(c, [[274, 348], [292, 302], [310, 348]], '#3a2030');
  // camels — difference 2 (middle blanket)
  const camel = (x, y, s, blanket, flipDir) => {
    const d = flipDir ? -1 : 1;
    c.strokeStyle = '#b07a45'; c.lineWidth = 9 * s; c.lineCap = 'round';
    for (const dx of [-30, -14, 22, 36]) line(c, x + dx * s, y + 8 * s, x + dx * s, y + 52 * s, '#b07a45', 9 * s);
    ell(c, x, y, 52 * s, 27 * s, '#c98d54');
    ell(c, x - 16 * s, y - 26 * s, 20 * s, 17 * s, '#c98d54');
    ell(c, x + 16 * s, y - 26 * s, 20 * s, 17 * s, '#c98d54');
    c.strokeStyle = '#c98d54'; c.lineWidth = 15 * s;
    c.beginPath(); c.moveTo(x + d * 44 * s, y - 12 * s);
    c.quadraticCurveTo(x + d * 66 * s, y - 34 * s, x + d * 62 * s, y - 58 * s); c.stroke();
    ell(c, x + d * 68 * s, y - 62 * s, 15 * s, 9 * s, '#c98d54', d * 0.25);
    circ(c, x + d * 62 * s, y - 66 * s, 2.6 * s, '#2b1c10');
    poly(c, [[x + d * 54 * s, y - 70 * s], [x + d * 58 * s, y - 80 * s], [x + d * 62 * s, y - 69 * s]], '#b07a45');
    c.strokeStyle = '#a06a38'; c.lineWidth = 5 * s;
    c.beginPath(); c.moveTo(x - d * 50 * s, y - 8 * s);
    c.quadraticCurveTo(x - d * 62 * s, y + 16 * s, x - d * 56 * s, y + 34 * s); c.stroke();
    // blanket + saddle bags
    c.fillStyle = blanket; rr(c, x - 30 * s, y - 34 * s, 60 * s, 34 * s, 6 * s); c.fill();
    c.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 4; i++) text(c, '◆', x - 20 * s + i * 14 * s, y - 17 * s, 11 * s, 'rgba(255,255,255,.8)');
    c.fillStyle = '#8a5a30'; rr(c, x - 44 * s, y - 6 * s, 20 * s, 26 * s, 4 * s); c.fill();
    rr(c, x + 26 * s, y - 6 * s, 20 * s, 26 * s, 4 * s); c.fill();
    ell(c, x, y + 56 * s, 58 * s, 7 * s, 'rgba(160,100,50,.45)');
  };
  camel(330, 320, 1, flip ? '#2e7d9e' : '#a34a5e', false);
  camel(168, 392, 0.78, '#2e8a5f', true);
  camel(500, 268, 0.55, '#7a4a9e', true);
  // well — difference 7 (bucket)
  c.fillStyle = '#9a7a5c'; rr(c, 62, 408, 68, 40, 6); c.fill();
  c.fillStyle = '#7c6248'; rr(c, 62, 408, 68, 12, 6); c.fill();
  ell(c, 96, 410, 28, 8, '#2e4a5a');
  line(c, 70, 408, 70, 352, '#6b4a2a', 6);
  line(c, 122, 408, 122, 352, '#6b4a2a', 6);
  line(c, 62, 352, 130, 352, '#6b4a2a', 6);
  poly(c, [[54, 354], [96, 326], [138, 354]], '#a34a5e');
  line(c, 96, 352, 96, 384, '#5c4630', 2.5);
  c.fillStyle = '#8a5a30';
  poly(c, [[84, 384], [108, 384], [103, 406], [89, 406]], '#8a5a30');
  if (flip) ell(c, 96, 386, 11, 4, '#5cc4cf');
  // jars — difference 5
  const jar = (x, y, s, stripe) => {
    ell(c, x, y, 20 * s, 26 * s, '#b85c38');
    c.fillStyle = '#a34a2e'; rr(c, x - 9 * s, y - 36 * s, 18 * s, 14 * s, 4 * s); c.fill();
    if (stripe) { c.fillStyle = '#ffd166'; c.fillRect(x - 19 * s, y - 4 * s, 38 * s, 7 * s); }
    c.strokeStyle = 'rgba(90,40,20,.6)'; c.lineWidth = 2.5;
    c.beginPath(); c.ellipse(x, y + 10 * s, 17 * s, 8 * s, 0, 0.2, Math.PI - 0.2); c.stroke();
  };
  jar(452, 416, 1, flip);
  jar(408, 428, 0.75, false);
  jar(252, 434, 0.85, true);
  // rug + dates + lantern
  poly(c, [[268, 452], [368, 438], [392, 462], [292, 470]], '#8a3b4d');
  poly(c, [[286, 452], [360, 442], [374, 458], [300, 464]], '#ffd166');
  ell(c, 330, 450, 22, 8, '#f2d8a8');
  for (let i = 0; i < 8; i++) ell(c, 316 + r() * 28, 446 + r() * 6, 5, 3.5, '#7a3a22', r());
  glow(c, 228, 404, 34, 'rgba(255,205,110,.55)');
  c.fillStyle = '#3a2a3a'; rr(c, 218, 388, 20, 30, 4); c.fill();
  c.fillStyle = '#ffe2a0'; rr(c, 222, 394, 12, 18, 3); c.fill();
  // grass tufts
  c.strokeStyle = '#2e8a5f'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const gx = 380 + r() * 190, gy = 420 + r() * 36;
    line(c, gx, gy, gx - 5, gy - 15, '#2e8a5f', 3);
    line(c, gx, gy, gx + 5, gy - 17, '#35a873', 3);
  }
}

function paintLibrary(c, flip, seed) {
  const r = rng(seed);
  grad(c, 0, 0, PANEL_W, PANEL_H, [[0, '#2e2140'], [1, '#1d162e']]);
  // floor
  grad(c, 0, 404, PANEL_W, 66, [[0, '#5c3d28'], [1, '#3e281a']]);
  for (let x = 0; x < PANEL_W; x += 58) line(c, x, 404, x - 22, 470, 'rgba(30,18,10,.55)', 3);
  ell(c, 295, 448, 190, 20, '#6d2f45');
  ell(c, 295, 448, 160, 15, '#8a3b55');
  ell(c, 295, 448, 120, 10, '#a34a63');
  // bookshelves both walls
  const bookCols = ['#a34a5e', '#2e7d9e', '#c98d3c', '#3f7d54', '#7a4a9e', '#b85c38', '#33526e', '#8a6d2f'];
  const shelf = (x, w, leanShelf) => {
    c.fillStyle = '#4a3220'; c.fillRect(x, 56, w, 348);
    for (let row = 0; row < 4; row++) {
      const sy = 74 + row * 84;
      let bx = x + 10;
      while (bx < x + w - 16) {
        const bw = 11 + r() * 9, bh = 46 + r() * 16;
        const leanBook = leanShelf && row === 1 && bx > x + 52 && bx < x + 78;
        c.save();
        if (leanBook) { c.translate(bx + bw / 2, sy + 62); c.rotate(flip ? -0.34 : 0.34); c.translate(-bw / 2, -62); }
        c.fillStyle = leanBook ? '#e2543e' : bookCols[Math.floor(r() * bookCols.length)];
        rr(c, leanBook ? 0 : bx, sy + 62 - bh, bw, bh, 2); c.fill();
        c.fillStyle = 'rgba(255,233,168,.8)';
        c.fillRect((leanBook ? 0 : bx) + 2, sy + 70 - bh, bw - 4, 3);
        c.restore();
        bx += bw + 2.5;
        if (r() < 0.08) bx += 14;
      }
      c.fillStyle = '#5f4128'; c.fillRect(x + 4, sy + 62, w - 8, 8);
    }
  };
  shelf(14, 168, true); // leaning book — difference 5
  shelf(408, 168, false);
  // candle on left shelf — difference 7
  glow(c, 74, 128, flip ? 0 : 42, 'rgba(255,205,110,.55)');
  c.fillStyle = '#f2e3c8'; rr(c, 68, 128, 12, 30, 3); c.fill();
  if (!flip) {
    ell(c, 74, 118, 5, 10, '#ffb35c');
    ell(c, 74, 121, 2.6, 5.5, '#ffe9a8');
  } else {
    c.strokeStyle = 'rgba(200,200,220,.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(74, 126); c.quadraticCurveTo(80, 112, 72, 100); c.stroke();
  }
  // arched window behind clock
  poly(c, [[238, 300], [238, 130], [295, 66], [352, 130], [352, 300]], '#1a2a52');
  for (let i = 0; i < 34; i++) circ(c, 244 + r() * 102, 84 + r() * 200, 1.3, 'rgba(255,255,255,.8)');
  circ(c, 330, 108, 13, '#f2e3b8');
  circ(c, 336, 103, 11, '#1a2a52');
  c.strokeStyle = '#4a3220'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(238, 300); c.lineTo(238, 130); c.lineTo(295, 66); c.lineTo(352, 130); c.lineTo(352, 300); c.stroke();
  line(c, 295, 70, 295, 300, '#4a3220', 5);
  line(c, 238, 196, 352, 196, '#4a3220', 5);
  // great clock — difference 1
  glow(c, 295, 96, 66, 'rgba(255,220,150,.35)');
  circ(c, 295, 96, 44, '#f6ecd2');
  c.strokeStyle = '#8a6d2f'; c.lineWidth = 7;
  c.beginPath(); c.arc(295, 96, 44, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU;
    circ(c, 295 + Math.cos(a) * 34, 96 + Math.sin(a) * 34, i % 3 === 0 ? 3.4 : 1.8, '#5c4630');
  }
  const hourA = (flip ? 11 : 7) / 12 * TAU - Math.PI / 2;
  line(c, 295, 96, 295 + Math.cos(hourA) * 22, 96 + Math.sin(hourA) * 22, '#33222e', 5);
  line(c, 295, 96, 295 + 24, 96 - 12, '#33222e', 3.5);
  circ(c, 295, 96, 4.5, '#8a6d2f');
  // gears beside clock
  const gear = (x, y, rad, col, teeth) => {
    c.fillStyle = col;
    for (let i = 0; i < teeth; i++) {
      const a = i / teeth * TAU;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillRect(rad - 4, -4, 10, 8); c.restore();
    }
    circ(c, x, y, rad, col);
    circ(c, x, y, rad * 0.42, '#241a38');
  };
  gear(226, 150, 17, '#c98d3c', 9);
  gear(364, 150, 13, '#a87c34', 8);
  gear(352, 196, 10, '#c98d3c', 8);
  // fireplace — difference 4
  c.fillStyle = '#6d4a3a'; rr(c, 238, 316, 114, 92, 8); c.fill();
  c.fillStyle = '#7f5844'; rr(c, 230, 306, 130, 16, 6); c.fill();
  poly(c, [[258, 408], [258, 356], [295, 334], [332, 356], [332, 408]], '#241118');
  glow(c, 295, 388, 58, flip ? 'rgba(110,243,170,.55)' : 'rgba(255,150,70,.6)');
  const flame = flip ? ['#2e9e6e', '#6ef3a8', '#d8ffe9'] : ['#e2543e', '#ff9f43', '#ffe9a8'];
  ell(c, 295, 390, 24, 30, flame[0]);
  ell(c, 282, 396, 15, 22, flame[1]);
  ell(c, 308, 396, 15, 22, flame[1]);
  ell(c, 295, 400, 10, 15, flame[2]);
  line(c, 268, 406, 320, 398, '#4a2c18', 8);
  line(c, 272, 398, 318, 408, '#5c3a20', 8);
  // mantel objects
  c.fillStyle = '#2e7d9e'; rr(c, 248, 282, 10, 24, 3); c.fill();
  c.fillStyle = '#a34a5e'; rr(c, 260, 276, 10, 30, 3); c.fill();
  ell(c, 338, 294, 10, 13, '#3f7d54');
  circ(c, 338, 278, 6, '#ff7ab6');
  // globe — difference 3
  line(c, 112, 404, 112, 366, '#8a6d2f', 7);
  ell(c, 112, 410, 34, 8, '#5c4630');
  circ(c, 112, 330, 40, '#3a7ca8');
  ell(c, 94, 314, 18, 13, flip ? '#c95c8a' : '#5aa86e', 0.5);
  ell(c, 128, 342, 15, 18, '#5aa86e', -0.4);
  ell(c, 104, 352, 11, 8, '#7ab87e', 0.3);
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2;
  c.beginPath(); c.ellipse(112, 330, 40, 13, 0, 0, TAU); c.stroke();
  c.strokeStyle = '#c98d3c'; c.lineWidth = 4;
  c.beginPath(); c.arc(112, 330, 45, Math.PI * 0.15, Math.PI * 1.25); c.stroke();
  // owl on a perch — difference 2
  line(c, 478, 240, 478, 404, '#5c4630', 7);
  line(c, 448, 240, 508, 240, '#5c4630', 7);
  ell(c, 478, 410, 30, 8, '#4a3220');
  ell(c, 478, 204, 27, 34, '#8a5f3a');
  ell(c, 478, 214, 18, 23, '#e8d2ae');
  circ(c, 478, 172, 21, '#9a6d42');
  poly(c, [[460, 158], [464, 142], [472, 156]], '#8a5f3a');
  poly(c, [[484, 156], [492, 142], [496, 158]], '#8a5f3a');
  circ(c, 470, 170, 8, '#fdf6e0'); circ(c, 486, 170, 8, '#fdf6e0');
  circ(c, 470, 171, 3.6, '#241a10'); circ(c, 486, 171, 3.6, '#241a10');
  poly(c, [[474, 178], [482, 178], [478, 185]], '#e08a3c');
  if (flip) {
    c.strokeStyle = '#33222e'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(470, 170, 11, 0, TAU); c.stroke();
    c.beginPath(); c.arc(486, 170, 11, 0, TAU); c.stroke();
    line(c, 481, 170, 475, 170, '#33222e', 2.6);
  }
  ell(c, 452, 206, 10, 24, '#7a5230', 0.35);
  ell(c, 504, 206, 10, 24, '#7a5230', -0.35);
  // armchair + cat — difference 6
  c.fillStyle = '#5e2f4d'; rr(c, 404, 360, 96, 58, 16); c.fill();
  c.fillStyle = '#6d3a5c'; rr(c, 414, 330, 76, 52, 16); c.fill();
  ell(c, 410, 392, 16, 26, '#5e2f4d');
  ell(c, 494, 392, 16, 26, '#5e2f4d');
  c.fillStyle = '#7c4668'; rr(c, 424, 386, 56, 22, 9); c.fill();
  if (flip) catSilhouette(c, 448, 392, 1.05, '#2b2030');
  else { c.fillStyle = '#c98d3c'; rr(c, 436, 378, 34, 24, 4); c.fill(); text(c, '✦', 453, 391, 15, '#5c3a10'); }
  line(c, 420, 418, 420, 434, '#3e281a', 6);
  line(c, 484, 418, 484, 434, '#3e281a', 6);
  // ladder
  c.strokeStyle = '#8a5f3a'; c.lineWidth = 6; c.lineCap = 'round';
  line(c, 196, 404, 216, 150, '#8a5f3a', 6);
  line(c, 226, 404, 246, 150, '#8a5f3a', 6);
  for (let i = 0; i < 6; i++) line(c, 200 + i * 3.4, 368 - i * 40, 230 + i * 3.4, 368 - i * 40, '#a87448', 5);
  // hanging lamp
  line(c, 295, 0, 295, 34, '#8a6d2f', 3);
  glow(c, 295, 52, 60, 'rgba(255,220,150,.4)');
  poly(c, [[268, 56], [322, 56], [306, 32], [284, 32]], '#2e7d63');
  circ(c, 295, 58, 8, '#ffe9a8');
  // scattered books + teacup
  c.fillStyle = '#33526e'; rr(c, 168, 428, 44, 11, 3); c.fill();
  c.fillStyle = '#a34a5e'; rr(c, 176, 418, 38, 11, 3); c.fill();
  ell(c, 392, 436, 14, 6, '#f2e3c8');
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(392, 428); c.quadraticCurveTo(398, 418, 392, 408); c.stroke();
}

const PAINTERS = {
  train: paintTrain,
  reef: paintReef,
  alley: paintAlley,
  oasis: paintOasis,
  library: paintLibrary,
};

export function paintPlate(c, scene, flip, seed) {
  c.save();
  c.beginPath();
  c.rect(0, 0, PANEL_W, PANEL_H);
  c.clip();
  PAINTERS[scene.id](c, flip, seed);
  c.restore();
}
