/* input.js — mouse + keyboard. Drag to pick up and move; keys act on what you are holding. */
'use strict';
function hitBox(it) {
  const S = it.S;
  switch (it.type) {
    case 'vpipet': case 'spipet': return { x0: it.x - 18, x1: it.x + 18, y0: it.y - S.H - 4, y1: it.y + 4 };
    case 'pasteur': return { x0: it.x - 12, x1: it.x + 12, y0: it.y - 185, y1: it.y + 2 };
    case 'buret': return { x0: it.x - 30, x1: it.x + 30, y0: it.y - S.H, y1: it.y + 6 };
    case 'bulb': return { x0: it.x - 17, x1: it.x + 17, y0: it.y - 52, y1: it.y + 2 };
    case 'funnel': return { x0: it.x - 32, x1: it.x + 32, y0: it.y - 60, y1: it.y + 2 };
    case 'stopper': return { x0: it.x - 13, x1: it.x + 13, y0: it.y - 22, y1: it.y + 2 };
    case 'rod': return { x0: it.x - 6, x1: it.x + 20, y0: it.y - 190, y1: it.y + 2 };
    case 'wash': return { x0: it.x - 64, x1: it.x + 34, y0: it.y - 140, y1: it.y };
    case 'indic': return { x0: it.x - 22, x1: it.x + 22, y0: it.y - 92, y1: it.y + 2 };
    case 'boat': return { x0: it.x - 34, x1: it.x + 34, y0: it.y - 18, y1: it.y + 2 };
    case 'spatula': return { x0: it.x - 50, x1: it.x + 60, y0: it.y - 10, y1: it.y + 8 };
    case 'jar': return { x0: it.x - 34, x1: it.x + 34, y0: it.y - 92, y1: it.y };
    case 'balance': return { x0: it.x - it.w / 2, x1: it.x + it.w / 2, y0: it.y - it.h, y1: it.y };
    case 'hotplate': case 'stirrer': return { x0: it.x - 62, x1: it.x + 62, y0: it.y - it.h, y1: it.y };
    case 'card': return { x0: it.x - 20, x1: it.x + 20, y0: it.y - 60, y1: it.y };
    default: { let wd = 0; for (const p of S.pts) wd = Math.max(wd, p[1]); return { x0: it.x - wd - 6, x1: it.x + wd + 6, y0: it.y - S.H - 4, y1: it.y + 2 }; }
  }
}
function itemAt(w, x, y) {
  const list = [...w.items].sort((a, b) => b.z - a.z);
  for (const it of list) { if (it.hidden) continue; const h = hitBox(it); if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return it; }
  return null;
}
function topZ(w) { return Math.max(...w.items.map(i => i.z)) + 1; }
function grab(w, it, x, y) {
  w.held = it; w.sel = it; it.z = topZ(w); for (const c of kids(w, it)) c.z = it.z + 1;
  it.gx = x - it.x; it.gy = y - it.y;
  if (it.type === 'vpipet' || it.type === 'spipet') w.hand = it;
  if (it.type === 'bulb' && it.parent) { const p = it.parent; w.hand = p; it.parent = null;
    if (p.V > 0.15) logw(w, w.keys.KeyF ? 'Bulb off — your finger (F) is sealing the top.' : 'Bulb off with nothing sealing the top: the pipet is draining.', w.keys.KeyF ? '' : 'warn');
    COACH.fire(w, 'bulbOff', { p, sealed: !!w.keys.KeyF }); }
  else if (it.parent) { const host = it.parent; it.parent = null;
    if (it.type === 'stopper') host.stoppered = false;
    if (it.type === 'funnel') logw(w, `Funnel lifted off the ${nm(host)}.`); }
  if (it.onPan) { const bal = it.onPan; it.onPan = null; COACH.fire(w, 'offPan', { it, bal }); }
  if (it.onPlate) it.onPlate = null;
  UI.updateHint && UI.updateHint();
}
function release(w) {
  const it = w.held; if (!it) return; w.held = null;
  const near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy;
  const snap = snapTarget(w, it);
  if (snap) { snap.apply(); return; }
  if (DEF[it.type] && (DEF[it.type].rests)) settle(w, it);
}
function settle(w, it) { const dy = BENCH - it.y; moveTree(w, it, 0, dy); }
/* attachment / placement targets for the thing being dragged */
function snapTarget(w, it) {
  const near = (a, b, dx, dy) => Math.abs(a.x - b.x) < dx && Math.abs(a.y - b.y) < dy;
  if (it.type === 'bulb') { const p = w.items.find(q => (q.type === 'vpipet' || q.type === 'spipet') && !bulbOf(w, q) && near(it, { x: q.x, y: q.y - q.S.H }, 26, 34));
    if (p) return { at: { x: p.x, y: p.y - p.S.H }, label: 'release to attach', apply() { it.parent = p; moveTree(w, it, p.x - it.x, p.y - p.S.H + 4 - it.y); w.hand = p; logw(w, `Bulb on the ${nm(p)}${it.sq > 0.8 ? ' (squeezed)' : it.sq > 0.2 ? ' (half squeezed)' : ' (not squeezed — it has no suction)'}.`); COACH.fire(w, 'bulbOn', { p, sq: it.sq }); } }; }
  if (it.type === 'funnel') { const t = w.items.find(q => (q.type === 'buret' || q.type === 'vflask') && !kids(w, q).some(c => c.type === 'funnel') && near(it, { x: q.x, y: q.y - q.S.H }, 34, 48));
    if (t) return { at: { x: t.x, y: t.y - t.S.H }, label: 'release to place funnel', apply() { it.parent = t; moveTree(w, it, t.x - it.x, t.y - t.S.H + 14 - it.y); logw(w, `Funnel placed in the ${nm(t)}.`); COACH.fire(w, 'funnelOn', { t }); } }; }
  if (it.type === 'stopper') { const t = w.items.find(q => q.type === 'vflask' && near(it, { x: q.x, y: q.y - q.S.H }, 26, 36));
    if (t) return { at: { x: t.x, y: t.y - t.S.H }, label: 'release to stopper', apply() { it.parent = t; t.stoppered = true; moveTree(w, it, t.x - it.x, t.y - t.S.H + 10 - it.y); logw(w, 'Flask stoppered.'); } }; }
  if (it.type === 'rod') { const t = w.items.find(q => q.type === 'beaker' && Math.abs(it.x - q.x) < q.S.r(10) && it.y > q.y - q.S.H && it.y < q.y + 30);
    if (t) return { at: { x: t.x, y: t.y - 10 }, label: 'release into beaker', apply() { it.parent = t; moveTree(w, it, 0, t.y - 4 - it.y); } }; }
  if (['boat', 'beaker', 'vial', 'erlen'].includes(it.type)) {
    for (const bal of w.items.filter(q => q.type === 'balance')) { const pan = { x: bal.x - (bal.panDx || 0), y: bal.y - bal.panH }; if (near(it, pan, 70, 70) && !w.items.some(o => o !== it && o.onPan === bal)) return { at: pan, label: 'release to weigh', apply() { it.onPan = bal; moveTree(w, it, pan.x - it.x, pan.y - it.y); COACH.fire(w, 'onPan', { it, bal }); } }; }
  }
  if (it.type === 'erlen') { const st = w.items.find(q => q.type === 'stirrer' && near(it, { x: q.x, y: q.y - q.h }, 70, 70)); if (st) return { at: { x: st.x, y: st.y - st.h }, label: 'release onto stirrer', apply() { moveTree(w, it, st.x - it.x, st.y - st.h - it.y); } }; }
  if (it.type === 'beaker') { const hp = w.items.find(q => q.type === 'hotplate' && near(it, { x: q.x, y: q.y - q.h }, 70, 70)); if (hp) return { at: { x: hp.x, y: hp.y - hp.h }, label: 'release onto hot plate', apply() { moveTree(w, it, hp.x - it.x, hp.y - hp.h - it.y); } }; }
  return null;
}
/* edge-triggered key actions */
function keyAct(w, code, shift) {
  const s = w.sel, hand = w.hand;
  const pipetCtx = s && (s.type === 'vpipet' || s.type === 'spipet' || (s.type === 'bulb' && s.parent)) ? (s.parent || s) : null;
  switch (code) {
    case 'KeyD': {
      if (pipetCtx || (s && (s.type === 'vpipet' || s.type === 'spipet'))) { const p = pipetCtx || s; if (!bulbOf(w, p)) { pipetDrop(w, p); p.dripT = 0; } else logw(w, 'D lets drops out with your finger. Take the bulb off first (hold F while you pull it off), then tap D.', 'warn'); return; }
      if (s && s.type === 'buret') { buretDrop(w, s, shift); return; }
      if (s && s.type === 'pasteur') { if (s.V > 0.02) { const r = emit(w, s, Math.min(0.04, s.V), { x: s.x, y: s.y }, 'dropper'); dropFx(w, s.x, s.y, r.it ? levelY(r.it) : BENCH, COL.water); } else logw(w, 'The dropper is empty. Put its tip in water and press W.', 'warn'); return; }
      if (s && s.type === 'indic') { const r = receiverAt(w, { x: s.x, y: s.y + 2 }, s); dropFx(w, s.x, s.y, r.it ? levelY(r.it) : BENCH, '#e8e8e8'); if (r.it) { r.it.n.ind = (r.it.n.ind || 0) + 1; r.it.V += 0.03; r.it.indDrops = (r.it.indDrops || 0) + 1; logw(w, `1 drop of phenolphthalein into the ${nm(r.it)} (${r.it.indDrops} total).`); COACH.fire(w, 'indicator', { e: r.it }); } else { w.flags.spill += .03; logw(w, 'Indicator dripped onto the bench.', 'bad'); } return; }
      if (s && s.type === 'wash') { squirt(w, s, spoutOf(s), 0.35); return; }
      return;
    }
    case 'KeyW': if (s && s.type === 'pasteur') { const src = liquidAt(w, { x: s.x, y: s.y }, s); if (src) { const got = takeFrom(src, Math.min(2 - s.V, src.V)); pourInto(s, got); logw(w, `Dropper filled from the ${nm(src)}.`); if (src.stock) COACH.fire(w, 'stockContam', { src: s }); } else logw(w, 'The dropper tip is not in any liquid.', 'warn'); } return;
    case 'KeyI': if (s && s.type === 'vflask') { if (!s.stoppered) { const lost = takeFrom(s, Math.min(s.V, s.V * 0.25)); w.flags.spill += lost.V; logw(w, 'You turned an unstoppered flask upside down: solution poured out.', 'bad'); COACH.fire(w, 'invertNoStopper'); return; }
        s.flip = 1; s.inv = (s.inv || 0) + 1; s.mixed = 1 - Math.pow(0.72, s.inv);
        if (!shift) { const lost = takeFrom(s, 0.12); w.flags.spill += lost.V; s.leaks = (s.leaks || 0) + 1; logw(w, `Inverted ${s.inv}× — the stopper wasn't held (hold Shift) and some leaked.`, 'warn'); COACH.fire(w, 'stopperNotHeld'); }
        else logw(w, `Inverted ${s.inv}×, holding the stopper.`); COACH.fire(w, 'invert', { f: s }); }
      if (s && s.type === 'vial' && s.capped) { s.inv = (s.inv || 0) + 1; s.flip = 1; logw(w, `Vial inverted ${s.inv}×.`); }
      return;
    case 'KeyC': if (s && s.type === 'vial') { s.capped = !s.capped; logw(w, s.capped ? 'Vial capped.' : 'Vial uncapped.'); } return;
    case 'KeyO': { const bal = s && s.type === 'balance' ? s : s && s.onPan; if (bal && bal.res === 4) { bal.doorsOpen = !bal.doorsOpen; logw(w, bal.doorsOpen ? 'Balance doors opened.' : 'Balance doors closed.'); } return; }
    case 'KeyT': { const bal = s && s.type === 'balance' ? s : s && s.onPan; if (bal) { bal.tare = panMass(w, bal); bal.disp = 0; logw(w, `${nm(bal)} tared to ${(0).toFixed(bal.res)} g${bal.doorsOpen ? ' (doors open — the zero will drift)' : ''}.`); COACH.fire(w, 'tare', { bal }); } return; }
    case 'KeyM': { const st = s && s.type === 'stirrer' ? s : find(w, q => q.type === 'stirrer'); if (st) { st.on = !st.on; if (st.on && !st.speed) st.speed = 0.35; logw(w, st.on ? `Stirrer on (speed ${Math.round(st.speed * 10)}).` : 'Stirrer off.'); } return; }
    case 'BracketLeft': case 'BracketRight': { const st = find(w, q => q.type === 'stirrer'); if (st) { st.speed = clamp((st.speed || 0) + (code === 'BracketRight' ? 0.1 : -0.1), 0, 1); logw(w, `Stirrer speed ${Math.round(st.speed * 10)}/10.`); } return; }
    case 'KeyP': { const hp = s && s.type === 'hotplate' ? s : find(w, q => q.type === 'hotplate'); if (hp) { hp.on = !hp.on; logw(w, hp.on ? 'Hot plate on.' : 'Hot plate off.'); } return; }
    case 'KeyB': { const b = find(w, q => q.type === 'buret'); if (b) { b.card = !b.card; logw(w, b.card ? 'Buret reader card behind the meniscus.' : 'Reader card removed.'); } return; }
    case 'KeyQ': w.cam.focus = !w.cam.focus; w.camUsed = true; return;
    case 'KeyR': if (s && s.type === 'buret') { if (s.V < 1) return logw(w, 'Put some liquid in the buret before rolling it.', 'warn');
        if (s.stop > 0) { const lost = takeFrom(s, s.V * 0.5); w.flags.spill += lost.V; logw(w, 'You tilted the buret with the stopcock open: liquid ran out.', 'bad'); }
        s.rollT = 1.0; s.rolling = true; if (s.upper && s.upper.V > 0) pourInto(s, takeFrom(s.upper, s.upper.V)); s.rolls = (s.rolls || 0) + 1; logw(w, 'Buret tilted and rolled: the liquid coated the inside walls.'); COACH.fire(w, 'buretRolled', { b: s }); } return;
    case 'Digit0': if (s && s.type === 'buret') { s.stop = 0; } return;
    case 'ArrowUp': case 'ArrowDown': if (s && s.type === 'buret') { s.stop = clamp(Math.round((s.stop + (code === 'ArrowUp' ? 0.1 : -0.1)) * 10) / 10, 0, 1); } return;
    case 'KeyH': UI.showHint && UI.showHint(); return;
  }
}
function buretDrop(w, b, half) {
  if (b.V <= 0.05) return;
  const amt = half ? DROP_B / 2 : DROP_B; b.hangL = b.hangL || Liq();
  if (b.air > 0) { b.air = 0; COACH.fire(w, initRead(w, b.airT) ? 'bubbleLate' : 'bubbleCleared'); }
  pourInto(b.hangL, takeFrom(b, amt)); b.hang = b.hangL.V;
  if (b.touch) { pourInto(b.touch, takeFrom(b.hangL, b.hangL.V)); b.hang = 0; COACH.fire(w, 'titrantIn', { e: b.touch, v: amt, q: 0.05 }); }
  else if (b.hang >= HANG_MAX_B - 1e-9) buretDropFalls(w, b);
  else logw(w, 'A partial drop is hanging on the buret tip.');
}
/* continuous pipet roll (R held) */
function tickRoll(w, dt) {
  const sb = w.sel && w.sel.type === 'bulb' && !w.sel.parent ? w.sel : null;
  if (sb && w.keys.KeyS) sb.sq = Math.min(1, (sb.sq || 0) + dt * 1.5);
  if (sb && w.keys.KeyW) sb.sq = Math.max(0, (sb.sq || 0) - dt * 1.5);
  const bu = find(w, q => q.type === 'buret'); if (bu && bu.rollT > 0) { bu.rollT -= dt; if (bu.rollT <= 0) bu.rolling = false; }
  const p = w.hand; if (!p) return;
  if (w.keys.KeyR && (w.keys.KeyF || bulbOf(w, p)) && p.V > 0.4) { p.roll = Math.min(1, (p.roll || 0) + dt * 3); p.rollT = (p.rollT || 0) + dt;
    if (p.rollT > 0.7 && !p.rolledNow) { p.rolledNow = true; if (p.upper && p.upper.V > 0) pourInto(p, takeFrom(p.upper, p.upper.V)); p.rolls = (p.rolls || 0) + 1; logw(w, `Pipet held level and rolled: the ${describe(p)} coated the inside.`); COACH.fire(w, 'pipetRolled', { p }); } }
  else { p.roll = Math.max(0, (p.roll || 0) - dt * 3); p.rollT = 0; p.rolledNow = false; }
  if (w.keys.KeyR && !w.keys.KeyF && !bulbOf(w, p) && p.V > 0.4 && !p.rollWarn) { p.rollWarn = true; logw(w, 'Hold F first so the liquid stays in while you roll.', 'warn'); }
  if (!w.keys.KeyR) p.rollWarn = false;
}
function wireInput(w, cv) {
  const toW = e => { const r = cv.getBoundingClientRect(); return screenToWorld(w, (e.clientX - r.left) * cv.width / r.width / (window.devicePixelRatio || 1), (e.clientY - r.top) * cv.height / r.height / (window.devicePixelRatio || 1)); };
  let stopDrag = null;
  cv.addEventListener('pointerdown', e => {
    cv.focus({ preventScroll: true }); const p = toW(e); let it = itemAt(w, p.x, p.y);
    if (!it && e.pointerType !== 'mouse') for (const [dx, dy] of [[12,0],[-12,0],[0,12],[0,-12],[22,0],[-22,0],[16,16],[-16,16],[16,-16],[-16,-16]]) { it = itemAt(w, p.x + dx, p.y + dy); if (it) break; } w.ptr.x = p.x; w.ptr.y = p.y;
    if (!it) { w.sel = null; UI.updateHint && UI.updateHint(); return; }
    cv.setPointerCapture(e.pointerId);
    if (it.type === 'buret') { w.sel = it; if (p.y > it.y - 82 && p.y < it.y - 40) stopDrag = { b: it, x0: p.x, s0: it.stop }; UI.updateHint && UI.updateHint(); return; }
    if (it.type === 'balance') { w.sel = it; if (p.y < it.y - it.h + 30 && it.res === 4) { it.doorsOpen = !it.doorsOpen; logw(w, it.doorsOpen ? 'Balance doors opened.' : 'Balance doors closed.'); } else if (p.y > it.y - 22) keyAct(w, 'KeyT'); UI.updateHint && UI.updateHint(); return; }
    if (it.type === 'hotplate' || it.type === 'stirrer') { w.sel = it; if (p.y > it.y - 22) keyAct(w, it.type === 'hotplate' ? 'KeyP' : 'KeyM'); UI.updateHint && UI.updateHint(); return; }
    grab(w, it, p.x, p.y);
  });
  cv.addEventListener('pointermove', e => {
    const p = toW(e); const pr = w.ptr; pr.vx = p.x - pr.x; pr.vy = p.y - pr.y; pr.x = p.x; pr.y = p.y;
    if (stopDrag) { stopDrag.b.stop = clamp(stopDrag.s0 + (p.x - stopDrag.x0) / 60, 0, 1); if (stopDrag.b.stop < 0.03) stopDrag.b.stop = 0; return; }
    const h = w.held; if (!h) return;
    const nx = clamp(p.x - h.gx, 30, WW - 30), ny = clamp(p.y - h.gy, 60, BENCH);
    moveTree(w, h, nx - h.x, ny - h.y);
    const sp = Math.hypot(pr.vx, pr.vy);
    if ((h.type === 'erlen' || h.type === 'beaker' || h.type === 'vial') && sp > 5) { h.swirl = 0.5; h.stirT = 0.5; }
    if (h.type === 'rod') { const bk = w.items.find(q => q.type === 'beaker' && insideAt(q, { x: h.x, y: h.y - 4 })); if (bk && sp > 2) bk.stirT = 0.6; }
  });
  const up = () => { stopDrag = null; if (w.held) release(w); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { const p = toW(e); const b = find(w, q => q.type === 'buret');
    if (b && Math.abs(p.x - b.x) < 50 && p.y > b.y - 120 && p.y < b.y + 30) { e.preventDefault(); b.stop = clamp(b.stop + (e.deltaY < 0 ? 0.05 : -0.05), 0, 1); if (b.stop < 0.03) b.stop = 0; w.sel = b; UI.updateHint && UI.updateHint(); return; }
    const st = find(w, q => q.type === 'stirrer' && Math.abs(p.x - q.x) < 70 && p.y > q.y - q.h - 10 && p.y < q.y);
    if (st) { e.preventDefault(); st.speed = clamp((st.speed || 0) + (e.deltaY < 0 ? 0.1 : -0.1), 0, 1); }
  }, { passive: false });
  cv.addEventListener('keydown', e => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'BracketLeft', 'BracketRight'].includes(e.code)) e.preventDefault();
    const first = !w.keys[e.code]; w.keys[e.code] = true; w.keys.Shift = e.shiftKey;
    if (e.code === 'KeyE') w.lastEye = w.t;
    if (first) keyAct(w, e.code, e.shiftKey);
  });
  cv.addEventListener('keyup', e => { w.keys[e.code] = false; w.keys.Shift = e.shiftKey; });
  cv.addEventListener('blur', () => { w.keys = {}; });
}
