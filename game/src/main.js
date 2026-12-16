// Second Look — game state, input, HUD and sound.
// Two twins of one painted plate sit side by side; click either twin where
// they disagree. Seven shifts per plate, five plates, one very smug owl.

import { SCENES, PANEL_W, PANEL_H, sceneById } from './scenes.js';
import { paintPlate } from './paint.js';

const W = 1280;
const H = 720;
const LEFT = { x: 28, y: 134 };
const RIGHT = { x: 662, y: 134 };
const SEED = 20261216;

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const shotMode = Boolean(shot);

const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('second-look') || '{}'); }
    catch { return {}; }
  },
  save(v) {
    try { localStorage.setItem('second-look', JSON.stringify(v)); } catch { /* private mode */ }
  },
};

const progress = store.load(); // sceneId -> {stars, best}

const game = {
  mode: 'menu', // menu | play | paused | complete | timeup
  scene: SCENES[0],
  found: new Set(),
  wrong: [], // {x, y, side, at}
  ripples: [],
  timeLeft: 0,
  score: 0,
  streak: 0,
  hints: 3,
  hintAt: null, // {x, y, started}
  cross: { x: PANEL_W / 2, y: PANEL_H / 2, on: false },
  mouse: { x: -99, y: -99, side: null },
  message: '',
  messageAt: 0,
  startedAt: 0,
  muted: false,
  shake: 0,
  lastTick: performance.now(),
  elapsed: 0,
};

function remaining() {
  return game.scene.diffs.length - game.found.size;
}

function startPlate(scene) {
  game.scene = scene;
  game.mode = 'play';
  game.found = new Set();
  game.wrong = [];
  game.ripples = [];
  game.timeLeft = scene.seconds;
  game.score = 0;
  game.streak = 0;
  game.hints = 3;
  game.hintAt = null;
  game.message = 'Seven shifts hide between the twins. Mark one on either plate.';
  game.messageAt = game.elapsed;
  game.startedAt = game.elapsed;
}

function starsFor() {
  const frac = game.timeLeft / game.scene.seconds;
  if (frac > 0.45) return 3;
  if (frac > 0.18) return 2;
  return 1;
}

function finishPlate() {
  game.mode = 'complete';
  const bonus = Math.round(game.timeLeft) * 10;
  game.score += bonus;
  const stars = starsFor();
  const prev = progress[game.scene.id] || { stars: 0, best: 0 };
  progress[game.scene.id] = {
    stars: Math.max(prev.stars, stars),
    best: Math.max(prev.best, game.score),
  };
  store.save(progress);
  game.message = `Plate complete — time bonus +${bonus}.`;
  sfx('fanfare');
}

// ---------- sound (synthesised, no assets) ----------
let audio = null;
function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (game.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* no audio in this browser */ }
}

function sfx(kind) {
  if (kind === 'found') { tone(880, 0.16); tone(1318, 0.22, 'sine', 0.1, 0.07); }
  if (kind === 'wrong') tone(164, 0.22, 'triangle', 0.14);
  if (kind === 'hint') { tone(1046, 0.14); tone(1568, 0.2, 'sine', 0.08, 0.09); }
  if (kind === 'fanfare') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11));
  if (kind === 'click') tone(660, 0.06, 'sine', 0.05);
}

// ---------- marking ----------
function mark(px, py, side) {
  if (game.mode !== 'play') return;
  const tol = game.scene.tolerance;
  let best = -1;
  let bestDist = Infinity;
  game.scene.diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(d.x - px, d.y - py);
    if (dist < bestDist) { bestDist = dist; best = i; }
  });
  if (best >= 0 && bestDist <= tol) {
    game.found.add(best);
    game.streak += 1;
    const gained = 120 + (game.streak - 1) * 30;
    game.score += gained;
    const d = game.scene.diffs[best];
    game.ripples.push({ x: d.x, y: d.y, at: game.elapsed });
    game.message = `Found: ${d.label}. +${gained}${game.streak > 1 ? ` · streak ×${game.streak}` : ''} — ${remaining()} to go.`;
    game.messageAt = game.elapsed;
    if (game.hintAt && Math.hypot(game.hintAt.x - d.x, game.hintAt.y - d.y) < 4) game.hintAt = null;
    sfx('found');
    if (remaining() === 0) finishPlate();
  } else {
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrong.push({ x: px, y: py, side, at: game.elapsed });
    game.shake = 1;
    game.message = 'No shift there — five seconds melt away.';
    game.messageAt = game.elapsed;
    sfx('wrong');
    if (game.timeLeft <= 0) { game.mode = 'timeup'; }
  }
}

