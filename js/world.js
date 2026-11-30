/* world.js — the bench, its items, and the physics of liquids moving between them.
   A liquid is {V mL, n:{a: mol HCl, b: mol NaOH, k: mol KHP, d: mol dye, ind: indicator}, T °C}.
   Every transfer moves a well-mixed share of all of it, so dilution and loss happen on their own. */
'use strict';
const WW = 1600, WH = 900, BENCH = 800;
const MW_KHP = 204.22;
const BULB_CAP = 40;              // mL of suction from a fully squeezed bulb
const DROP_P = 0.025, DROP_B = 0.05, HANG_MAX_P = 0.035, HANG_MAX_B = 0.05;
const BETA = 3.0e-4;              // thermal expansion of dilute aqueous solution, 1/K

/* ---------- liquid algebra ---------- */
const Liq = (V = 0, n = {}, T = 20) => ({ V, n: { ...n }, T });
function takeFrom(src, dv) { // remove dv mL, return it as a liquid
  dv = Math.min(dv, src.V); if (dv <= 0) return Liq(0, {}, src.T);
  const f = src.V > 0 ? dv / src.V : 0, out = Liq(dv, {}, src.T);
  for (const k in src.n) { const m = src.n[k] * f; src.n[k] -= m; out.n[k] = m; }
  src.V -= dv; if (src.V < 1e-12) src.V = 0; return out;
}
function pourInto(dst, liq) {
  if (!liq || liq.V <= 0) return 0;
  const tot = dst.V + liq.V; dst.T = tot > 0 ? (dst.T * dst.V + liq.T * liq.V) / tot : liq.T;
  for (const k in liq.n) dst.n[k] = (dst.n[k] || 0) + liq.n[k];
  dst.V = tot; return liq.V;
}
const conc = (o, k) => (o.V > 1e-9 ? (o.n[k] || 0) / (o.V / 1000) : 0);
const vDisp = o => o.V * (1 + BETA * ((o.T ?? 20) - 20));   // volume you see (warm liquid is bigger)

/* ---------- item definitions ---------- */
const DEF = {
  beaker:   { cont: true, rests: true, film: 0.7, pour: 16, mass: 48 },
  bottle:   { cont: true, rests: true, film: 1, pour: 18, mass: 320 },
  erlen:    { cont: true, rests: true, film: 0.5, pour: 12, mass: 110 },
  vflask:   { cont: true, rests: true, film: 0.5, pour: 7, mass: 75 },
  vial:     { cont: true, rests: true, film: 0.15, pour: 3, mass: 12 },
  vpipet:   { cont: true, pipet: true, film: 0.10 },
  spipet:   { cont: true, pipet: true, film: 0.02 },
  pasteur:  { cont: true, film: 0.02 },
  buret:    { cont: true, fixed: true, film: 0.3 },
  funnel:   { cont: true, film: 0.12, attach: true },
  bulb:     { attach: true },
  stopper:  { attach: true, rests: true },
  rod:      { attach: true, rests: true },
  wash:     { rests: true },
  indic:    {},
  boat:     { rests: true, mass: 1.8512 },
  spatula:  {},
  jar:      { rests: true },
  balance:  { fixed: true },
  hotplate: { fixed: true },
  stirrer:  { fixed: true },
  card:     {}
};

function newWorld(task, mode) {
  const w = { task, mode, items: [], t: 0, keys: {}, sel: null, held: null, hand: null, ptr: { x: 0, y: 0, vx: 0, vy: 0 },
    flags: { spill: 0, spillEvents: [] }, log: [], events: [], streams: [], hl: [], drops: [], stats: {}, notebook: {}, cam: { x: WW / 2, y: 420, z: 1, tz: 1, focus: false }, fast: 1 };
  WORLD = w; task.setup(w); return w;
}
let WORLD = null;
let ZC = 0;
function spawn(w, type, o) {
  const d = DEF[type] || {};
  const it = Object.assign({ id: type + (++ZC), type, x: 0, y: BENCH, z: ZC, parent: null, ...Liq(), film: d.film || 0 }, o);
  if (o && o.n) it.n = { ...o.n };
  if (it.shape) it.S = SHAPES[it.shape];
  if (d.cont && it.T == null) it.T = 20;
  w.items.push(it); return it;
}
const find = (w, pred) => w.items.find(pred);
const kids = (w, it) => w.items.filter(c => c.parent === it);
function moveTree(w, it, dx, dy) { it.x += dx; it.y += dy; for (const c of kids(w, it)) moveTree(w, c, dx, dy); }
const isCont = it => !!(DEF[it.type] && DEF[it.type].cont && it.S);
const nm = it => (it ? it.label || it.type : 'the bench');
const bulbOf = (w, p) => find(w, b => b.type === 'bulb' && b.parent === p);

