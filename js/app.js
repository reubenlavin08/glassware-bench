/* app.js — pages, the bench screen, notebook, coach feed, debrief. */
'use strict';
const UI = {};
let MODE = store.get('mode', 'practice');
const CONTROLS = [
  ['Anything', [['Drag', 'pick up and move'], ['Q', 'close-up camera'], ['X', 'hold to fast-forward'], ['H', 'hint (Practice)']]],
  ['Pipet', [['S', 'squeeze bulb'], ['W', 'release bulb (suction)'], ['F', 'hold: finger on top'], ['D', 'with F: drip'], ['R', 'with F: roll to rinse'], ['E', 'hold: eye level']]],
  ['Buret', [['↑ ↓', 'open / close stopcock'], ['0', 'shut stopcock'], ['D', 'one drop'], ['Shift D', 'half drop'], ['R', 'roll to rinse'], ['B', 'reader card'], ['E', 'hold: eye level']]],
  ['Pouring', [['Space', 'hold to pour or squirt'], ['I', 'invert flask'], ['Shift I', 'invert holding stopper'], ['C', 'cap vial']]],
  ['Bench', [['T', 'tare balance'], ['O', 'balance doors'], ['M', 'stirrer on / off'], ['[ ]', 'stirrer speed'], ['P', 'hot plate']]]
];
const keyCaps = k => k.split(' ').map(x => `<kbd>${x}</kbd>`).join('');
function controlsHtml() {
  const touch = window.TOUCH ? '<p class="note">On iPad: drag with one finger; the buttons bottom-right change to match what you are holding. Hold them like keys.</p>' : '';
  return touch + CONTROLS.map(([g, rows]) => `<div class="kgroup"><h4>${g}</h4>${rows.map(([k, v]) => `<div class="krow"><span class="kc">${keyCaps(k)}</span><span>${v}</span></div>`).join('')}</div>`).join('');
}
function route() {
  const id = (location.hash || '#home').slice(1);
  const view = $('#view'); view.innerHTML = ''; stopBench();
  $$('#tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'page' : 'false'));
  const task = TASKS.find(t => t.id === id); const drill = DRILLS.find(d => d.id === id);
  if (task) startBench(view, task); else if (drill) drill.mount(view); else home(view);
}
function navTabs() { $('#tabs').innerHTML = `<a href="#home">All benches</a>`; }
function home(view) {
  const best = store.get('best', {});
  view.innerHTML = `
  <section class="hero"><h1>Glassware Practical Bench</h1>
  <p class="lede">Practise lab technique on a virtual bench. You get the goal, not the steps.</p>
  <div class="modepick" role="radiogroup" aria-label="Mode">${modeButtons()}</div>
  <div class="startpath"><a class="primary btnlink" href="#guide">1 · Technique speedrun</a><a class="btnlink ghostlink" href="#calcs">2 · Calculations</a><a class="btnlink ghostlink" href="#errors">3 · Error direction</a><a class="btnlink ghostlink" href="#titration">4 · Practise on the bench</a></div></section>
  <h3>Benches</h3><div class="cards">${TASKS.map(t => card(t.id, t.title, t.blurb || '', best[t.id])).join('')}</div>
  <h3 class="mt">Quick drills</h3><div class="cards">${DRILLS.map(d => card(d.id, d.title, '', best[d.id])).join('')}</div>
  <p class="note mt">Practice mode coaches you as you go. Exam mode stays silent and explains everything at the end. Works with a mouse + keyboard, or touch on an iPad.</p>`;
  wireModeButtons(view);
}
function card(id, title, body, best) { const b = best ? [best.practice != null ? `Practice ${best.practice}%` : '', best.exam != null ? `Exam ${best.exam}%` : ''].filter(Boolean).join(' · ') : ''; return `<a class="card" href="#${id}"><h2>${title}</h2>${body ? `<span class="muted">${body}</span>` : ''}${b ? `<span class="best">Best: ${b}</span>` : ''}</a>`; }
function modeButtons() { return ['practice', 'exam'].map(m => `<button role="radio" aria-checked="${MODE === m}" data-mode="${m}">${m === 'practice' ? 'Practice' : 'Exam'}</button>`).join(''); }
function wireModeButtons(root) { $$('[data-mode]', root).forEach(b => b.onclick = () => { MODE = b.dataset.mode; store.set('mode', MODE); $$('[data-mode]', root).forEach(x => x.setAttribute('aria-checked', x.dataset.mode === MODE)); if (UI.world) { UI.world.mode = MODE; renderCoach(); } }); }

/* ---------------- the bench screen ---------------- */
let RAF = null;
function stopBench() { if (RAF) cancelAnimationFrame(RAF); RAF = null; UI.world = null; window.onresize = null; document.body.classList.remove('ingame'); }
function startBench(view, task) {
  const tabs = [task.notebook.length ? ['nb', 'Notebook'] : null, task.checklist ? ['ck', 'Checklist'] : null, ['coach', 'Coach'], ['keys', 'Controls']].filter(Boolean);
  view.innerHTML = `
  <div class="benchbar"><div class="hudtop"><a class="menu" href="#home" aria-label="Back to all benches">◀</a><h2>${task.title}</h2><span class="clock mono">0:00</span></div><p>${task.goal}</p>
   <div class="bbtns"><div class="modepick small">${modeButtons()}</div><button class="hintbtn">Hint</button><button class="ghost rst">Reset</button><button class="primary fin">Hand in</button></div></div>
  <div class="stage"><canvas tabindex="0" aria-label="Lab bench. Click it, then use the keys shown at the bottom."></canvas><div class="clickme">Click the bench to use the keys</div></div>
  <div class="dock ${task.checklist ? '' : 'shut'}"><div class="docktabs" role="tablist">${tabs.map(([id, t], k) => `<button role="tab" data-tab="${id}" aria-selected="${k === 0}">${t}</button>`).join('')}</div>
   <div class="tabp" data-p="nb" ${tabs[0][0] === 'nb' ? '' : 'hidden'}><p class="note">Type a reading, then press Record at that moment.</p><div class="nb"></div></div>
   <div class="tabp" data-p="ck" ${tabs[0][0] === 'ck' ? '' : 'hidden'}><ul class="check"></ul></div>
   <div class="tabp" data-p="coach" hidden><ol class="coach"></ol><details><summary>Everything that happened</summary><ol class="log"></ol></details></div>
   <div class="tabp" data-p="keys" hidden><div class="keys">${controlsHtml()}</div></div>
  </div>
  <div class="debrief" hidden></div><div class="rotate">Turn your iPad sideways to play ↻</div>`;
  document.body.classList.add('ingame');
  $$('[data-tab]', view).forEach(b => b.onclick = () => { const open = b.getAttribute('aria-selected') === 'true' && !$('.dock', view).classList.contains('shut'); $('.dock', view).classList.toggle('shut', open); $$('[data-tab]', view).forEach(x => x.setAttribute('aria-selected', x === b)); $$('.tabp', view).forEach(p => p.hidden = p.dataset.p !== b.dataset.tab); });
  wireModeButtons(view);
  const cv = $('canvas', view), c = cv.getContext('2d'); readCols();
  let w = newWorld(task, MODE); w.nb = {}; UI.world = w;
  const fit = () => { let dw = window.innerWidth, dh = window.innerHeight; VIEW.w = dw; VIEW.h = dh; VIEW.dpr = window.devicePixelRatio || 1; VIEW.s0 = Math.min(dw / WW, dh / VIEW_H); /* VIEW_H includes headroom above the world */ cv.style.width = dw + 'px'; cv.style.height = dh + 'px'; cv.width = Math.round(dw * VIEW.dpr); cv.height = Math.round(dh * VIEW.dpr); };
  fit(); window.onresize = fit;
  wireInput(w, cv); wireTouchPad(view);
  { const gp = $('.benchbar p', view); if (gp) gp.onclick = () => gp.classList.toggle('open'); }
  cv.addEventListener('focus', () => $('.clickme', view).hidden = true); cv.addEventListener('blur', () => $('.clickme', view).hidden = false);
  UI.onLog = () => { const ol = $('.log', view); if (ol) ol.innerHTML = w.log.slice(0, 40).map(l => `<li class="${l.kind}"><span class="mono">${fmtTime(l.t)}</span> ${l.text}</li>`).join(''); };
  UI.onCoach = renderCoach; UI.updateHint = () => {};
  UI.showHint = () => { if (w.mode !== 'practice') { logw(w, 'Hints are off in Exam mode.', 'warn'); return; } const h = (task.hints || []).find(([, done]) => !done(w)); say(w, 'tip', h ? 'Hint: ' + h[0] : 'Hint: everything looks done — hand in when you are ready.', ''); };
  $('.hintbtn', view).onclick = () => UI.showHint();
  renderNotebook(view, task, w); renderCoach();
  $('.fin', view).onclick = () => handIn(view, task, w);
  $('.rst', view).onclick = () => route();
  let last = performance.now(), frame = 0;
  const ck = $('.check', view);
  const loop = t => { const W = UI.world; if (!W) return; const real = Math.min(0.05, (t - last) / 1000); last = t;
    W.fast = W.keys.KeyX ? 6 : 1; if (W.keys.KeyE) W.lastEye = W.t;
    const steps = W.fast; for (let i = 0; i < steps; i++) { tick(W, real); tickRoll(W, real); }
    updateCam(W, real); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); drawWorld(W, c); drawHud(W, c);
    if (++frame % 15 === 0) { $('.clock', view).textContent = fmtTime(W.t); if (ck && task.checklist) ck.innerHTML = task.checklist.map(([txt, f]) => { const d = !!f(W); return `<li class="${d ? 'done' : ''}">${d ? '✓' : '○'} ${txt}</li>`; }).join(''); }
    RAF = requestAnimationFrame(loop); };
  RAF = requestAnimationFrame(loop);
  setTimeout(() => cv.focus({ preventScroll: true }), 50);
}
function renderCoach() { const w = UI.world; const ol = $('.coach'); if (!ol || !w) return; const pane = $('.coachpane'); if (w.mode === 'exam') { ol.innerHTML = '<li class="muted">Exam mode: the coach is silent. Your debrief explains everything when you hand in.</li>'; return; }
  ol.innerHTML = (w.coach || []).slice(0, 20).map(n => `<li class="${n.kind}"><b>${n.kind === 'slip' ? 'Slip' : n.kind === 'good' ? 'Good' : 'Tip'}</b> <span class="mono">${fmtTime(n.t)}</span><br>${n.text}${n.src ? `<br><span class="src">${n.src}</span>` : ''}</li>`).join('') || '<li class="muted">Notes appear here as you work. Press H for a hint.</li>'; }