function useHint() {
  if (game.mode !== 'play' || game.hints <= 0) return;
  const open = game.scene.diffs.filter((_, i) => !game.found.has(i));
  if (!open.length) return;
  const d = open[Math.floor((game.elapsed * 7) % open.length)];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 40);
  game.hintAt = { x: d.x, y: d.y, started: game.elapsed };
  game.message = 'A lantern ring settles near a hiding place. −40';
  game.messageAt = game.elapsed;
  sfx('hint');
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function label(s, x, y, size, col, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = col;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#191233');
  g.addColorStop(0.55, '#241a44');
  g.addColorStop(1, '#17102e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // gilt frame + corner stars
  ctx.strokeStyle = 'rgba(242,193,78,.55)';
  ctx.lineWidth = 2;
  rr(10, 10, W - 20, H - 20, 18);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242,193,78,.18)';
  rr(16, 16, W - 32, H - 32, 14);
  ctx.stroke();
  for (const [x, y] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) {
    label('✦', x, y, 17, '#f2c14e');
  }
}

function drawHeader() {
  label('SECOND LOOK', 44, 44, 30, '#ffe9a8', 'left', 800);
  label(game.scene.name, 44, 78, 19, '#e8defc', 'left', 600);
  label(game.scene.tag, 44, 102, 14.5, 'rgba(220,205,255,.75)', 'left', 500, 'Verdana, sans-serif');
  // the counter — biggest thing in the frame
  const cx = W / 2;
  const pulse = 1 + Math.sin(game.elapsed * 2.4) * 0.02;
  ctx.save();
  ctx.translate(cx, 62);
  ctx.scale(pulse, pulse);
  const g = ctx.createRadialGradient(0, -14, 6, 0, 0, 58);
  g.addColorStop(0, '#ffe9a8');
  g.addColorStop(1, '#e09a2e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a12'; ctx.lineWidth = 3; ctx.stroke();
  label(String(remaining()), 0, -10, 46, '#3a2408', 'center', 900, 'Verdana, sans-serif');
  label(remaining() === 1 ? 'SHIFT LEFT' : 'SHIFTS LEFT', 0, 26, 12.5, '#5c3a10', 'center', 800, 'Verdana, sans-serif');
  ctx.restore();
  // found pips under the counter
  game.scene.diffs.forEach((_, i) => {
    const x = cx - 66 + i * 22;
    ctx.fillStyle = game.found.has(i) ? '#ffd166' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(x, 122, 6.5, 0, Math.PI * 2); ctx.fill();
    if (game.found.has(i)) label('✓', x, 123, 10, '#5c3a10', 'center', 900, 'Verdana, sans-serif');
  });
  // score / time / hints, right side
  const mins = Math.floor(game.timeLeft / 60);
  const secs = Math.floor(game.timeLeft % 60);
  const urgent = game.mode === 'play' && game.timeLeft < 20;
  label('SCORE', W - 330, 34, 12, 'rgba(220,205,255,.7)', 'center', 800, 'Verdana, sans-serif');
  label(String(game.score), W - 330, 62, 30, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  label('TIME', W - 216, 34, 12, 'rgba(220,205,255,.7)', 'center', 800, 'Verdana, sans-serif');
  label(`${mins}:${String(secs).padStart(2, '0')}`, W - 216, 62, 30, urgent ? '#ff8a7a' : '#ffffff', 'center', 800, 'Verdana, sans-serif');
  label('LANTERNS · H', W - 102, 34, 12, 'rgba(220,205,255,.7)', 'center', 800, 'Verdana, sans-serif');
  for (let i = 0; i < 3; i++) {
    label('🏮', W - 132 + i * 30, 64, 24, i < game.hints ? '#ffd166' : 'rgba(255,255,255,.18)');
  }
  if (game.streak > 1) label(`streak ×${game.streak}`, W - 330, 94, 15, '#ffd166', 'center', 700, 'Verdana, sans-serif');
  // time bar
  const frac = Math.max(0, game.timeLeft / game.scene.seconds);
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  rr(44, 116, 430, 7, 4); ctx.fill();
  ctx.fillStyle = urgent ? '#ff8a7a' : game.scene.accent;
  rr(44, 116, 430 * frac, 7, 4); ctx.fill();
}

function drawPlate(origin, flip, sideName) {
  const shakeX = game.shake > 0 ? Math.sin(game.elapsed * 70) * 4 * game.shake : 0;
  ctx.save();
  ctx.translate(origin.x + shakeX, origin.y);
  // gilt plate frame
  ctx.fillStyle = '#0f0a22';
  rr(-7, -7, PANEL_W + 14, PANEL_H + 14, 14); ctx.fill();
  ctx.strokeStyle = game.scene.accent;
  ctx.lineWidth = 2.5;
  rr(-7, -7, PANEL_W + 14, PANEL_H + 14, 14); ctx.stroke();
  ctx.save();
  rr(0, 0, PANEL_W, PANEL_H, 9);
  ctx.clip();
  paintPlate(ctx, game.scene, flip, SEED);
  ctx.restore();
  // found markers on both twins
  for (const i of game.found) {
    const d = game.scene.diffs[i];
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x, d.y, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(d.x, d.y, 39, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(d.x + 30, d.y - 30, 13, 0, Math.PI * 2); ctx.fill();
    label('✓', d.x + 30, d.y - 29, 16, '#5c3a10', 'center', 900, 'Verdana, sans-serif');
  }
  // ripples on fresh finds
  for (const rp of game.ripples) {
    const age = game.elapsed - rp.at;
    if (age < 0.7) {
      ctx.strokeStyle = `rgba(255,233,168,${0.9 - age})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, 34 + age * 70, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // wrong marks fade
  for (const wm of game.wrong) {
    if (wm.side !== sideName) continue;
    const age = game.elapsed - wm.at;
    if (age > 1.1) continue;
    ctx.strokeStyle = `rgba(255,110,90,${1 - age / 1.1})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wm.x - 13, wm.y - 13); ctx.lineTo(wm.x + 13, wm.y + 13);
    ctx.moveTo(wm.x + 13, wm.y - 13); ctx.lineTo(wm.x - 13, wm.y + 13);
    ctx.stroke();
  }
  // hint ring shrinks onto its hiding place
  if (game.hintAt && game.mode === 'play') {
    const age = game.elapsed - game.hintAt.started;
    const rad = Math.max(46, 150 - age * 55);
    ctx.strokeStyle = 'rgba(255,209,102,.95)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(game.hintAt.x, game.hintAt.y, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    label('🏮', game.hintAt.x, game.hintAt.y - rad - 14, 22, '#ffd166');
  }
  // mirrored keyboard crosshair + mouse lens ring
  if (game.mode === 'play' && game.cross.on) {
    const { x, y } = game.cross;
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 30);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (game.mode === 'play' && game.mouse.side === sideName) {
    ctx.strokeStyle = 'rgba(255,233,168,.75)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(game.mouse.x, game.mouse.y, 26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  label(flip ? 'THE TWIN' : 'THE ORIGINAL', origin.x + PANEL_W / 2, origin.y + PANEL_H + 26, 14, 'rgba(232,222,252,.85)', 'center', 800, 'Verdana, sans-serif');
}

function drawFooter() {
  const fresh = game.elapsed - game.messageAt < 6;
  label(fresh ? game.message : 'Click either twin where they disagree.', W / 2, H - 58, 19, '#ffe9a8');
  label('click / tap a twin · arrows + Enter mark · H lantern hint · P pause · R restart · Esc atlas · 1–5 plate · M mute',
    W / 2, H - 28, 14, 'rgba(220,205,255,.65)', 'center', 500, 'Verdana, sans-serif');
}

function drawMenu() {
  backdrop();
  label('✦ SECOND LOOK ✦', W / 2, 92, 58, '#ffe9a8', 'center', 800);
  label('Five painted plates. Each twin hides seven shifts. Trust nothing — look twice.', W / 2, 142, 20, '#e8defc');
  label('click a plate (or press 1–5) · wrong marks melt five seconds · lanterns ring a hiding place for −40',
    W / 2, 172, 14.5, 'rgba(220,205,255,.7)', 'center', 500, 'Verdana, sans-serif');
  SCENES.forEach((scene, i) => {
    const cardW = 228;
    const x = 44 + i * (cardW + 13);
    const y = 212;
    const hover = game.mouse.x > x && game.mouse.x < x + cardW && game.mouse.y > y && game.mouse.y < y + 330;
    ctx.fillStyle = hover ? '#33265c' : '#281c4c';
    rr(x, y, cardW, 330, 16); ctx.fill();
    ctx.strokeStyle = scene.accent;
    ctx.lineWidth = hover ? 3.5 : 2;
    rr(x, y, cardW, 330, 16); ctx.stroke();
    // miniature of the plate itself
    ctx.save();
    rr(x + 12, y + 12, cardW - 24, 164, 10);
    ctx.clip();
    ctx.translate(x + 12, y + 12);
    ctx.scale((cardW - 24) / PANEL_W, 164 / PANEL_H);
    paintPlate(ctx, scene, false, SEED);
    ctx.restore();
    label(scene.name, x + cardW / 2, y + 204, 16.5, '#ffffff');
    label(scene.tag, x + cardW / 2, y + 230, 11.5, 'rgba(220,205,255,.75)', 'center', 500, 'Verdana, sans-serif');
    label(`7 shifts · ${scene.seconds}s`, x + cardW / 2, y + 258, 13, scene.accent, 'center', 800, 'Verdana, sans-serif');
    const done = progress[scene.id];
    const stars = done ? done.stars : 0;
    label('★'.repeat(stars) + '☆'.repeat(3 - stars), x + cardW / 2, y + 288, 22, '#ffd166');
    label(done ? `best ${done.best}` : `press ${i + 1}`, x + cardW / 2, y + 314, 12.5, 'rgba(220,205,255,.7)', 'center', 600, 'Verdana, sans-serif');
  });
  const totalStars = SCENES.reduce((n, s) => n + ((progress[s.id] || {}).stars || 0), 0);
  label(`Atlas progress: ${totalStars} of 15 stars`, W / 2, 592, 18, '#ffd166');
  label('Keyboard and mouse · no network · every plate painted twice from the same code, so only the seven shifts differ.',
    W / 2, 632, 14, 'rgba(220,205,255,.65)', 'center', 500, 'Verdana, sans-serif');
}

function drawOverlay() {
  ctx.fillStyle = 'rgba(12,8,28,.72)';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 330;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = '#281c4c';
  rr(x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = game.scene.accent;
  ctx.lineWidth = 3;
  rr(x, y, w, h, 20); ctx.stroke();
  if (game.mode === 'paused') {
    label('Paused', W / 2, y + 84, 44, '#ffe9a8');
    label('The twins wait. They are good at that.', W / 2, y + 136, 18, '#e8defc');
    label('P resume · R restart plate · Esc atlas', W / 2, y + 220, 16, 'rgba(220,205,255,.8)', 'center', 600, 'Verdana, sans-serif');
  } else if (game.mode === 'complete') {
    label('Plate Complete!', W / 2, y + 66, 44, '#ffe9a8');
    label('★'.repeat(starsFor()) + '☆'.repeat(3 - starsFor()), W / 2, y + 122, 40, '#ffd166');
    label(game.message, W / 2, y + 168, 18, '#e8defc');
    label(`Score ${game.score} · ${Math.ceil(game.timeLeft)}s to spare`, W / 2, y + 202, 20, '#ffffff', 'center', 700, 'Verdana, sans-serif');
    const idx = SCENES.indexOf(game.scene);
    label(idx < SCENES.length - 1 ? 'Enter next plate · R replay · Esc atlas' : 'Enter / Esc back to the atlas — every plate solved!',
      W / 2, y + 268, 16, 'rgba(220,205,255,.85)', 'center', 600, 'Verdana, sans-serif');
  } else if (game.mode === 'timeup') {
    label('The Lanterns Burned Out', W / 2, y + 76, 38, '#ffb3a3');
    label(`${remaining()} shift${remaining() === 1 ? '' : 's'} stayed hidden in ${game.scene.name}.`, W / 2, y + 134, 18, '#e8defc');
    // reveal the ones that got away
    const missed = game.scene.diffs.filter((_, i) => !game.found.has(i)).map((d) => d.label);
    missed.slice(0, 3).forEach((s, i) => label(`· ${s}`, W / 2, y + 172 + i * 26, 15.5, 'rgba(220,205,255,.85)'));
    label('R try the plate again · Esc atlas', W / 2, y + 282, 16, 'rgba(220,205,255,.85)', 'center', 600, 'Verdana, sans-serif');
  }
}

function draw() {
  if (game.mode === 'menu') {
    drawMenu();
    return;
  }
  backdrop();
  drawHeader();
  drawPlate(LEFT, false, 'left');
  drawPlate(RIGHT, true, 'right');
  drawFooter();
  if (game.mode === 'paused' || game.mode === 'complete' || game.mode === 'timeup') drawOverlay();
}

function frame(now) {
  const dt = Math.min(0.05, (now - game.lastTick) / 1000);
  game.lastTick = now;
  if (!shotMode) {
    game.elapsed += dt;
    if (game.mode === 'play') {
      game.timeLeft -= dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        game.mode = 'timeup';
        sfx('wrong');
      }
    }
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 3.2);
  }
  draw();
  requestAnimationFrame(frame);
}

// ---------- input ----------
function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) / rect.width * W,
    y: (ev.clientY - rect.top) / rect.height * H,
  };
}