/* ---------- geometry ---------- */
const levelH = it => it.S.h(vDisp(it));
const levelY = it => it.y - levelH(it);
function insideAt(it, pt) { // inside the glass of container `it` at point pt?
  if (!isCont(it) || it.tilt > 0.5) return false;
  const h = it.y - pt.y; if (h < 0 || h > it.S.H) return false;
  return Math.abs(pt.x - it.x) < it.S.r(h);
}
function wallTouch(w, pt, except) { // is pt resting against an inside wall?
  for (const it of w.items) { if (it === except || !isCont(it) || DEF[it.type].pipet || it.type === 'buret' || it.type === 'pasteur') continue;
    const h = it.y - pt.y; if (h < 2 || h > it.S.H) continue; const r = it.S.r(h); const dx = Math.abs(pt.x - it.x);
    if (dx < r + 1.5 && dx > r - 4.5) return it; }
  return null;
}
function liquidAt(w, pt, except) {
  let best = null;
  for (const it of w.items) { if (it === except || !isCont(it) || DEF[it.type].pipet || it.type === 'pasteur' || it.type === 'buret') continue;
    if (it.V > 0.005 && insideAt(it, pt) && it.y - pt.y < levelH(it) && (!best || it.z > best.z)) best = it; }
  return best;
}
/* where does liquid leaving point pt end up? */
function receiverAt(w, pt, except) {
  const sub = liquidAt(w, pt, except); if (sub) return { it: sub };
  for (const f of w.items) if (f.type === 'funnel' && f.parent && f !== except) { const top = f.y - f.S.H; if (pt.y < f.y && pt.y > top - 260 && Math.abs(pt.x - f.x) < f.S.r(f.S.H) - 1) return { it: f.parent, via: f }; }
  let inside = null, above = null, miss = null;
  for (const it of w.items) {
    if (it === except || !isCont(it) || DEF[it.type].pipet || it.type === 'pasteur' || it.type === 'funnel' || it.tilt > 0.5) continue;
    const h = it.y - pt.y, dx = Math.abs(pt.x - it.x);
    if (h >= 0 && h <= it.S.H) { if (it.type !== 'buret' && dx < it.S.r(h) && (!inside || it.z > inside.z)) inside = it; }
    else if (h > it.S.H && h < it.S.H + 300) {
      const mouth = it.S.r(it.S.H);
      let widest = 0; for (const p of it.S.pts) widest = Math.max(widest, p[1]);
      if (dx < mouth) { if (!above || it.y - it.S.H < above.y - above.S.H) above = it; }
      else if (dx < widest + 3 && !miss) miss = it;
    }
  }
  if (inside) return { it: inside };
  if (above) return { it: above };
  if (miss) return { it: null, miss };
  return { it: null };
}
/* move dv mL from src out of point pt. Returns where it went. */
function emit(w, src, dv, pt, why) {
  if (dv <= 0 || src.V <= 0) return { it: null };
  const r = receiverAt(w, pt, src);
  const liq = takeFrom(src, dv);
  const endY = r.via ? r.via.y - r.via.S.H * 0.35 : r.it ? Math.min(levelY(r.it), r.it.y - 3) : BENCH; // a funnel catches the stream in its cone
  w.streams.push({ x: pt.x, y: pt.y, y2: Math.max(pt.y, r.it ? endY : BENCH), col: colorOf(src), bad: !r.it, w: why === 'drop' ? 0 : 1 });
  if (r.it) {
    if (r.via && r.via.V < r.via.film) { const keep = takeFrom(liq, Math.min(liq.V * .4, r.via.film - r.via.V)); pourInto(r.via, keep); }
    pourInto(r.it, liq); w.hl.push(r.it); onReceive(w, r.it, liq, src);
  } else { w.flags.spill += liq.V; spillNote(w, src, liq.V, r.miss); }
  flow(w, src, r.it, liq.V, why);
  return r;
}
function spillNote(w, src, v, miss) { const last = w.flags.spillEvents[w.flags.spillEvents.length - 1]; if (last && w.t - last.t < 1.5 && last.src === nm(src)) { last.v += v; last.t = w.t; } else w.flags.spillEvents.push({ t: w.t, src: nm(src), v, miss: miss ? nm(miss) : null }); }
function onReceive(w, it, liq, src) {
  if (src && (src.type === 'vpipet' || src.type === 'spipet') && it.role === 'target' && liq.V > 0) {
    if (src.cAt == null) { src.cAt = conc(src, w.analyte || 'a'); src.setV = src.V + liq.V; src.eyeSetAt = src.eyeAtSet; src.hangIntoTarget = (src.hang || 0) > 0; }
    if (it.pipC == null) { it.pipC = conc(src, w.analyte || 'a'); it.pipSetV = src.V + liq.V; it.pipEye = src.eyeAtSet; it.pipHang = (src.hang || 0) > 0; it.pip = src; }
    it.fromPipet = (it.fromPipet || 0) + liq.V; }
  if (it.stock && src && src.type !== 'bottle') { w.flags.stockContam = true; COACH.fire(w, 'stockContam', { src }); }
  if (it.type === 'buret') {
    if (it.stop > 0 && src && src.type !== 'buret') w.flags.fillOpen = true;
    if (it.wasEmpty && it.V > BURET.V50 + 1) { it.wasEmpty = false; it.air = 0.12; it.airT = w.t; it.bubbleAt = rand(1.2, 3.5); it.fastT = 0; it.flowed = 0; }
    if (it.upper && it.upper.V > 0 && levelH(it) > it.upperAt) pourInto(it, takeFrom(it.upper, it.upper.V));
    if (vDisp(it) > it.S.cap) { const over = takeFrom(it, it.V - it.S.cap); w.flags.spill += over.V; COACH.fire(w, 'buretOverflow'); }
  }
  if (it.type === 'erlen' && src && src.type === 'buret') { it.flash = Math.min(1, (it.flash || 0) + liq.V * 6); if (!(it.stir > 0) && !(it.swirl > 0)) it.unmixedAdd = (it.unmixedAdd || 0) + liq.V; if ((it.stir || 0) > 0.75) { const sp = takeFrom(it, liq.V * 0.03); it.wall = it.wall || Liq(); pourInto(it.wall, sp); } }
  if (it.type === 'vflask') { if (Math.abs(vDisp(it) - it.markV) < 0.6) { it.lastDropEye = !!(w.keys.KeyE || (w.lastEye != null && w.t - w.lastEye < 2.5)); it.lastDropFlat = Math.abs(it.y - BENCH) < 1 && w.held !== it; it.filledWarmT = it.T; } if (vDisp(it) > it.markV + 0.03 && !it.overMark) { it.overMark = true; COACH.fire(w, 'overMark', { it }); } it.mixed = 0; }
  if (vDisp(it) > it.S.cap + 0.01 && it.type !== 'buret') { const over = takeFrom(it, it.V - it.S.cap); w.flags.spill += over.V; }
}
/* group continuous transfers into one readable log line */
function flow(w, src, dst, v, why) {
  const key = (why || 'move') + '|' + nm(src) + '|' + nm(dst);
  if (w.flow && w.flow.key !== key) flushFlow(w);
  if (!w.flow) w.flow = { key, why: why || 'move', src, dst, v: 0 };
  w.flow.v += v; w.flow.t = w.t;
}
function flushFlow(w) {
  const f = w.flow; if (!f) return; w.flow = null; if (f.v < 0.004) return;
  const v = f.v < 0.995 ? f.v.toFixed(2) : f.v.toFixed(1);
  const verbs = { pour: 'Poured', drain: 'Drained', squeeze: 'Pushed out', drop: 'Released', draw: 'Drew up', squirt: 'Squirted', buret: 'Delivered', tail: 'Drained the last of', dropper: 'Dropped' };
  if (f.why === 'draw') logw(w, `Drew ${v} mL of ${describe(f.dst)} up into the ${nm(f.dst)}.`);
  else logw(w, `${verbs[f.why] || 'Moved'} ${v} mL from the ${nm(f.src)} ${f.dst ? 'into the ' + nm(f.dst) : 'onto the bench (spilled)'}.`, f.dst ? '' : 'bad');
}
function logw(w, text, kind = '') { w.log.unshift({ t: w.t, text, kind }); if (w.log.length > 80) w.log.pop(); if (UI.onLog) UI.onLog(); }
function describe(it) {
  if (!it || it.V < 0.01) return 'nothing';
  const a = conc(it, 'a'), b = conc(it, 'b'), k = conc(it, 'k'), d = conc(it, 'd');
  if (a > 1e-4 && b > 1e-4) return 'acid–base mixture';
  if (a > 1e-4) return 'HCl solution'; if (b > 1e-4) return 'NaOH solution'; if (k > 1e-4) return 'KHP solution'; if (d > 1e-8) return 'dye solution'; return 'water';
}
function colorOf(it) { const d = conc(it, 'd'); if (d > 0) return mix(COL.water, COL.dye, clamp(0.25 + d / 3.2e-5 * 0.75, 0, 1)); return COL.water; }