function renderNotebook(view, task, w) {
  const box = $('.nb', view); if (!box) return;
  box.innerHTML = task.notebook.map(f => `<div class="nbrow" data-id="${f.id}"><label for="nb-${f.id}">${f.label}</label><div class="nbin"><input id="nb-${f.id}" inputmode="decimal" autocomplete="off">${f.type === 'read' ? `<button class="rec">Record</button>` : ''}</div><span class="nbstate"></span></div>`).join('');
  for (const f of task.notebook) { const r = $(`[data-id="${f.id}"]`, box); const inp = $('input', r);
    w.nb[f.id] = { label: f.label, typed: '', snap: null };
    inp.addEventListener('input', () => { w.nb[f.id].typed = inp.value.trim(); });
    inp.addEventListener('keydown', e => e.stopPropagation());
    const rec = $('.rec', r); if (rec) rec.onclick = () => { if (!inp.value.trim()) { $('.nbstate', r).textContent = 'Type your reading first.'; return; } const s = f.snap(UI.world); w.nb[f.id] = { label: f.label, typed: inp.value.trim(), snap: s }; inp.readOnly = true; rec.disabled = true; $('.nbstate', r).textContent = `recorded at ${fmtTime(s.t)}`; logw(UI.world, `Recorded ${f.label}: ${inp.value.trim()}.`); };
  }
}
function handIn(view, task, w) {
  flushFlow(w);
  const g = task.grade(w, w.nb); const box = $('.debrief', view);
  if (!g) { box.hidden = false; box.innerHTML = '<div class="pane">This bench is practice only — there is nothing to grade.</div>'; return; }
  if (g.error) { box.hidden = false; box.innerHTML = `<div class="pane warnbox"><button class="ghost closer">✕</button>${g.error}</div>`; $('.closer', box).onclick = () => { box.hidden = true; }; return; }
  const got = g.rows.reduce((a, r) => a + r.got, 0), max = g.rows.reduce((a, r) => a + r.max, 0), pct = Math.round(100 * got / max);
  const best = store.get('best', {}); best[task.id] = best[task.id] || {}; if (!(best[task.id][w.mode] >= pct)) best[task.id][w.mode] = pct; store.set('best', best);
  const cats = ['Result', 'Technique', 'Data', 'Calc'];
  const slips = (w.events.filter(e => NOTES[e.ev] && NOTES[e.ev][0] === 'slip').map(e => ({ t: e.t, text: NOTES[e.ev][1] })).concat((w.coach || []).filter(n => n.kind === 'slip').map(n => ({ t: n.t, text: n.text }))));
  const seen = new Set(); const tl = slips.sort((a, b) => a.t - b.t).filter(s => { const k = s.text; if (seen.has(k)) return false; seen.add(k); return true; });
  box.hidden = false;
  box.innerHTML = `<div class="pane rep"><button class="ghost closer" aria-label="Close debrief">✕</button><div class="rephead"><div><h3>Debrief · ${w.mode === 'exam' ? 'Exam' : 'Practice'} mode · ${fmtTime(w.t)}</h3><div class="score">${fmt1(got)} / ${max} <span class="muted">(${pct}%)</span></div>${g.summary ? `<p>${g.summary}</p>` : ''}</div>
  <div class="bars">${cats.map(cat => { const rs = g.rows.filter(r => r.cat === cat); if (!rs.length) return ''; const a = rs.reduce((x, r) => x + r.got, 0), m = rs.reduce((x, r) => x + r.max, 0); return `<div class="bar"><span>${cat}</span><span class="track"><span style="width:${100 * a / m}%"></span></span><span class="mono">${fmt1(a)}/${m}</span></div>`; }).join('')}</div></div>
  ${cats.map(cat => { const rs = g.rows.filter(r => r.cat === cat); if (!rs.length) return ''; return `<h4>${cat}</h4><table>${rs.map(r => { const k = r.got >= r.max ? 'y' : r.got > 0 ? 'p' : 'n'; return `<tr class="${k}"><td class="sym">${k === 'y' ? '✓' : k === 'p' ? '~' : '✗'}</td><td><b>${r.title}</b>${r.why ? `<div>${r.why}</div>` : ''}${r.effect ? `<div class="effect">${r.effect}</div>` : ''}${r.src && k !== 'y' ? `<div class="src">${r.src}</div>` : ''}</td><td class="pts mono">${fmt1(r.got)}/${r.max}</td></tr>`; }).join('')}</table>`; }).join('')}
  ${tl.length ? `<h4>Timeline of slips</h4><ol class="tl">${tl.map(s => `<li><span class="mono">${fmtTime(s.t)}</span> ${s.text}</li>`).join('')}</ol>` : ''}
  <h4>For your lab notebook (observations)</h4><p class="note">Mistakes like spills belong in your observations, with their likely effect on the result. ${w.flags.spillEvents.length ? 'Spills this run: ' + w.flags.spillEvents.map(s => `${fmtTime(s.t)} ${s.v.toFixed(2)} mL from the ${s.src}`).join('; ') + '.' : 'No spills this run.'}</p>
  <div class="actions"><button class="primary again">Try again</button><button class="ghost other">${w.mode === 'exam' ? 'Switch to Practice' : 'Try it in Exam mode'}</button></div></div>`;
  $('.again', box).onclick = () => route(); $('.closer', box).onclick = () => { box.hidden = true; $('canvas', view).focus(); };
  $('.other', box).onclick = () => { MODE = w.mode === 'exam' ? 'practice' : 'exam'; store.set('mode', MODE); route(); };
  box.scrollTop = 0;
}
const fmt1 = v => (Math.round(v * 10) / 10).toString();
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => { navTabs(); route(); });