function panelPoint(p) {
  for (const [origin, side] of [[LEFT, 'left'], [RIGHT, 'right']]) {
    const x = p.x - origin.x;
    const y = p.y - origin.y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { x, y, side };
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = canvasPoint(ev);
  const pp = panelPoint(p);
  game.mouse = pp ? { x: pp.x, y: pp.y, side: pp.side } : { x: p.x, y: p.y, side: null };
  if (game.mode === 'menu') game.mouse = { x: p.x, y: p.y, side: null };
});

canvas.addEventListener('pointerdown', (ev) => {
  const p = canvasPoint(ev);
  if (game.mode === 'menu') {
    SCENES.forEach((scene, i) => {
      const cardW = 228;
      const x = 44 + i * (cardW + 13);
      if (p.x > x && p.x < x + cardW && p.y > 212 && p.y < 542) {
        sfx('click');
        startPlate(scene);
      }
    });
    return;
  }
  if (game.mode === 'complete' || game.mode === 'timeup' || game.mode === 'paused') return;
  const pp = panelPoint(p);
  if (pp) {
    game.cross = { x: pp.x, y: pp.y, on: false };
    mark(pp.x, pp.y, pp.side);
  }
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key >= '1' && key <= '5' && game.mode !== 'paused') {
    startPlate(SCENES[Number(key) - 1]);
    return;
  }
  if (key === 'm') { game.muted = !game.muted; return; }
  if (key === 'escape') { game.mode = 'menu'; return; }
  if (game.mode === 'menu') {
    if (key === 'enter' || key === ' ') startPlate(SCENES[0]);
    return;
  }
  if (key === 'p') {
    if (game.mode === 'play') game.mode = 'paused';
    else if (game.mode === 'paused') game.mode = 'play';
    return;
  }
  if (key === 'r') { startPlate(game.scene); return; }
  if (key === 'enter' && game.mode === 'complete') {
    const idx = SCENES.indexOf(game.scene);
    if (idx < SCENES.length - 1) startPlate(SCENES[idx + 1]);
    else game.mode = 'menu';
    return;
  }
  if (game.mode !== 'play') return;
  if (key === 'h') { useHint(); return; }
  const step = ev.shiftKey ? 6 : 22;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    ev.preventDefault();
    game.cross.on = true;
    game.cross.x = Math.max(8, Math.min(PANEL_W - 8, game.cross.x + moves[key][0]));
    game.cross.y = Math.max(8, Math.min(PANEL_H - 8, game.cross.y + moves[key][1]));
  }
  if (key === 'enter' || key === ' ') {
    ev.preventDefault();
    game.cross.on = true;
    mark(game.cross.x, game.cross.y, 'left');
  }
});

