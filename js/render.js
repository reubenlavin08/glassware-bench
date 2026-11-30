/* render.js — draws the bench. World units → screen through a camera (Q = close-up that follows your hands). */
'use strict';
let COL = {};
function readCols() { const cs = getComputedStyle(document.documentElement); for (const k of ['bg', 'panel', 'panel2', 'ink', 'muted', 'line', 'accent', 'ok', 'warn', 'bad']) COL[k] = cs.getPropertyValue('--' + k).trim() || '#888'; COL.water = '#a6d2f1'; COL.dye = '#1f4fd8'; COL.pink = '#e0218a'; COL.glass = '#7da3bd'; COL.glassDark = '#4f7189'; }
const VIEW = { w: 1, h: 1, s0: 1 };
function camApply(w, c) {
  const cam = w.cam; const s = VIEW.s0 * cam.z;
  c.setTransform(VIEW.dpr * s, 0, 0, VIEW.dpr * s, VIEW.dpr * (VIEW.w / 2 - cam.x * s), VIEW.dpr * (VIEW.h / 2 - cam.y * s));
}
function screenToWorld(w, sx, sy) { const cam = w.cam, s = VIEW.s0 * cam.z; return { x: (sx - VIEW.w / 2) / s + cam.x, y: (sy - VIEW.h / 2) / s + cam.y }; }
const VIEW_TOP = -40, VIEW_BOT = 880, VIEW_H = VIEW_BOT - VIEW_TOP;
function updateCam(w, dt) {
  const cam = w.cam; let tx = WW / 2, ty = (VIEW_TOP + VIEW_BOT) / 2, tz = 1;
  if (cam.focus) {
    tz = 2.3; const f = w.held || w.hand || w.sel;
    const pouring = f && f.tilt > 0.02 && f.S ? receiverAt(w, lipOf(f), f).it : null;
    if (pouring) { const lp = lipOf(f); const top = Math.min(lp.y, f.y - f.S.H) - 40, bot = pouring.y + 30; tz = clamp(WH * 0.92 / (bot - top), 1.0, 2.3); tx = (lp.x + pouring.x) / 2; ty = (top + bot) / 2; cam.fx = tx; cam.fy = ty; }
    else if (f) { const nx = f.x, ny = f.type === 'buret' ? f.y - Math.max(levelH(f), 120) + 60 : f.y - 120;
      // dead zone: only re-aim when the object nears the edge, so the view doesn't slide under your hand
      if (cam.fx == null || Math.abs(nx - cam.fx) > WW / tz * 0.3 || Math.abs(ny - cam.fy) > WH / tz * 0.28 || f.type === 'buret') { cam.fx = nx; cam.fy = ny; }
      tx = cam.fx; ty = cam.fy; }
    if (false) { if (f.type === 'buret') { tx = f.x; ty = f.y - Math.max(levelH(f), 120) + 60; } else if (f.type === 'vpipet' || f.type === 'spipet') { tx = f.x; ty = f.y - 120; } else { tx = f.x; ty = f.y - 120; } }
    const hw = WW / 2 / tz, hh = WH / 2 / tz * (VIEW.h / VIEW.w) * (WW / WH); tx = clamp(tx, hw, WW - hw); ty = clamp(ty, Math.min(VIEW_TOP + hh, WH / 2), Math.max(WH - hh, WH / 2));
  }
  const k = Math.min(1, dt * 6); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k;
}

/* ---- glass + liquid primitives ---- */
function profilePath(it, grow = 0, topCut = null) {
  const S = it.S, x = it.x, y = it.y, P = new Path2D(); const pts = S.pts.filter(p => topCut == null || p[0] <= topCut);
  P.moveTo(x - pts[0][1] - grow, y - pts[0][0] + (grow ? grow : 0));
  for (const [h, r] of pts) P.lineTo(x - r - grow, y - h);
  for (let i = pts.length - 1; i >= 0; i--) { const [h, r] = pts[i]; P.lineTo(x + r + grow, y - h); }
  P.lineTo(x + pts[0][1] + grow, y - pts[0][0] + (grow ? grow : 0)); P.closePath(); return P;
}
function drawGlass(c, it, opts = {}) {
  const S = it.S, x = it.x, y = it.y, t = opts.t ?? (S.H > 300 ? 1.4 : 2);
  const outer = profilePath(it, t), inner = profilePath(it, 0);
  let wd = 0; for (const p of S.pts) wd = Math.max(wd, p[1]);
  // glass body tint
  const g = c.createLinearGradient(x - wd, 0, x + wd, 0); g.addColorStop(0, 'rgba(255,255,255,.30)'); g.addColorStop(.2, 'rgba(210,232,245,.10)'); g.addColorStop(.75, 'rgba(210,232,245,.06)'); g.addColorStop(1, 'rgba(255,255,255,.22)');
  c.fillStyle = g; c.fill(outer);
  // liquid
  if (it.V > 0.0005 && !opts.noLiquid) drawLiquid(c, it, inner);
  if (opts.extra) opts.extra();
  // walls
  c.save(); c.clip(outer); c.strokeStyle = 'rgba(79,113,137,.55)'; c.lineWidth = t * 2; c.stroke(inner); c.restore();
  c.strokeStyle = COL.glassDark; c.lineWidth = 1.1; c.stroke(outer);
  // highlight
  c.save(); c.clip(inner); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = Math.max(1, wd * 0.12); c.beginPath(); const hx = x - wd * 0.55; c.moveTo(hx, y - S.H * 0.12); c.lineTo(hx, y - S.H * 0.85); c.stroke(); c.restore();
}
function drawLiquid(c, it, inner) {
  if (it.tilt > 0.02) return drawTiltedLiquid(c, it, inner);
  const S = it.S, x = it.x, y = it.y, lh = S.h(vDisp(it)), ly = y - lh, r = S.r(lh);
  const col = colorOf(it);
  c.save(); c.clip(inner);
  const g = c.createLinearGradient(0, ly, 0, y); g.addColorStop(0, mix(col, '#ffffff', .25)); g.addColorStop(1, mix(col, '#5a8fb3', .25));
  c.fillStyle = g; c.globalAlpha = 0.9;
  const d = Math.min(7, Math.max(1.2, r * 0.45));
  c.beginPath(); c.moveTo(x - r - 2, ly - d); c.quadraticCurveTo(x, ly + d, x + r + 2, ly - d); c.lineTo(x + 200, y + 5); c.lineTo(x - 200, y + 5); c.closePath(); c.fill();
  if (it.pink > 0.01 || it.flash > 0.01) { c.fillStyle = COL.pink; c.globalAlpha = Math.min(.9, it.pink || 0); c.fill(); if (it.flash > 0.01) { c.globalAlpha = Math.min(.7, it.flash * 0.8 * (it.n.ind > 0 ? 1 : 0)); c.beginPath(); c.ellipse(x - 4, ly + 10, r * 0.35, 10, 0, 0, 7); c.fill(); } }
  c.globalAlpha = 1; c.strokeStyle = 'rgba(40,70,95,.75)'; c.lineWidth = Math.max(0.8, Math.min(1.6, r * 0.12)); c.beginPath(); c.moveTo(x - r, ly - d * 0.9); c.quadraticCurveTo(x, ly + d * 1.1, x + r, ly - d * 0.9); c.stroke();
  c.restore();
}
function label(c, txt, x, y, opt = {}) { c.font = `${opt.w || 500} ${opt.s || 13}px "IBM Plex Sans", system-ui, sans-serif`; c.textAlign = opt.a || 'center'; c.fillStyle = opt.c || '#2a3540'; c.fillText(txt, x, y); }

