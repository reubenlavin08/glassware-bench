/* mock.js — a full mock CHEM 121 lab final, shaped by what past students report:
   practical = a titration (solutions given) + making a solution; written = pre-lab/EDF-style calcs,
   "why this step/reagent" questions, equipment/technique MC, recording data. 90 min, closed book.
   State lives in localStorage so you can leave for the benches and come back. */
'use strict';
const MOCK_MIN = 90;
const MOCK_W = { practical: 35, tech: 25, calc: 25, skills: 15 };
/* remember a mock's questions so the next one prefers new ones (also covers mocks made before this existed) */
function mockRecord(M) { if (!M) return; const q = M.mc.map(m => m.src || m.q).concat(M.sa.map(w => w.src || w.q)); store.set('mockSeen', [...new Set([...store.get('mockSeen', []), ...q])]); }
function mockNew(kind) {
  const seen = new Set(store.get('mockSeen', [])); const key = x => x.q ? (x.src || x.q) : (/^Exp \d$/.test(x[0]) ? x[1] : x[0]);
  /* shuffle, but questions you have NOT had in a previous mock come first */
  const sh = a => a.map(x => [(seen.has(key(x)) ? 1 : 0) + Math.random() * 0.999, x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  const mc = (q, opts, why, sec) => { const order = opts.map((_, i) => i).sort(() => Math.random() - 0.5); return { q, opts: order.map(i => opts[i]), ans: order.indexOf(0), why, sec }; };
  const gq = sh(THINKQ.map(x => mc(x[0], x[1], x[2], 'tech'))).slice(0, 9); /* scenario / reasoning questions, not recall */
  const dq = sh(DATAQ.map(x => mc(x[0], x[1], x[2], 'skills'))).slice(0, 4);
  const lab = { high: 'Result too HIGH', low: 'Result too LOW', none: 'No effect (or random only)' };
  const eq = sh(ERRQ).slice(0, 3).map(x => { const o = [lab[x[1]], ...Object.keys(lab).filter(k => k !== x[1]).map(k => lab[k])]; const m = mc(x[0] + ' Effect on the reported result?', o, x[2], 'skills'); m.src = x[0]; return m; });
  const why = sh(['Exp 1', 'Exp 2', 'Exp 3', 'Exp 4']).slice(0, 2).map(e => sh(WHYQ.filter(q => q[0] === e))[0]).map(([ex, q, keys]) => ({ q: `${ex}: ${q}`, keys, src: q }));
  const sa = sh(THINKSA).slice(0, 4).map(([q, keys]) => ({ q, keys, src: q }));
  const calc = [XGEN.exp2full.make(), XGEN[pick(['exp1full', 'exp4full'])].make(), XGEN[pick(['exp2pre', 'exp3dil'])].make()];
  let M;
  if (kind === 'focus') { /* what past students say the final is: EDF/pre-lab calcs, why each step/reagent, titration + dilution, equipment purpose */
    const eqp = sh(EQUIPQ).slice(0, 7).map(x => mc(x[0], x[1], x[2], 'tech')), th = sh(THINKQ.slice(0, 10)).slice(0, 6).map(x => mc(x[0], x[1], x[2], 'tech'));
    const w = [...sh(WHYQ.filter(q => q[0] === 'Exp 1')).slice(0, 2), ...sh(WHYQ.filter(q => q[0] === 'Exp 2')).slice(0, 2), ...sh(WHYQ.filter(q => q[0] === 'Exp 4')).slice(0, 2)].map(([ex, q, keys]) => ({ q: `${ex}: ${q}`, keys, src: q }));
    M = { kind, start: Date.now(), mc: [...eqp, ...th].sort(() => Math.random() - 0.5), sa: w, calc: [XGEN.molar.make(), XGEN.exp2pre.make(), XGEN.exp2full.make(), XGEN[pick(['exp1full', 'exp4full'])].make()], a: {}, done: false };
    const used = M.mc.map(m => m.q).concat(M.sa.map(x => x.src)); store.set('mockSeen', [...new Set([...store.get('mockSeen', []), ...used])]); return M;
  }
  M = { start: Date.now(), mc: [...gq, ...dq, ...eq].sort(() => Math.random() - 0.5), sa: [...sa, ...why], calc, a: {}, done: false };
  const used = [...gq, ...dq].map(m => m.q).concat(eq.map(m => m.src), why.map(w => w.src), sa.map(w => w.q));
  let all = [...seen, ...used]; const bank = bankSize(); if (all.length > bank * 0.9) all = used; /* whole bank seen: start a fresh cycle */
  store.set('mockSeen', all); return M;
}
const D_MOCK = { id: 'mock', title: 'Full mock exam', tag: 'Exam', blurb: '90 min: titration + dilution practical, then a written paper (MC, why-questions, multi-part calcs, recording data).',
  mount(view) {
    let M = store.get('mock', null);
    const save = () => store.set('mock', M);
    if (!M) { view.innerHTML = `<div class="drill pane mock"><h2>Full mock lab final</h2>
      <p>Built from the course outline and what past students said the final was actually like:</p>
      <ul><li><b>Practical:</b> a titration with the solutions given to you, plus making a solution (an exact 10× dilution). No coaching.</li>
      <li><b>Written:</b> calculations like the pre-labs and EDFs (chained, from raw data), "why is this step/reagent here" questions for Exp 1–4, equipment and technique MC, and recording data and errors.</li>
      <li>Closed book, a basic calculator only. Aim for <b>${MOCK_MIN} min</b> in total: about 35 for the practical, 55 for the paper.</li></ul>
      <p class="note">Your answers are saved as you go, so you can leave for the benches and come back here. Nothing is marked until you hand in.</p>
      <button class="primary go">Start the full mock (90 min)</button>
      <div class="focusbox"><h3>Or: the "what Reddit says" exam (60 min)</h3><p>Only what past students say actually gets asked: EDF / pre-lab calculations (incl. molar masses and the one-off formulas), why each step and reagent is there (Exp 1, 2, 4), titration + dilution reasoning, and what each piece of equipment is for. Same practical (titration + dilution benches).</p><button class="primary gof">Start the focused exam (60 min)</button></div></div>`;
      $('.go', view).onclick = () => { M = mockNew(); save(); D_MOCK.mount(view); };
      $('.gof', view).onclick = () => { M = mockNew('focus'); save(); D_MOCK.mount(view); }; return; }
    const lastR = store.get('last', {}); const prac = ['titration', 'dilution'].map(id => { const r = lastR[id]; return { id, r: r && r.at >= M.start && r.mode === 'exam' ? r : null }; });
    const L = 'abcdefgh';
    const el = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; };
    view.innerHTML = `<div class="drill pane mock calc">
      <div class="mockbar"><b>${M.kind === 'focus' ? 'Focused exam (what past students report)' : 'Mock lab final'}</b><span class="timer mono"></span><button class="ghost reset">Discard &amp; restart</button></div>
      <h3>Part 1 · Practical (${MOCK_W.practical}%)</h3>
      <p class="note">Do both benches in <b>Exam mode</b> (no hints or coach), hand each one in, then come back to this page. Your result is picked up automatically.</p>
      <div class="pracs">${prac.map(p => `<div class="prac"><b>${p.id === 'titration' ? 'A. Titrate the unknown HCl with standard NaOH (2 trials within 0.15 mL, [HCl] to 4 sig figs)' : 'B. Make an exact 10× dilution: 25.00 mL → 250.0 mL'}</b>
        <span>${p.r ? `✓ handed in: <b>${p.r.pct}%</b>` : 'not done yet'}</span><button class="primary" data-go="${p.id}">${p.r ? 'Redo' : 'Open bench (Exam mode)'}</button></div>`).join('')}</div>
      <h3>Part 2 · Multiple choice (${M.mc.length} questions)</h3><div class="mcs">${M.mc.map((m, i) => `<div class="mq" data-i="${i}"><p class="qtext"><b>${i + 1}.</b> ${m.q}</p>${m.opts.map((o, j) => `<label class="mopt"><input type="radio" name="mc${i}" value="${j}" ${M.a['mc' + i] == j ? 'checked' : ''} ${M.done ? 'disabled' : ''}> ${o}</label>`).join('')}<div class="fb" hidden></div></div>`).join('')}</div>
      <h3>Part 3 · Short answer (${M.sa.length} questions)</h3><p class="note">Answer in 1–3 sentences, like on paper. You mark these yourself after handing in.</p>
      <div class="sas">${M.sa.map((s, i) => `<div class="sq" data-i="${i}"><p class="qtext"><b>${M.mc.length + i + 1}.</b> ${s.q}</p><textarea rows="3" ${M.done ? 'readonly' : ''}>${(M.a['sa' + i] || '').replace(/</g, '&lt;')}</textarea><div class="keys2" hidden></div></div>`).join('')}</div>
      <h3>Part 4 · Calculations (${MOCK_W.calc}%)</h3><p class="note">Show-your-work style: carry extra digits, round only the final answer to the right sig figs.</p>
      <div class="cps">${M.calc.map((c, i) => `<div class="cp"><h4>Problem ${i + 1}</h4><div class="xintro">${c.intro}</div>${c.parts.map((p, j) => `<div class="xpart" data-k="c${i}_${j}"><p class="qtext"><b>(${L[j]})</b> ${p.q}</p><div class="cin"><input inputmode="decimal" autocomplete="off" value="${M.a[`c${i}_${j}`] || ''}" ${M.done ? 'readonly' : ''}><span class="unit">${p.unit}</span></div><div class="fb" hidden></div></div>`).join('')}</div>`).join('')}</div>
      <div class="xend"><button class="primary hand">${M.done ? 'Show my results' : 'Hand in the written paper'}</button></div><div class="mockres"></div></div>`;
    // timer
    const tm = $('.timer', view); const tick = () => { if (!document.body.contains(tm)) return clearInterval(D_MOCK.t); const s = Math.floor(((M.end || Date.now()) - M.start) / 1000), left = (M.kind === 'focus' ? 60 : MOCK_MIN) * 60 - s; tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} used · ${left >= 0 ? `${Math.floor(left / 60)} min left` : `${Math.floor(-left / 60)} min OVER`}`; tm.classList.toggle('over', left < 0); };
    clearInterval(D_MOCK.t); D_MOCK.t = setInterval(tick, 1000); tick();
    $('.reset', view).onclick = () => { if (!M.done && !confirmReset()) return; mockRecord(M); store.set('mock', null); D_MOCK.mount(view); };
    const confirmReset = () => { const b = $('.reset', view); if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = 'Click again to discard'; return false; };
    $$('[data-go]', view).forEach(b => b.onclick = () => { MODE = 'exam'; store.set('mode', 'exam'); location.hash = '#' + b.dataset.go; });
    // autosave answers
    $$('.mq input', view).forEach(r => r.onchange = () => { M.a['mc' + r.closest('.mq').dataset.i] = +r.value; save(); });
    $$('.sq textarea', view).forEach(t => t.oninput = () => { M.a['sa' + t.closest('.sq').dataset.i] = t.value; save(); });
    $$('.xpart input', view).forEach(t => t.oninput = () => { M.a[t.closest('.xpart').dataset.k] = t.value; save(); });
    const mark = () => {
      // MC
      const sec = { tech: [0, 0], skills: [0, 0] };
      M.mc.forEach((m, i) => { const pick_ = M.a['mc' + i]; const ok = pick_ === m.ans; sec[m.sec][0] += ok ? 1 : 0; sec[m.sec][1]++; const q = $(`.mq[data-i="${i}"]`, view); q.classList.add(ok ? 'right' : 'wrong');
        const fb = $('.fb', q); fb.hidden = false; fb.innerHTML = `${ok ? '<b class="okc">✓</b>' : `<b class="badc">✗ Answer: ${m.opts[m.ans]}</b>`} ${m.why}`; });
      // calcs
      let cg = 0, cm = 0, sfLost = 0;
      M.calc.forEach((c, i) => c.parts.forEach((p, j) => { const raw = M.a[`c${i}_${j}`] || ''; const v0 = parseAns(raw), v = p.abs ? Math.abs(v0) : v0;
        const ok = !isNaN(v) && (Math.abs(v - p.ans) <= Math.abs(p.ans) * (p.tol || 0.005) || Math.abs(v - parseAns(sfPlain(p.ans, p.n))) <= Math.abs(p.ans) * 1e-6); const sfr = sigFigs(raw) === p.n;
        cm++; if (ok) { cg += sfr ? 1 : 0.75; if (!sfr) sfLost++; }
        const q = $(`.xpart[data-k="c${i}_${j}"]`, view); q.classList.add(ok ? 'right' : 'wrong'); const fb = $('.fb', q); fb.hidden = false;
        fb.innerHTML = (ok ? `<b class="okc">✓</b>` : `<b class="badc">✗</b>`) + ` Answer: <b class="mono">${sf(p.ans, p.n)} ${p.unit}</b>${ok && !sfr ? ` <span class="warnc">(−¼: report ${p.n} sig figs)</span>` : ''}<div class="sol"><b>Worked solution</b>${steps(p.sol)}</div>`; }));
      // short answers: reveal key points, self-tick
      M.sa.forEach((s, i) => { const K = $(`.sq[data-i="${i}"] .keys2`, view); K.hidden = false; const got = (M.a['sak' + i] || []);
        K.innerHTML = `<p class="note">Tick each key point your answer covered:</p>${s.keys.map((k, j) => `<label class="kp"><input type="checkbox" data-j="${j}" ${got.includes(j) ? 'checked' : ''}> ${k}</label>`).join('')}`;
        $$('input', K).forEach(cb => cb.onchange = () => { M.a['sak' + i] = $$('input:checked', K).map(x => +x.dataset.j); save(); total(); }); });
      const total = () => {
        const saG = M.sa.reduce((a, s, i) => a + (M.a['sak' + i] || []).length, 0), saM = M.sa.reduce((a, s) => a + s.keys.length, 0);
        const techPct = (sec.tech[0] / sec.tech[1]) * 0.6 + (saG / saM) * 0.4, skillPct = sec.skills[1] ? sec.skills[0] / sec.skills[1] : null, calcPct = cg / cm;
        const pr = prac.filter(p => p.r); const pracPct = pr.length ? pr.reduce((a, p) => a + p.r.pct, 0) / 100 / 2 : null;
        const parts = [['Practical', pracPct, MOCK_W.practical, pr.length < 2 ? `${pr.length}/2 benches done in Exam mode` : prac.map(p => `${p.id} ${p.r.pct}%`).join(', ')],
          ['Techniques (MC + short answer)', techPct, MOCK_W.tech, `MC ${sec.tech[0]}/${sec.tech[1]} · short answer ${saG}/${saM} key points`],
          ['Calculations', calcPct, MOCK_W.calc, `${fmt1(cg)}/${cm} parts${sfLost ? ` · ${sfLost} lost sig-fig marks` : ''}`],
          ['Observations, errors & data', skillPct, MOCK_W.skills, sec.skills[1] ? `${sec.skills[0]}/${sec.skills[1]}` : 'not in this exam']];
        const counted = parts.filter(p => p[1] != null), wsum = counted.reduce((a, p) => a + p[2], 0), score = counted.reduce((a, p) => a + p[1] * p[2], 0) / wsum * 100;
        const weakest = counted.slice().sort((a, b) => a[1] - b[1])[0];
        $('.mockres', view).innerHTML = `<div class="pane rep"><h3>Mock result: ${Math.round(score)}%${pr.length < 2 ? ' <small class="muted">(practical not complete)</small>' : ''}</h3>
          <table class="dtab"><thead><tr><th>Section</th><th>Weight</th><th>Score</th><th>Detail</th></tr></thead><tbody>${parts.map(p => `<tr><td>${p[0]}</td><td>${p[2]}%</td><td>${p[1] == null ? '—' : Math.round(p[1] * 100) + '%'}</td><td style="text-align:left">${p[3]}</td></tr>`).join('')}</tbody></table>
          <p>Weakest area: <b>${weakest[0]}</b>. Review the red items above, then drill it: ${{ 'Practical': '<a href="#titration">Titration bench</a>', 'Techniques (MC + short answer)': '<a href="#whys">Experiment whys</a> · <a href="#guide">Speedrun</a>', 'Calculations': '<a href="#calcexam">Exam-style calculations</a>', 'Observations, errors & data': '<a href="#errors">Error direction</a> · <a href="#recording">Recording data</a>' }[weakest[0]]}.</p>
          <button class="primary again">New mock (fresh questions)</button></div>`;
        $('.again', view).onclick = () => { mockRecord(M); store.set('mock', null); D_MOCK.mount(view); };
        saveDrill('mock', Math.round(score)); };
      total(); };
    $('.hand', view).onclick = () => { if (!M.done) { M.done = true; M.end = Date.now(); save(); D_MOCK.mount(view); return; } mark(); $('.hand', view).hidden = true; };
    if (M.done) { mark(); $('.hand', view).hidden = true; }
  } };