/* ---------- per-frame physics ---------- */
function tick(w, dt) {
  w.t += dt; w.streams = []; w.hl = [];
  if (w.flow && w.t - w.flow.t > 0.35) flushFlow(w);
  for (const it of w.items) {
    switch (it.type) {
      case 'vpipet': case 'spipet': tickPipet(w, it, dt); break;
      case 'buret': tickBuret(w, it, dt); break;
      case 'erlen': tickErlen(w, it, dt); break;
      case 'beaker': tickBeaker(w, it, dt); break;
      case 'vflask': case 'vial': coolTo(it, dt); if (it.solid > 0 && it.V > 10) { const d = Math.min(it.solid, (it.flip > 0 ? 0.05 : 0.004) * dt * 30); it.solid -= d; it.n.k = (it.n.k || 0) + d / MW_KHP; } break;
      case 'balance': tickBalance(w, it, dt); break;
      case 'funnel': if (it.parent && it.V > 0) { const d = takeFrom(it, Math.min(it.V, 0.008 * dt)); pourInto(it.parent, d); if (it.parent.type === 'buret' && w.nb && Object.values(w.nb).some(r => r && r.snap)) it.parent.funnelDrip = (it.parent.funnelDrip || 0) + d.V; } break;
    }
  }
  tickHands(w, dt);
  for (const d of w.drops) { d.vy += 900 * dt; d.y += d.vy * dt; } w.drops = w.drops.filter(d => d.y < d.y2);
  COACH.tick(w, dt);
}
function coolTo(it, dt) { if (it.V > 0 && it.T > 20.05 && !it.onHot) it.T += (20 - it.T) * dt / 30; }
function dropFx(w, x, y, y2, col) { w.drops.push({ x, y, y2, vy: 60, col }); }