// ---------- deterministic screenshot scenes ----------
// ?shot=train|reef|alley|oasis|library|menu drives the real state machine
// to a genuine mid-game moment: three shifts ringed, four still hiding.
function setupShot() {
  game.elapsed = 42;
  if (shot === 'menu') {
    game.mode = 'menu';
    progress.train = { stars: 3, best: 2140 };
    progress.reef = { stars: 2, best: 1680 };
    return;
  }
  const scene = sceneById(shot);
  startPlate(scene);
  game.elapsed = 42;
  game.messageAt = 42;
  for (const i of [0, 2, 4]) game.found.add(i);
  game.score = 1240;
  game.streak = 3;
  game.timeLeft = Math.round(scene.seconds * 0.62);
  game.hints = 2;
  game.message = `Found: ${scene.diffs[4].label}. +180 · streak ×3 — 4 to go.`;
  if (scene.id === 'reef') game.hintAt = { x: scene.diffs[1].x, y: scene.diffs[1].y, started: 40.6 };
  game.cross = {
    x: Math.max(40, Math.min(PANEL_W - 40, scene.diffs[6].x - 90)),
    y: Math.max(40, Math.min(PANEL_H - 40, scene.diffs[6].y + 60)),
    on: scene.id === 'library',
  };
}

if (shotMode) setupShot();
window.__secondLook = { game, SCENES, mark, startPlate, remaining };
requestAnimationFrame(frame);