/* ---- per-type drawing ---- */
const DRAW = {
  beaker(c, it) { drawGlass(c, it, { extra() { if (it.solid > 0.002) { c.fillStyle = '#f4f4f0'; c.strokeStyle = '#b9b9b0'; const wd = Math.min(it.S.r(0) * 1.6, 16 + it.solid * 18); c.beginPath(); c.ellipse(it.x, it.y - 2, wd / 2, 3 + Math.min(9, it.solid * 4), 0, Math.PI, 0); c.fill(); c.stroke(); } } });
    const S = it.S; c.strokeStyle = 'rgba(40,60,75,.65)'; c.lineWidth = 1; for (let v = 25; v < S.cap * 0.85; v += 25) { const yy = it.y - S.h(v); c.beginPath(); c.moveTo(it.x + S.r(0) - 14, yy); c.lineTo(it.x + S.r(0) - 2, yy); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(it.x - 14, it.y - S.H * 0.55, 28, 11); label(c, it.cap || '', it.x, it.y - S.H * 0.55 + 9, { s: 9, c: '#556' }); },
  bottle(c, it) { drawGlass(c, it, { t: 2.5 }); c.fillStyle = '#fbfaf6'; c.strokeStyle = '#b8b2a5'; c.beginPath(); c.roundRect(it.x - 40, it.y - 108, 80, 54, 4); c.fill(); c.stroke(); label(c, it.l1 || '', it.x, it.y - 86, { w: 700, s: 14, c: '#1d2730' }); label(c, it.l2 || '', it.x, it.y - 68, { s: 11, c: '#40505c' }); c.fillStyle = '#2f3b47'; c.fillRect(it.x - 14, it.y - it.S.H - 2, 28, 6); },
  erlen(c, it) { drawGlass(c, it); c.strokeStyle = 'rgba(40,60,75,.55)'; c.lineWidth = 1; for (const v of [50, 100, 150, 200]) { const yy = it.y - it.S.h(v); c.beginPath(); c.moveTo(it.x + it.S.r(it.y - yy) - 16, yy); c.lineTo(it.x + it.S.r(it.y - yy) - 3, yy); c.stroke(); }
    if (it.stir > 0 || find(WORLD, s => s.type === 'stirrer' && Math.abs(s.x - it.x) < 70 && Math.abs(it.y - (s.y - s.h)) < 4)) { const a = (WORLD.t * (8 + 30 * (it.stir || 0))) % (Math.PI * 2); c.fillStyle = '#f2f2f2'; c.strokeStyle = '#999'; c.save(); c.translate(it.x, it.y - 5); c.scale(Math.cos(a), 1); c.beginPath(); c.roundRect(-12, -3, 24, 6, 3); c.fill(); c.stroke(); c.restore(); } },
  vflask(c, it) { drawGlass(c, it, { t: 1.6 }); const my = it.y - it.S.h(it.markV); c.strokeStyle = '#1b2733'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(it.x, my, it.S.r(it.S.h(it.markV)) + 1.5, 2, 0, 0, 7); c.stroke(); label(c, it.markLabel, it.x, it.y - 30, { s: 11, c: '#33424f' }); label(c, 'TC 20 °C', it.x, it.y - 17, { s: 9, c: '#5a6875' }); },
  vial(c, it) { drawGlass(c, it); if (it.capped) { c.fillStyle = '#2b2f36'; c.fillRect(it.x - 17, it.y - it.S.H - 9, 34, 10); } if (it.tag) label(c, it.tag, it.x, it.y - it.S.H * 0.45, { s: 10, w: 600, c: '#33424f' }); },
  vpipet(c, it) { pipetDraw(c, it); },
  spipet(c, it) { pipetDraw(c, it); },
  pasteur(c, it) { drawGlass(c, it, { t: 1 }); c.fillStyle = '#d4553f'; c.beginPath(); c.ellipse(it.x, it.y - it.S.H - 16, 9, 18, 0, 0, 7); c.fill(); },
  funnel(c, it) { drawGlass(c, it, { t: 1.6 }); },
  buret(c, it) { buretDraw(c, it); },
  bulb(c, it) { const sq = it.sq || 0; c.fillStyle = '#c8422f'; c.strokeStyle = '#7c2418'; c.lineWidth = 1; c.beginPath(); c.ellipse(it.x, it.y - 28, 15 - sq * 4, 22 - sq * 9, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#a8331f'; c.fillRect(it.x - 4, it.y - 8, 8, 9); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(it.x - 5, it.y - 34 + sq * 5, 3, 7 - sq * 3, 0, 0, 7); c.fill(); },
  stopper(c, it) { c.fillStyle = '#e9edf0'; c.strokeStyle = '#7d8b96'; c.beginPath(); c.moveTo(it.x - 11, it.y - 20); c.lineTo(it.x + 11, it.y - 20); c.lineTo(it.x + 7, it.y); c.lineTo(it.x - 7, it.y); c.closePath(); c.fill(); c.stroke(); },
  rod(c, it) { c.strokeStyle = 'rgba(125,163,189,.9)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(it.x, it.y - 2); c.lineTo(it.x + 14, it.y - 186); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(it.x - 1, it.y - 10); c.lineTo(it.x + 12, it.y - 176); c.stroke(); c.lineCap = 'butt'; },
  wash(c, it) { const x = it.x, y = it.y; c.fillStyle = 'rgba(235,242,248,.92)'; c.strokeStyle = '#8aa1b2'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - 30, y - 104, 60, 104, 14); c.fill(); c.stroke(); c.fillStyle = 'rgba(190,225,247,.7)'; c.beginPath(); c.roundRect(x - 28, y - 70, 56, 68, 12); c.fill();
    c.fillStyle = '#2f73c9'; c.fillRect(x - 12, y - 114, 24, 12); c.strokeStyle = '#6d8596'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 114); c.lineTo(x, y - 136); c.lineTo(x - 48, y - 136); c.lineTo(x - 58, y - 128); c.stroke(); label(c, 'DI water', x, y - 30, { w: 600, s: 12, c: '#24527d' }); },
  indic(c, it) { const x = it.x, y = it.y; c.fillStyle = '#6b4a2b'; c.beginPath(); c.roundRect(x - 18, y - 62, 36, 52, 5); c.fill(); c.fillStyle = '#f5f1e6'; c.fillRect(x - 15, y - 50, 30, 22); label(c, 'phenol-', x, y - 41, { s: 8, c: '#333' }); label(c, 'phthalein', x, y - 32, { s: 8, c: '#333' }); c.fillStyle = '#222'; c.fillRect(x - 8, y - 72, 16, 10); c.fillStyle = '#d4553f'; c.beginPath(); c.ellipse(x, y - 80, 7, 9, 0, 0, 7); c.fill(); c.strokeStyle = COL.glass; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x, y); c.stroke(); },
  boat(c, it) { const x = it.x, y = it.y; c.save(); if (it.tilt) { c.translate(x - 30, y - 6); c.rotate(-0.6); c.translate(-(x - 30), -(y - 6)); } c.fillStyle = '#eef0f2'; c.strokeStyle = '#8f9aa3'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 32, y - 16); c.lineTo(x + 32, y - 16); c.lineTo(x + 24, y); c.lineTo(x - 24, y); c.closePath(); c.fill(); c.stroke();
    if (it.solid > 0.0005) { c.fillStyle = '#fbfbf7'; c.strokeStyle = '#c4c4bb'; c.beginPath(); c.ellipse(x, y - 4, Math.min(22, 6 + it.solid * 9), Math.min(9, 2 + it.solid * 4), 0, Math.PI, 0); c.fill(); c.stroke(); } c.restore(); },
  spatula(c, it) { const x = it.x, y = it.y; c.strokeStyle = '#9aa3ab'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 58, y); c.lineTo(x - 20, y); c.stroke(); c.fillStyle = '#b7c0c8'; c.beginPath(); c.ellipse(x - 34, y, 14, 5, 0, 0, 7); c.fill(); if (it.load > 0.01) { c.fillStyle = '#fbfbf7'; c.beginPath(); c.ellipse(x - 34, y - 3, 10, 4, 0, 0, 7); c.fill(); } },
  jar(c, it) { const x = it.x, y = it.y; c.fillStyle = 'rgba(230,236,240,.9)'; c.strokeStyle = '#8a98a3'; c.beginPath(); c.roundRect(x - 32, y - 84, 64, 84, 8); c.fill(); c.stroke(); c.fillStyle = '#fbfbf7'; c.fillRect(x - 30, y - 40, 60, 38); c.fillStyle = '#fff'; c.fillRect(x - 26, y - 76, 52, 26); label(c, 'KHP', x, y - 64, { w: 700, s: 12 }); label(c, 'C₈H₅O₄K', x, y - 53, { s: 9 }); },
  balance(c, it) { balanceDraw(c, it); },
  hotplate(c, it) { plateDraw(c, it, 'hot plate', it.on ? '#d64a2b' : '#6c757d'); },
  stirrer(c, it) { plateDraw(c, it, `stirrer ${it.on ? '· ' + Math.round(it.speed * 10) : '· off'}`, it.on ? '#2f9e6b' : '#6c757d'); },
  card() {}
};
function plateDraw(c, it, txt, led) { const x = it.x, y = it.y; c.fillStyle = '#d9dde1'; c.strokeStyle = '#8f99a2'; c.beginPath(); c.roundRect(x - 62, y - it.h, 124, it.h, 6); c.fill(); c.stroke(); c.fillStyle = it.type === 'hotplate' && it.on ? '#7a2f22' : '#3d454c'; c.fillRect(x - 56, y - it.h, 112, 8); c.fillStyle = led; c.beginPath(); c.arc(x + 44, y - 14, 5, 0, 7); c.fill(); label(c, txt, x - 8, y - 10, { s: 11, c: '#2c3640' }); }
function pipetDraw(c, it) {
  c.save();
  if (it.roll > 0) { const cy = it.y - it.S.H / 2; c.translate(it.x, cy); c.rotate(-Math.PI / 2 * it.roll * 0.92); c.translate(-it.x, -cy); }
  drawGlass(c, it, { t: 1.2 });
  const S = it.S;
  if (it.type === 'vpipet') { const my = it.y - S.h(25.10); c.strokeStyle = '#13202b'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(it.x - 6, my); c.lineTo(it.x + 6, my); c.stroke(); c.save(); c.translate(it.x + 4, it.y - 205); c.rotate(-Math.PI / 2); label(c, '25 mL  TD 20 °C  ±0.03', 0, 0, { s: 9, c: '#2b3a46' }); c.restore(); }
  else { c.strokeStyle = '#13202b'; c.lineWidth = 0.8; for (let r = 0; r <= 10.001; r += 0.1) { const yy = it.y - S.h(seroVOfReading(r)); const maj = Math.abs(r - Math.round(r)) < 1e-6; const half = Math.abs(r * 2 - Math.round(r * 2)) < 1e-6; c.beginPath(); c.moveTo(it.x - 4, yy); c.lineTo(it.x - 4 + (maj ? 8 : half ? 5.5 : 3.5), yy); c.stroke(); if (maj) label(c, Math.round(r), it.x + 12, yy + 4, { s: 9, a: 'left', c: '#22303b' }); } label(c, 'blow out', it.x + 14, it.y - 470, { s: 8, a: 'left', c: '#5a6875' }); }
  if (it.hang > 0) { c.fillStyle = mix(colorOf(it), '#7fb3d9', .3); c.beginPath(); c.arc(it.x, it.y + 2.5 + it.hang * 30, 1.8 + it.hang * 55, 0, 7); c.fill(); }
  if (it.finger) { c.fillStyle = '#e2a985'; c.strokeStyle = '#8a5a3e'; c.lineWidth = .8; c.beginPath(); c.ellipse(it.x, it.y - S.H - 4, 9, 7, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
  label(c, it.label, it.x - 22, it.y - it.S.H + 30, { s: 11, a: 'right', c: '#33424f' });
}
function buretDraw(c, it) {
  const x = it.x, y = it.y, S = it.S;
  // stand + clamp
  c.fillStyle = '#5e6870'; c.fillRect(x + 54, y - S.H - 30, 8, BENCH - (y - S.H - 30)); c.fillRect(x + 20, BENCH - 8, 110, 8);
  c.fillStyle = '#7b858d'; c.fillRect(x + 8, y - S.H + 90, 50, 7); c.fillRect(x + 8, y - S.H + 300, 50, 7);
  if (it.card) { const ly = levelY(it); c.fillStyle = '#ffffff'; c.strokeStyle = '#999'; c.fillRect(x + 6, ly - 22, 28, 34); c.fillStyle = '#111'; c.fillRect(x + 6, ly + 4, 28, 7); }
  drawGlass(c, it, { t: 1.4 });
  c.strokeStyle = '#13202b'; c.lineWidth = 0.7;
  const zoomed = WORLD.cam.z > 1.6;
  for (let r = 0; r <= 50.0001; r += zoomed ? 0.1 : 1) { const yy = y - S.h(buretVOfReading(r)); const maj = Math.abs(r - Math.round(r)) < 1e-6; const five = maj && Math.round(r) % 5 === 0; c.beginPath(); c.moveTo(x - 5.6, yy); c.lineTo(x - 5.6 + (five ? 11 : maj ? 7 : 3.5), yy); c.stroke(); if (maj && (Math.round(r) % (zoomed ? 1 : 5) === 0)) label(c, Math.round(r), x - 9, yy + 3.5, { s: zoomed ? 7 : 9, a: 'right', c: '#22303b' }); }
  // stopcock
  const sy = y - 52; c.fillStyle = '#dfe5ea'; c.strokeStyle = '#6d7f8c'; c.beginPath(); c.ellipse(x, sy, 7, 7, 0, 0, 7); c.fill(); c.stroke();
  c.save(); c.translate(x, sy); c.rotate(-(1 - it.stop) * Math.PI / 2); c.fillStyle = it.stop > 0 ? '#2d7bd6' : '#3b4650'; c.beginPath(); c.roundRect(-3.5, -26, 7, 52, 3); c.fill(); c.restore();
  if (it.air > 0) { c.fillStyle = '#fff'; c.strokeStyle = '#557'; c.lineWidth = .6; c.beginPath(); c.ellipse(x, y - 22, 1.3, 6, 0, 0, 7); c.fill(); c.stroke(); }
  if (it.hang > 0) { c.fillStyle = '#b9dcf2'; c.strokeStyle = '#5b8db3'; c.lineWidth = .6; c.beginPath(); c.arc(x, y + 2 + it.hang * 24, 1.6 + it.hang * 42, 0, 7); c.fill(); c.stroke(); }
  label(c, '50 mL buret', x + 66, y - S.H - 12, { s: 11, a: 'left', c: '#33424f' });
}
function balanceDraw(c, bal) {
  const x = bal.x, y = bal.y, wd = bal.w, h = bal.h, anal = bal.res === 4;
  c.fillStyle = '#e6eaee'; c.strokeStyle = '#8c98a2'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(x - wd / 2, y - 46, wd, 46, 6); c.fill(); c.stroke();
  const pan = { x: x - (bal.panDx || 0), y: y - bal.panH };
  if (anal) { c.fillStyle = 'rgba(205,228,242,.25)'; c.strokeStyle = '#8fb0c6'; c.fillRect(x - wd / 2 + 8, y - h, wd - 16, h - 46); c.strokeRect(x - wd / 2 + 8, y - h, wd - 16, h - 46);
    const dx = bal.doorsOpen ? -wd * 0.34 : 0; c.fillStyle = 'rgba(190,220,240,.35)'; c.fillRect(x - wd / 2 + 10 + dx, y - h + 2, (wd - 20) / 2, h - 50); c.strokeRect(x - wd / 2 + 10 + dx, y - h + 2, (wd - 20) / 2, h - 50);
    label(c, bal.doorsOpen ? 'doors OPEN (click top / O)' : 'doors closed', x, y - h - 6, { s: 10, c: bal.doorsOpen ? '#b3261e' : '#4a5a66' }); }
  c.fillStyle = '#9aa5ae'; c.fillRect(pan.x - 34, pan.y, 68, 4); c.fillRect(pan.x - 3, pan.y + 4, 6, y - 46 - pan.y - 4);
  c.fillStyle = '#18222b'; c.beginPath(); c.roundRect(x - 62, y - 38, 124, 24, 3); c.fill();
  c.fillStyle = '#9ff0c1'; c.font = '600 16px "IBM Plex Mono", monospace'; c.textAlign = 'right'; c.fillText(balanceText(bal) + ' g', x + 54, y - 20);
  c.fillStyle = bal.stable ? '#9ff0c1' : '#4d6457'; c.beginPath(); c.arc(x - 52, y - 26, 3, 0, 7); c.fill();
  label(c, (anal ? 'analytical ±0.0001 g' : 'top-loading ±0.05 g') + '   [TARE]', x, y - 3, { s: 9.5, c: '#3a4853' });
}

/* ---- overlays ---- */
function chip(c, x, y, txt, kind) {
  c.font = '600 12px "IBM Plex Sans", sans-serif'; const tw = c.measureText(txt).width + 14;
  c.fillStyle = kind === 'bad' ? '#b3261e' : kind === 'ok' ? '#1b7a4c' : kind === 'warn' ? '#94620a' : '#1d2730'; c.globalAlpha = .93; c.beginPath(); c.roundRect(x, y - 16, tw, 22, 6); c.fill(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, x + 7, y); return tw;
}
function drawWorld(w, c) {
  camApply(w, c);
  // room
  const wall = c.createLinearGradient(0, 0, 0, BENCH); wall.addColorStop(0, '#cfd6dc'); wall.addColorStop(1, '#e9edf0'); c.fillStyle = wall; c.fillRect(-400, -400, WW + 800, BENCH + 400);
  c.strokeStyle = 'rgba(0,0,0,.05)'; c.lineWidth = 1; for (let yy = 60; yy < BENCH - 60; yy += 70) { c.beginPath(); c.moveTo(-400, yy); c.lineTo(WW + 400, yy); c.stroke(); } for (let xx = -400; xx < WW + 400; xx += 105) { c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, BENCH - 60); c.stroke(); }
  const bt = c.createLinearGradient(0, BENCH, 0, WH + 200); bt.addColorStop(0, '#3b4248'); bt.addColorStop(.06, '#272c31'); bt.addColorStop(1, '#16191c'); c.fillStyle = bt; c.fillRect(-400, BENCH - 1, WW + 800, WH);
  c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(-400, BENCH - 1, WW + 800, 1.5);
  for (const it of w.items) if (!it.parent && Math.abs(it.y - BENCH) < 1 && !['vpipet', 'spipet', 'pasteur', 'buret', 'rod', 'spatula'].includes(it.type)) { const hb = hitBox(it); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(it.x, BENCH + 4, (hb.x1 - hb.x0) * 0.42, 5, 0, 0, 7); c.fill(); }
  // items back to front
  const list = [...w.items].sort((a, b) => a.z - b.z);
  for (const it of list) {
    if (it.hidden) continue; c.save();
    if (it.tilt && it.S) { const pv = pivotOf(it); c.translate(pv.x, pv.y); c.rotate(tiltAngle(it)); c.translate(-pv.x, -pv.y); }
    if (it.flip > 0) { const cy = it.y - it.S.H / 2; c.translate(it.x, cy); c.rotate(Math.PI * it.flip); c.translate(-it.x, -cy); it.flip = Math.max(0, it.flip - 0.06); }
    (DRAW[it.type] || (() => {}))(c, it);
    c.restore();
    if (it.label && !['vpipet', 'spipet', 'buret', 'bottle'].includes(it.type) && !it.parent) label(c, it.label, it.x, Math.min(BENCH + 18, it.y + 16), { s: 12, c: it.y >= BENCH - 2 ? '#cdd6de' : '#33424f' });
  }
  // liquid in motion: pours arc off the lip, pipets and burets drip straight down
  for (const s of w.streams) {
    if (!s.w && !s.bad) continue; const col = s.bad ? '#d9534f' : mix(s.col || COL.water, '#4f8fc4', .35);
    c.strokeStyle = col; c.lineCap = 'round';
    if (s.sx != null) { const thick = clamp(1.5 + (s.rate || 3) * 0.7, 2, 7); c.lineWidth = thick; c.beginPath(); c.moveTo(s.sx, s.sy); c.quadraticCurveTo(s.x - 2, s.sy + 4, s.x, Math.min(s.y2, s.sy + 30)); c.lineTo(s.x, s.y2); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(s.x, s.y2, thick * 1.8, 2.5, 0, 0, 7); c.fill();
      // ripples spreading where the stream hits, so you can see it's going in
      if (!s.bad) for (let k = 0; k < 2; k++) { const ph = ((w.t * 2.2) + k * 0.5) % 1; c.strokeStyle = `rgba(40,110,170,${0.55 * (1 - ph)})`; c.lineWidth = 1.2; c.beginPath(); c.ellipse(s.x, s.y2, 4 + ph * 22, 1.5 + ph * 4, 0, 0, 7); c.stroke(); } }
    else { c.lineWidth = 2.4; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x, s.y2); c.stroke(); }
    c.lineCap = 'butt';
  }
  for (const d of w.drops) { c.fillStyle = mix(d.col || COL.water, '#4f8fc4', .4); c.beginPath(); c.ellipse(d.x, d.y, 2.2, 3, 0, 0, 7); c.fill(); }
  // practice: how much has gone in during this pour
  { const pa = w.pourAcc; if (pa && w.mode === 'practice' && w.t - pa.t < 1.2 && pa.V > 0.05) { const t = pa.to, a = clamp(1 - (w.t - pa.t - 0.6) / 0.6, 0, 1); c.globalAlpha = a; const txt = `+${pa.V < 10 ? pa.V.toFixed(1) : Math.round(pa.V)} mL`; c.font = '700 15px "IBM Plex Sans", system-ui'; const tw = c.measureText(txt).width + 14, y = t.y - t.S.H + 14, bx = t.x + t.S.r(t.S.H) + 12 + tw / 2;
      c.fillStyle = 'rgba(20,90,150,.92)'; c.beginPath(); c.roundRect(bx - tw / 2, y - 12, tw, 22, 11); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(txt, bx, y + 4); c.textAlign = 'left'; c.globalAlpha = 1; } }
  // aim: a thin dotted line and a dot where it would land (green = into glass, red = onto the bench)
  { const s = w.sel && w.sel.type === 'bulb' && w.sel.parent ? w.sel.parent : w.sel; const a = aimPoint(w, s); w.statusAim = '';
    if (a && !w.streams.some(x => x.sx != null)) { const r = receiverAt(w, a.pt, a.src); const y2 = r.via ? r.via.y - r.via.S.H * 0.35 : r.it ? Math.min(levelY(r.it), r.it.y - 3) : BENCH;
      const col = r.it ? 'rgba(27,154,92,.85)' : 'rgba(205,50,50,.85)'; c.strokeStyle = col; c.lineWidth = 1.2; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(a.pt.x, a.pt.y + 4); c.lineTo(a.pt.x, y2); c.stroke(); c.setLineDash([]);
      c.fillStyle = col; c.beginPath(); c.arc(a.pt.x, y2, 3.5, 0, 7); c.fill();
      w.statusAim = r.it ? `${a.verb} into the ${nm(r.via ? r.via : r.it)}` : r.miss ? `would miss the ${nm(r.miss)} opening` : 'would spill on the bench'; } }
  // where an attachment will click on
  if (w.held) { const sn = snapTarget(w, w.held); if (sn) { c.strokeStyle = 'rgba(173,24,104,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(sn.at.x, sn.at.y, 14, 0, 7); c.stroke(); } }
}
/* ---- screen-space overlays: status box + "your eye" magnifier ---- */
function drawHud(w, c) {
  c.setTransform(VIEW.dpr, 0, 0, VIEW.dpr, 0, 0);
  const line = statusLine(w);
  if (line) { c.font = '500 14px "IBM Plex Sans", sans-serif'; c.textAlign = 'left'; const tw = Math.min(VIEW.w * 0.62, c.measureText(line).width + 24); c.fillStyle = 'rgba(12,16,21,.82)'; c.beginPath(); c.roundRect(12, VIEW.h - 40, tw, 28, 7); c.fill(); c.fillStyle = '#fff'; c.fillText(line, 24, VIEW.h - 21, tw - 20); }
  if (w.fast > 1) chip(c, VIEW.w / 2 - 70, 28, `fast-forward ×${w.fast}`, 'warn');
  drawEye(w, c);
  if (w.toast && w.t - w.toast.t < 5) { const a = clamp(5 - (w.t - w.toast.t), 0, 1); c.globalAlpha = a; c.font = '600 14px "IBM Plex Sans", sans-serif'; const tw = Math.min(VIEW.w - 40, c.measureText(w.toast.text).width + 30); c.fillStyle = w.toast.kind === 'good' ? '#1b7a4c' : '#8a1c14'; c.beginPath(); c.roundRect(14, VIEW.h - 90, tw, 38, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(w.toast.text, 28, VIEW.h - 66, tw - 28); c.globalAlpha = 1; }
}
function eyeTarget(w) {
  const s = w.sel && w.sel.type === 'bulb' && w.sel.parent ? w.sel.parent : w.sel;
  if (s && ['vpipet', 'spipet', 'buret', 'vflask'].includes(s.type)) return s;
  if (w.hand && w.hand.V > 0.5) return w.hand;
  const b = find(w, q => q.type === 'buret'); if (b && Math.abs(w.ptr.x - b.x) < 40 && w.ptr.y > b.y - b.S.H) return b; return null;
}
function drawEye(w, c) {
  const t = eyeTarget(w); if (!t) return; const bb = typeof document !== 'undefined' && document.querySelector && document.querySelector('.benchbar'); const Y = bb ? Math.round(bb.getBoundingClientRect().bottom) + 10 : 12; const ZW = Math.min(230, VIEW.w * 0.2), ZH = Math.max(160, Math.min(340, VIEW.h - Y - 60)), X = 12;
  c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = '#b8c3cc'; c.lineWidth = 1; c.beginPath(); c.roundRect(X, Y, ZW, ZH, 10); c.fill(); c.stroke();
  label(c, 'YOUR EYE (magnified)', X + 12, Y + 20, { a: 'left', w: 700, s: 11, c: '#5a6875' });
  if (!t) { label(c, 'Pick up a pipet or flask,', X + 12, Y + 48, { a: 'left', s: 13 }); label(c, 'or point at the buret.', X + 12, Y + 66, { a: 'left', s: 13 }); return; }
  const eye = !!w.keys.KeyE; const par = eye ? 0 : 1;
  let o;
  if (t.type === 'vpipet') o = { cen: 25.10, pxml: 150, dir: -1, men: t.V - par * 0.05, mark: 25.10, r: 2.4 };
  else if (t.type === 'vflask') o = { cen: t.markV, pxml: 110, dir: -1, men: vDisp(t) - par * 0.06, mark: t.markV, r: 8 };
  else if (t.type === 'spipet') { const rd = seroReadingOf(t.V); o = { cen: clamp(rd, 0, 10), pxml: 95, dir: 1, men: rd + par * 0.05, ticks: 'sero', r: 4 }; }
  else { const rd = buretReading(t); o = { cen: clamp(rd + par * 0.06, 0, 50), pxml: 110, dir: 1, men: t.V > 0.3 ? rd + par * 0.06 : 99, ticks: 'buret', r: 5.6 }; }
  const top = Y + 30, bot = Y + ZH - 40, mid = (top + bot) / 2, cx = X + 74, tw = 46;
  const yv = v => mid + (v - o.cen) * o.pxml * o.dir;
  c.save(); c.beginPath(); c.rect(X + 4, top, ZW - 8, bot - top); c.clip();
  c.fillStyle = 'rgba(215,235,248,.45)'; c.fillRect(cx - tw / 2, top, tw, bot - top);
  if (t.type === 'buret' && t.card) { const my = yv(o.men); c.fillStyle = '#fff'; c.fillRect(cx - tw / 2, my - 40, tw, 60); c.fillStyle = '#000'; c.fillRect(cx - tw / 2, my + 9, tw, 12); }
  let my = yv(o.men); const off = my < top - 5 ? 'up' : my > bot + 5 ? 'down' : null; my = clamp(my, top - 12, bot + 20);
  const col = colorOf(t); c.fillStyle = mix(col, '#9cc7e6', .25); c.globalAlpha = .9; c.beginPath(); c.moveTo(cx - tw / 2, my - 9); c.quadraticCurveTo(cx, my + 9, cx + tw / 2, my - 9); c.lineTo(cx + tw / 2, bot + 30); c.lineTo(cx - tw / 2, bot + 30); c.closePath(); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = t.card ? '#000' : '#203445'; c.lineWidth = t.card ? 2.4 : 1.6; c.beginPath(); c.moveTo(cx - tw / 2, my - 9); c.quadraticCurveTo(cx, my + 9, cx + tw / 2, my - 9); c.stroke();
  c.strokeStyle = '#13202b';
  if (o.ticks) { const span = (bot - top) / 2 / o.pxml + 0.3, lim = o.ticks === 'buret' ? 50 : 10;
    for (let k = Math.ceil((o.cen - span) * 10); k <= Math.floor((o.cen + span) * 10); k++) { const v = k / 10; if (v < 0 || v > lim) continue; const yy = yv(v); const maj = k % 10 === 0, half = k % 5 === 0; c.lineWidth = maj ? 1.4 : 1; c.beginPath(); c.moveTo(cx - tw / 2, yy); c.lineTo(cx - tw / 2 + (maj ? tw : half ? tw * 0.62 : tw * 0.4), yy); c.stroke(); if (maj) label(c, String(Math.round(v)), cx + tw / 2 + 8, yy + 5, { a: 'left', s: 14, w: 600, c: '#13202b' }); } }
  if (o.mark != null) { const yy = yv(o.mark); c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx - tw / 2 - 6, yy); c.lineTo(cx + tw / 2 + 6, yy); c.stroke(); label(c, 'mark', cx + tw / 2 + 10, yy + 4, { a: 'left', s: 12, c: '#13202b' }); }
  c.strokeStyle = '#7da3bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - tw / 2, top); c.lineTo(cx - tw / 2, bot); c.moveTo(cx + tw / 2, top); c.lineTo(cx + tw / 2, bot); c.stroke();
  const ey = eye ? my : mid - 95; c.strokeStyle = '#ad1868'; c.setLineDash([4, 3]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(X + ZW - 20, ey); c.lineTo(cx, my); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#13202b'; c.beginPath(); c.ellipse(X + ZW - 16, ey, 8, 5, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(X + ZW - 16, ey, 2.5, 0, 7); c.fill();
  c.restore();
  if (off) label(c, off === 'up' ? '▲ level is above this view' : '▼ level is below this view', X + 12, off === 'up' ? top + 16 : bot - 6, { a: 'left', s: 12, c: '#5a6875' });
  label(c, eye ? 'Eye level with the meniscus' : 'Looking down from above', X + 12, Y + ZH - 22, { a: 'left', s: 12, w: 600, c: eye ? '#1b7a4c' : '#94620a' });
  label(c, eye ? '' : 'hold E to bend down', X + 12, Y + ZH - 7, { a: 'left', s: 11, c: '#5a6875' });
}

/* the point liquid or solid would leave from, for the item in your hand */
function aimPoint(w, s) {
  if (!s) return null;
  if (['beaker', 'bottle', 'erlen', 'vflask', 'vial'].includes(s.type) && s.V > s.film + 0.01 && !(s.type === 'vflask' && s.stoppered)) { const sp = lipOf(s); return { pt: { x: sp.x - 6, y: sp.y + 3 }, src: s, verb: 'pours' }; }
  if (s.type === 'wash') { const sp = spoutOf(s); return { pt: { x: sp.x, y: sp.y + 2 }, src: s, verb: 'squirts' }; }
  if (s.type === 'vpipet' || s.type === 'spipet') { if (s.V < 0.05 || s.sub) return null; return { pt: { x: s.x, y: s.y + 1 }, src: s, verb: 'drains' }; }
  if (s.type === 'pasteur' || s.type === 'indic') return { pt: { x: s.x, y: s.y + 2 }, src: s, verb: 'drops' };
  if (s.type === 'spatula' && s.load > 0) return { pt: { x: s.x - 40, y: s.y }, src: s, verb: 'taps' };
  if (s.type === 'boat' && s.solid > 0) return { pt: lipOf(s), src: s, verb: 'tips' };
  if (s.type === 'buret') return { pt: { x: s.x, y: s.y + 2 }, src: s, verb: 'drips' };
  return null;
}

/* one plain sentence about what you are holding */
function statusLine(w) {
  const s = w.sel && w.sel.type === 'bulb' && w.sel.parent ? w.sel.parent : w.sel; const parts = [];
  const p = w.hand;
  if (p && (s === p || (s && s.type === 'bulb' && s.parent === p))) { const b = bulbOf(w, p); parts.push(p.label); parts.push(b ? `bulb on (${Math.round(b.sq * 100)}% squeezed)` : p.finger ? 'finger on top' : p.V > 0.15 ? 'top open, draining' : 'top open');
    parts.push(p.sub ? `tip in the ${nm(p.sub)}` : p.touch ? `tip on the ${nm(p.touch)} wall` : ''); if (p.hang > 0) parts.push('a drop is hanging on the tip'); }
  else if (s) { parts.push(s.label || s.type);
    if (s.type === 'buret') { parts.push(s.stop > 0 ? `stopcock ${Math.round(s.stop * 100)}% open` : 'stopcock closed'); if (s.air > 0) parts.push('air bubble in the tip'); if (s.hang > 0) parts.push('drop hanging on the tip'); }
    else if (s.type === 'vflask') parts.push(s.stoppered ? `stoppered, inverted ${s.inv || 0}×` : 'no stopper');
    else if (s.type === 'bulb') parts.push(`${Math.round((s.sq || 0) * 100)}% squeezed`);
    else if (s.type === 'balance') parts.push(s.res === 4 ? (s.doorsOpen ? 'doors open' : 'doors closed') + (s.stable ? ', reading stable' : ', settling') : 'top-loading');
    else if (isCont(s) && s.V > 0.05 && s.type !== 'bottle') parts.push(describe(s) + (s.T > 27 ? `, warm (${Math.round(s.T)} °C)` : '') + (s.solid > 0.001 ? ', solid still undissolved' : ''));
    if (s.type === 'erlen' && s.indDrops) parts.push(`${s.indDrops} drops indicator`); }
  if (w.statusAim) parts.push(w.statusAim);
  const k = keysFor(w, s); return parts.filter(Boolean).join(' · ') + (k ? '      ' + k : '');
}
/* tilted vessel: the glass rotates but the liquid surface stays level and rises to the lip */
function drawTiltedLiquid(c, it, inner) {
  if (it.V - (it.film || 0) < 0.03) return; // only a wet film left on the walls: nothing pooled to draw
  // drawn inside the glass's rotated frame; undo the rotation so the surface is level in the room
  const pv = pivotOf(it), ang = tiltAngle(it), lip = lipOf(it);
  const surf = surfaceY(it);
  c.save(); c.clip(inner);
  c.translate(pv.x, pv.y); c.rotate(-ang); c.translate(-pv.x, -pv.y);
  c.fillStyle = colorOf(it); c.globalAlpha = .88; c.fillRect(it.x - 400, surf, 800, 600);
  c.globalAlpha = 1; c.strokeStyle = 'rgba(40,70,95,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(it.x - 400, surf); c.lineTo(it.x + 400, surf); c.stroke();
  c.restore();
}

/* only the keys that do something with what you are holding */
function keysFor(w, s) {
  if (window.TOUCH) return s ? '' : 'Drag anything to pick it up';
  if (!s) return 'Drag anything to pick it up · Q close-up';
  const t = s.type === 'bulb' && s.parent ? s.parent.type : s.type;
  const map = {
    vpipet: 'S squeeze · W release · F finger · D drop · R roll · E eye level', spipet: 'S squeeze · W release · F finger · D drop · R roll · E eye level',
    bulb: 'S squeeze · drop it on a pipet top', beaker: 'lift + Space pour · hold S to stir', bottle: 'lift + Space pour', erlen: 'lift + Space pour · shake to swirl',
    vflask: 'stopper on, then Shift+I = invert holding the stopper (×20)', vial: 'Space pour · C cap · I invert', wash: 'Space squirt · D small squirt', pasteur: 'W fill · D drop', indic: 'D one drop',
    buret: '↑↓ stopcock · 0 close · D drop · Shift+D half drop · R roll · B card · E eye level', balance: 'T tare · O doors', spatula: 'Space scoop / tap off',
    boat: 'lift + Space tip out', hotplate: 'P on/off', stirrer: 'M on/off · [ ] speed', funnel: 'drop it into a buret or flask', stopper: 'drop it on the flask', rod: 'drop into a beaker, then hold S (or wiggle it) to stir' };
  return map[t] || '';
}