/* ---- pipets: bulb suction, finger seal, gravity drain, hanging drops, calibrated tip ---- */
function tickPipet(w, p, dt) {
  const bulb = bulbOf(w, p), inHand = w.hand === p, K = w.keys, S = p.S;
  const tip = { x: p.x, y: p.y };
  p.finger = inHand && (K.KeyF || K.KeyD) && !bulb; // D = ease the finger: implies the finger is on
  p.sub = liquidAt(w, tip, p);
  p.touch = p.sub ? null : wallTouch(w, tip, p);
  const vol = p.type === 'vpipet';
  const markV = vol ? 25.10 : null;
  // a hanging drop goes wherever the tip touches or dips
  if (p.hang > 0 && (p.touch || p.sub)) { const tgt = p.touch || p.sub; pourInto(tgt, takeFrom(p.hangL, p.hangL.V)); p.hang = 0; flow(w, p, tgt, 0.0001, 'drop'); w.hl.push(tgt); COACH.fire(w, 'hangRemoved', { p, tgt }); }
  if (bulb) {
    // press-time ramp: a tap is a gentle nudge, holding speeds up (like easing pressure on a real bulb)
    const pressing = inHand && (K.KeyW || K.KeyS); bulb.pressT = pressing ? (bulb.pressT || 0) + dt : 0; const ramp = clamp(0.06 + bulb.pressT * bulb.pressT * 2.5, 0.06, 1);
    if (inHand && K.KeyW && bulb.sq > 0) { // release the bulb: suction
      const d = Math.min(bulb.sq, 0.16 * dt * ramp); bulb.sq -= d; let want = d * BULB_CAP;
      if (p.sub) { const got = takeFrom(p.sub, Math.min(want, p.sub.V)); pourInto(p, got); flow(w, p.sub, p, got.V, 'draw'); w.hl.push(p.sub); p.drained = false; p.tailDone = false; p.blownNow = false; COACH.fire(w, 'draw', { p, src: p.sub, v: got.V }); if (p.upper && p.upper.V > 0 && levelH(p) > p.upperAt) pourInto(p, takeFrom(p.upper, p.upper.V)); }
      else if (p.V > 0.2) COACH.fire(w, 'airDrawn', { p });
      if (p.V > S.cap) { takeFrom(p, p.V - S.cap); p.flood = true; COACH.fire(w, 'flood', { p }); }
    }
    if (inHand && K.KeyS && bulb.sq < 1) { // squeeze: push liquid (or air) out
      const d = Math.min(1 - bulb.sq, 0.5 * dt * ramp); bulb.sq += d; const push = d * BULB_CAP * 0.6;
      const floor = vol ? 0.01 : 0.0;
      if (p.V > floor + 1e-6) { const was = p.drained; const r = emit(w, p, Math.min(push, p.V - floor), tip, 'squeeze'); if (was && r.it && !p.blownNow) { p.blownNow = true; if (r.it.role === 'target') p.blown = true; COACH.fire(w, 'blowOut', { p, tgt: r.it }); } if (p.V <= floor + 1e-6) p.drained = true; }
      else if (p.sub) COACH.fire(w, 'bubbles', { p });
    }
    return;
  }
  if (p.finger) {
    if (K.KeyD) { p.dripT = (p.dripT || 0) + dt; if (p.dripT > 0.5) { p.dripT = 0; pipetDrop(w, p); } } else p.dripT = 0;
    return;
  }
  // open top: gravity drain
  const stopAt = vol ? 0.14 : 0.06;          // main flow stops here; volumetric then drains a thin tail if held on a wall
  if (p.V > stopAt + 1e-6) {
    const head = Math.max(10, levelH(p));
    const rate = (vol ? 0.06 : 0.05) * Math.sqrt(head) * (p.sub ? 0.7 : 1);
    const dv = Math.min(p.V - stopAt, rate * dt);
    if (markV && Math.abs(p.V - markV) < 0.6) { const dest = p.touch || p.sub || receiverAt(w, tip, p).it; if (!dest || dest.role !== 'target') p.eyeAtSet = !!K.KeyE; }
    if (p.touch || p.sub) { const tgt = p.touch || p.sub; pourInto(tgt, takeFrom(p, dv)); flow(w, p, tgt, dv, 'drain'); w.hl.push(tgt); onReceive(w, tgt, { V: dv }, p); w.streams.push({ x: p.x, y: p.y, y2: p.y + 2, col: colorOf(p), w: 0 }); }
    else emit(w, p, dv, tip, 'drain');
    p.drained = false; p.wasOpenDrain = true;
    if (p.V <= stopAt + 1e-6) { p.drained = true; p.holdT = 0; if (!p.touch && !p.sub) { p.hangL = p.hangL || Liq(); pourInto(p.hangL, takeFrom(p, Math.min(0.03, p.V))); p.hang = p.hangL.V; } COACH.fire(w, 'drained', { p, dest: p.touch || p.sub || receiverAt(w, tip, p).it }); }
  } else if (vol && p.drained && p.V > 0.1005) { // tail: only drains while the tip rests on a wall
    if (p.touch) { const dv = (p.V - 0.10) * Math.min(1, dt / 3.5); pourInto(p.touch, takeFrom(p, dv)); flow(w, p, p.touch, dv, 'tail'); p.holdT = (p.holdT || 0) + dt; if (p.holdT > 10 && !p.tailDone) { p.tailDone = true; COACH.fire(w, 'held10', { p }); } }
  }
}
function pipetDrop(w, p) { // finger eased: one drop leaves the tip
  if (p.V <= (p.type === 'vpipet' ? 0.14 : 0.06)) return;
  const tip = { x: p.x, y: p.y };
  if (p.type === 'vpipet' && Math.abs(p.V - 25.10) < 0.6) p.eyeAtSet = !!w.keys.KeyE;
  if (p.sub || p.touch) { const tgt = p.sub || p.touch; pourInto(tgt, takeFrom(p, DROP_P)); flow(w, p, tgt, DROP_P, 'drop'); w.hl.push(tgt); }
  else { p.hangL = p.hangL || Liq(); pourInto(p.hangL, takeFrom(p, DROP_P)); p.hang = p.hangL.V;
    if (p.hang > HANG_MAX_P) { const r = receiverAt(w, tip, p); const drop = takeFrom(p.hangL, p.hangL.V); p.hang = 0; dropFx(w, tip.x, tip.y, r.it ? levelY(r.it) : BENCH, colorOf(p)); if (r.it) { pourInto(r.it, drop); onReceive(w, r.it, drop, p); flow(w, p, r.it, drop.V, 'drop'); } else { w.flags.spill += drop.V; spillNote(w, p, drop.V); flow(w, p, null, drop.V, 'drop'); } } }
  w.stats.drops = (w.stats.drops || 0) + 1;
}

/* ---- buret: stopcock, drops vs stream, air bubble, hanging drop, funnel drip ---- */
function tickBuret(w, b, dt) {
  if (b.V < BURET.V50 * 0.6) b.wasEmpty = true;
  const tip = { x: b.x, y: b.y };
  b.touch = wallTouch(w, tip, b);
  if (b.hang > 0 && b.touch) { pourInto(b.touch, takeFrom(b.hangL, b.hangL.V)); b.hang = 0; w.hl.push(b.touch); COACH.fire(w, 'buretHangRemoved', { tgt: b.touch }); }
  const head = Math.max(5, levelH(b));
  let q = 1.6 * b.stop * b.stop * Math.sqrt(head / 600);
  if (b.V <= 0.02) q = 0;
  if (b.rolling) q = 0;
  b.q = q;
  if (q > 0) {
    let dv = Math.min(b.V - 0.0, q * dt);
    if (b.air > 0) { b.flowed = (b.flowed || 0) + dv; if (b.stop > 0.8) b.fastT = (b.fastT || 0) + dt;
      if (b.fastT > 0.4 || b.flowed > b.bubbleAt) { const late = !(b.fastT > 0.4) && initRead(w, b.airT); b.air = 0; COACH.fire(w, late ? 'bubbleLate' : 'bubbleCleared'); } }
    if (q < 0.3) { // forms drops
      b.hangL = b.hangL || Liq(); pourInto(b.hangL, takeFrom(b, dv)); b.hang = b.hangL.V;
      if (b.touch) { pourInto(b.touch, takeFrom(b.hangL, b.hangL.V)); b.hang = 0; flow(w, b, b.touch, dv, 'buret'); onReceive(w, b.touch, { V: dv }, b); if (b.touch.type === 'erlen') COACH.fire(w, 'titrantIn', { e: b.touch, v: dv, q }); }
      else if (b.hang >= HANG_MAX_B) buretDropFalls(w, b);
    } else { if (b.hang > 0) buretDropFalls(w, b); const r = emit(w, b, dv, tip, 'buret'); if (r.it && r.it.type === 'erlen') COACH.fire(w, 'titrantIn', { e: r.it, v: dv, q }); }
  }
  if (b.stop === 0 && b.lastStop > 0) b.closedAt = w.t;
  b.lastStop = b.stop;
}
function buretDropFalls(w, b) {
  const r = receiverAt(w, { x: b.x, y: b.y + 1 }, b); const d = takeFrom(b.hangL, b.hangL.V); b.hang = 0;
  dropFx(w, b.x, b.y, r.it ? levelY(r.it) : BENCH, colorOf(b));
  if (r.it) { pourInto(r.it, d); onReceive(w, r.it, d, b); flow(w, b, r.it, d.V, 'buret'); w.hl.push(r.it); if (r.it.type === 'erlen') COACH.fire(w, 'titrantIn', { e: r.it, v: d.V, q: 0.05 }); }
  else { w.flags.spill += d.V; spillNote(w, b, d.V); }
}
/* an initial buret reading has been recorded (since time t) = a real trial is under way */
function initRead(w, t = -1) { return !!w.nb && Object.values(w.nb).some(r => r && r.snap && /initial/i.test(r.label) && r.snap.t >= t); }
const buretReading = b => buretReadingOf(b.V + (b.air || 0));

/* ---- Erlenmeyer: stirring, local colour, phenolphthalein, CO2 fade ---- */
function phOf(it) {
  const V = it.V / 1000; if (V <= 0) return 7;
  const ex = (it.n.b || 0) - (it.n.a || 0) - (it.n.k || 0);
  if (Math.abs(ex) / V < 1e-7) return 7;
  return ex > 0 ? 14 + Math.log10(ex / V) : -Math.log10(-ex / V);
}
function pinkOf(it) { if (!(it.n.ind > 0)) return 0; const f = 1 / (1 + Math.pow(10, 9.3 - phOf(it))); return clamp(0.95 * Math.pow(f, 1.4) * Math.min(1, 0.5 + it.n.ind / 4), 0, 0.95); }
function tickErlen(w, e, dt) {
  const st = find(w, s => s.type === 'stirrer' && Math.abs(s.x - e.x) < 70 && Math.abs(e.y - (s.y - s.h)) < 4);
  e.stir = st && st.on ? st.speed : 0;
  e.swirl = Math.max(0, (e.swirl || 0) - dt);
  const mixRate = e.stir > 0 ? 1.5 + 4 * e.stir : e.swirl > 0 ? 3 : 0.15;
  e.flash = Math.max(0, (e.flash || 0) - dt * mixRate * 0.6);
  // CO2 from the air slowly eats a faint excess of base
  const ex = (e.n.b || 0) - (e.n.a || 0) - (e.n.k || 0);
  if (ex > 0) { e.n.a = (e.n.a || 0) + Math.min(ex, 1.6e-8 * dt); }
  e.pink = pinkOf(e);
  coolTo(e, dt);
}
/* ---- beaker: dissolving solid, hot plate ---- */
function tickBeaker(w, bk, dt) {
  const hp = find(w, h => h.type === 'hotplate' && Math.abs(h.x - bk.x) < 70 && Math.abs(bk.y - (h.y - h.h)) < 4);
  bk.onHot = !!(hp && hp.on);
  if (bk.onHot && bk.V > 0) bk.T = Math.min(75, bk.T + dt * 1.2); else coolTo(bk, dt);
  bk.stirT = Math.max(0, (bk.stirT || 0) - dt);
  const sl = w.sel; // hold S (Stir) with the beaker, or with a stirring rod that is in it
  if (w.keys.KeyS && sl && (sl === bk || (sl.type === 'rod' && (sl.parent === bk || insideAt(bk, { x: sl.x, y: sl.y - 4 }))))) { bk.stirT = 0.4; bk.stirring = true; } else bk.stirring = false;
  if (bk.solid > 0 && bk.V > 8) {
    bk.solid0 = Math.max(bk.solid0 || 0, bk.solid);
    const r = (bk.stirT > 0 ? 0.35 : 0.012) * (bk.T > 40 ? 2.5 : 1);
    const d = Math.min(bk.solid, r * dt); bk.solid -= d; bk.n.k = (bk.n.k || 0) + d / MW_KHP;
    const pct = Math.floor((1 - bk.solid / bk.solid0) * 4) * 25; if (pct > (bk.pctLog || 0) && pct < 100) { bk.pctLog = pct; logw(w, `Dissolving: about ${pct}% of the solid has dissolved${bk.stirT > 0 ? '' : ' (stir to speed it up: hold S with the rod in the beaker)'}.`); }
    if (bk.solid < 1e-5) { bk.solid = 0; bk.pctLog = 0; bk.solid0 = 0; logw(w, 'All the solid has dissolved.'); COACH.fire(w, 'dissolved', { bk }); }
  }
}
/* ---- balances ---- */
function panMass(w, bal) { let m = 0; for (const it of w.items) if (it.onPan === bal) m += massOf(w, it); return m; }
function massOf(w, it) { let m = (it.mass || 0) + (it.solid || 0) + (it.oil || 0) + (it.V || 0) * 1.0; for (const c of kids(w, it)) m += massOf(w, c); return m; }
function tickBalance(w, bal, dt) {
  const target = panMass(w, bal) - (bal.tare || 0);
  bal.noise = bal.doorsOpen ? clamp((bal.noise || 0) + rand(-1, 1) * 0.004 * dt * 10, -0.0012, 0.0012) : (bal.noise || 0) * Math.exp(-dt / 0.25);
  const want = target + (bal.res === 4 ? bal.noise : 0);
  bal.disp = bal.disp == null ? want : bal.disp + (want - bal.disp) * Math.min(1, dt / 0.2);
  const shown = bal.disp.toFixed(bal.res);
  if (shown !== bal.lastShown) { bal.lastShown = shown; bal.stableSince = w.t; }
  bal.stable = w.t - (bal.stableSince || 0) > 2;
}
const balanceText = bal => (bal.disp == null ? 0 : bal.disp).toFixed(bal.res);

/* ---- continuous hand actions: pouring, squirting, tapping solid ---- */
function tickHands(w, dt) {
  const s = w.sel, K = w.keys;
  for (const it of w.items) { const lifted = it.y < BENCH - 3 || w.held === it; const want = it === s && K.Space && lifted && ['beaker', 'bottle', 'erlen', 'vflask', 'vial', 'boat'].includes(it.type) ? 1 : 0; if (it === s && K.Space && !lifted && !it.liftMsg) { it.liftMsg = true; logw(w, 'Lift it off the bench and hold it over a container to pour.', 'warn'); } const flowing = want && it.S && it.tilt > 0.01 && lipOf(it).y - surfaceY(it) > 0.2; it.tiltA = it !== s ? 0 : clamp((it.tiltA || 0) + (want ? dt / (flowing ? 4 : 0.5) : -dt / 0.3), 0, 1); it.tilt = it.tiltA > 0.02 ? it.tiltA : 0; }
  if (!s || !K.Space) return;
  if (['beaker', 'bottle', 'erlen', 'vflask', 'vial'].includes(s.type)) {
    if (s.type === 'vflask' && s.stoppered) return;
    const sp = lipOf(s); const head = sp.y - surfaceY(s); if (head <= 0.2) return; // surface must rise above the lip
    if (s.V > s.film + 0.001) {
      const P = DEF[s.type].pour || 5; const rate = Math.min(P * 2, P * 0.08 * Math.pow(head, 1.5)); // weir flow: Q ∝ head^1.5
      let dv = Math.min(rate * dt, s.V - s.film);
      const r0 = receiverAt(w, { x: sp.x - 6, y: sp.y + 3 }, s);
      const narrow = r0.it && !r0.via && r0.it.S.r(r0.it.S.H) < 16 && r0.it.type !== 'erlen';
      const rod = kids(w, s).some(c => c.type === 'rod');
      if (s.solid > 0) { const carried = s.solid * Math.min(0.5, dv / Math.max(s.V, 1)) * 0.6; s.solid -= carried; if (r0.it) { r0.it.solid = (r0.it.solid || 0) + carried; COACH.fire(w, 'solidPoured', { s, tgt: r0.it }); } }
      if (narrow) { const lost = takeFrom(s, dv * 0.45); w.flags.spill += lost.V; spillNote(w, s, lost.V, r0.it); COACH.fire(w, 'neckMiss', { s, tgt: r0.it }); dv *= 0.55; }
      if (s.type === 'beaker' && !rod && r0.it && (r0.it.type === 'vflask' || r0.via)) { const run = takeFrom(s, dv * 0.03); w.flags.spill += run.V; spillNote(w, s, run.V); COACH.fire(w, 'noRod', { s }); dv *= 0.97; }
      const lip = { x: sp.x - 6, y: sp.y + 3 }; const before = w.streams.length; emit(w, s, dv, lip, 'pour'); if (r0.it) { const pa = w.pourAcc; if (!pa || pa.to !== r0.it || w.t - pa.t > 0.6) w.pourAcc = { to: r0.it, V: 0, t: w.t }; w.pourAcc.V += dv; w.pourAcc.t = w.t; } const st = w.streams[before]; if (st) { st.sx = sp.x; st.sy = sp.y; st.rate = dv / dt; }
    }
  } else if (s.type === 'wash') {
    const sp = spoutOf(s); const dv = 3.0 * dt; squirt(w, s, sp, dv);
  } else if (s.type === 'spatula') {
    const tip = { x: s.x - 40, y: s.y };
    const jar = find(w, j => j.type === 'jar' && Math.abs(tip.x - j.x) < 40 && tip.y > j.y - 70 && tip.y < j.y);
    if (jar && !(s.load > 0.05)) { s.load = rand(0.28, 0.45); logw(w, 'Scooped some KHP onto the spatula.'); K.Space = false; return; }
    if (s.load > 0) { const d = Math.min(s.load, rand(0.25, 0.6) * dt); s.load -= d; const r = solidTarget(w, tip, s);
      if (r) { r.solid = (r.solid || 0) + d; w.hl.push(r); } else { w.flags.solidSpill = (w.flags.solidSpill || 0) + d; COACH.fire(w, 'solidSpill'); } }
  } else if (s.type === 'boat' && s.solid > 0) {
    if (s.tiltA < 0.6) return; const tip = lipOf(s); const r = solidTarget(w, tip, s);
    const d = Math.min(s.solid, 1.5 * dt); const stick = s.stickLeft ?? (s.stickLeft = rand(0.0004, 0.0018));
    const movable = Math.max(0, s.solid - stick); const m = Math.min(d, movable); s.solid -= m;
    if (r) { r.solid = (r.solid || 0) + m; w.hl.push(r); } else if (m > 0) { w.flags.solidSpill = (w.flags.solidSpill || 0) + m; COACH.fire(w, 'solidSpill'); }
  }
}
function solidTarget(w, pt, except) { for (const it of w.items) { if (it === except) continue; if (it.type === 'boat' && Math.abs(pt.x - it.x) < 34 && pt.y < it.y && pt.y > it.y - 140) return it; } const r = receiverAt(w, pt, except); return r.it && (r.it.type === 'beaker' || r.it.type === 'erlen') ? r.it : null; }
function squirt(w, s, sp, dv) {
  const pt = { x: sp.x, y: sp.y + 2 };
  // rinsing a drop off the buret tip
  const b = find(w, b => b.type === 'buret' && b.hang > 0 && Math.abs(pt.x - b.x) < 16 && pt.y < b.y + 4 && pt.y > b.y - 60);
  if (b) { const r = receiverAt(w, { x: b.x, y: b.y + 2 }, b); if (r.it) { pourInto(r.it, takeFrom(b.hangL, b.hangL.V)); b.hang = 0; COACH.fire(w, 'halfDropRinsed', { tgt: r.it }); } }
  const r = receiverAt(w, pt, s);
  w.streams.push({ x: pt.x, y: pt.y, y2: r.it ? Math.min(levelY(r.it), r.it.y - 3) : BENCH, col: COL.water, bad: !r.it, w: 1 });
  if (r.it) { if (r.it.wall && r.it.wall.V > 0) { pourInto(r.it, takeFrom(r.it.wall, r.it.wall.V)); COACH.fire(w, 'wallsRinsed', { e: r.it }); } pourInto(r.it, Liq(dv, {}, 20)); onReceive(w, r.it, { V: dv }, s); w.hl.push(r.it); if (r.it.type === 'erlen') r.it.rinsedWalls = w.t; }
  else { w.flags.spill += dv; spillNote(w, s, dv, r.miss); }
  flow(w, s, r.it, dv, 'squirt');
}
const TILT_MAX = { beaker: 1.75, bottle: 2.2, erlen: 2.1, vflask: 2.3, vial: 2.0, boat: 0.9 };
/* a real pour pivots on the lip, so the stream stays where you aimed it */
function pivotOf(it) { return spoutOf(it); }
function tiltAngle(it) { return -(TILT_MAX[it.type] || 1) * (it.tilt || 0); }
function rotPt(p, c, a) { const dx = p.x - c.x, dy = p.y - c.y; return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) }; }
/* where the lip actually is right now (rotates with the glass) */
function lipOf(it) { const sp = spoutOf(it); return it.tilt > 0.01 ? rotPt(sp, pivotOf(it), tiltAngle(it)) : sp; }
/* fraction of full tilt at which liquid reaches the lip: a full beaker pours almost at once, a nearly empty one must be tipped far */
/* Real free surface of a tilted vessel. The glass is a solid of revolution; slice it along its axis, and in each
   circular slice the level line cuts off a circular segment. Sum the segments (true 3D volume) and binary-search
   the room-level height L whose wetted volume equals what is in the glass. Returns room y (down = bigger). */
function surfaceY(it) {
  if (!it.S) return it.y; if (!(it.tilt > 0.01)) return levelY(it);
  const S = it.S, a = tiltAngle(it), sn = Math.sin(a), cs = Math.cos(a), pv = pivotOf(it), N = 60, dh = S.H / N;
  const want = Math.max(0, Math.min(vDisp(it) - (it.film || 0), S.cap)); // the wall film clings; only the rest pools
  const segA = (r, d) => d >= r ? 0 : d <= -r ? Math.PI * r * r : r * r * Math.acos(d / r) - d * Math.sqrt(r * r - d * d);
  const vol = L => { let v = 0; for (let i = 0; i < N; i++) { const h = (i + 0.5) * dh, r = S.r(h);
      // room y of local point (u, h): pv.y + (it.x + u - pv.x)·sin + (it.y - h - pv.y)·cos ; wet where that is > L
      const q = L - pv.y - (it.x - pv.x) * sn - (it.y - h - pv.y) * cs; let A;
      if (Math.abs(sn) < 1e-6) A = q < 0 ? Math.PI * r * r : 0; else { const d = q / sn; A = sn > 0 ? segA(r, d) : Math.PI * r * r - segA(r, d); }
      v += A * dh; } return v * S.k; };
  const ys = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([sx, t]) => rotPt({ x: it.x + sx * S.r(t * S.H), y: it.y - t * S.H }, pv, a).y);
  let lo = Math.min(...ys) - 40, hi = Math.max(...ys); // vol(lo) = most, vol(hi) = 0
  for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (vol(m) > want) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function pourStart(it) { const f = clamp(it.V / ((it.S && it.S.cap) || 100), 0, 1); return clamp(0.15 + 0.7 * (1 - f), 0.15, 0.9); }
function spoutOf(it) {
  switch (it.type) {
    case 'wash': return { x: it.x - 58, y: it.y - 128 };
    case 'boat': return { x: it.x - 30, y: it.y - 8 };
    case 'bottle': return { x: it.x - 14, y: it.y - it.S.H };
    case 'vflask': return { x: it.x - 11, y: it.y - it.S.H };
    case 'erlen': return { x: it.x - 18, y: it.y - it.S.H };
    default: return { x: it.x - it.S.r(it.S.H) - 4, y: it.y - it.S.H };
  }
}
