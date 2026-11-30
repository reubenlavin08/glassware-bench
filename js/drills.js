/* drills.js — quick-fire practice that does not need the bench. */
'use strict';
function scaleSvg(v, kind = 'buret') {
  const W = 240, H = 300, mid = H / 2, cx = 100, tw = 54, px = 90, cen = v + rand(-0.35, 0.35);
  const y = r => mid + (r - cen) * px;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="magnified buret scale"><rect x="${cx - tw / 2}" y="0" width="${tw}" height="${H}" fill="rgba(215,235,248,.5)" stroke="#7da3bd" stroke-width="2"/>`;
  const my = y(v);
  s += `<path d="M${cx - tw / 2},${my - 10} Q${cx},${my + 10} ${cx + tw / 2},${my - 10} L${cx + tw / 2},${H} L${cx - tw / 2},${H}Z" fill="#b9dcf2" opacity=".9"/><path d="M${cx - tw / 2},${my - 10} Q${cx},${my + 10} ${cx + tw / 2},${my - 10}" fill="none" stroke="#203445" stroke-width="2"/>`;
  for (let k = Math.ceil((cen - 1.8) * 10); k <= Math.floor((cen + 1.8) * 10); k++) { const r = k / 10; if (r < 0 || r > 50) continue; const yy = y(r); const maj = k % 10 === 0, half = k % 5 === 0;
    s += `<line x1="${cx - tw / 2}" x2="${cx - tw / 2 + (maj ? tw : half ? tw * .62 : tw * .4)}" y1="${yy}" y2="${yy}" stroke="#13202b" stroke-width="${maj ? 1.5 : 1}"/>`; if (maj) s += `<text x="${cx + tw / 2 + 8}" y="${yy + 5}" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="600" fill="#13202b">${Math.round(r)}</text>`; }
  return s + '</svg>';
}
const D_READ = { id: 'reading', title: 'Buret reading', tag: 'Drill', blurb: 'Read 10 magnified burets to 2 decimal places. Answers within ±0.02 mL count.',
  mount(view) { const st = { i: 0, ok: 0, N: 10, vals: Array.from({ length: 10 }, () => +rand(0.4, 49.6).toFixed(3)), answered: false };
    view.innerHTML = `<div class="drill pane"><h2>Buret reading</h2><p class="note">Read the bottom of the meniscus. Numbered lines are whole mL; small lines are 0.1 mL; estimate the second decimal place.</p><div class="drow"><div class="svgbox"></div><div class="dside"><div class="mono cnt"></div><label>Your reading (mL)<input id="dr-in" inputmode="decimal" autocomplete="off"></label><button class="primary go">Check</button><div class="fb" hidden></div></div></div></div>`;
    const draw = () => { $('.svgbox', view).innerHTML = scaleSvg(st.vals[st.i]); $('.cnt', view).textContent = `Reading ${st.i + 1} of ${st.N} · score ${st.ok}`; $('#dr-in').value = ''; $('#dr-in').focus({ preventScroll: true }); };
    $('.go', view).onclick = () => { const fb = $('.fb', view);
      if (st.answered) { st.answered = false; st.i++; fb.hidden = true; $('.go', view).textContent = 'Check'; if (st.i >= st.N) { saveDrill('reading', Math.round(100 * st.ok / st.N)); $('.dside', view).innerHTML = `<p class="big">${st.ok}/${st.N}</p><button class="primary">Another set</button>`; $('.dside button', view).onclick = () => D_READ.mount(view); return; } draw(); return; }
      const raw = $('#dr-in').value.trim(), v = st.vals[st.i]; const ok = Math.abs(num(raw) - v) <= 0.0205 && decimals(raw) === 2; if (ok) st.ok++; st.answered = true; fb.hidden = false;
      fb.innerHTML = ok ? `<b class="okc">✓ Correct.</b> Accepted ${(v - .02).toFixed(2)}–${(v + .02).toFixed(2)} mL.` : `<b class="badc">✗</b> It reads about <b class="mono">${v.toFixed(2)}</b> mL.${decimals(raw) !== 2 ? ' Always write exactly 2 decimal places.' : ''} ${Math.abs(num(raw) - v) > 0.5 ? 'Remember the scale gets bigger going DOWN the buret.' : ''}`; $('.go', view).textContent = st.i + 1 < st.N ? 'Next' : 'See score'; };
    $('#dr-in').addEventListener('keydown', e => { if (e.key === 'Enter') $('.go', view).click(); }); draw(); } };
const ERRQ = [
  ['The buret was rinsed with DI water only, not NaOH, before titrating HCl.', 'high', 'Water left inside dilutes the NaOH, so more volume is needed to reach the endpoint. A larger V(NaOH) gives a calculated [HCl] that is too high.'],
  ['An air bubble in the buret tip came out during the titration.', 'high', 'The reading jumps as the bubble leaves without that volume entering the flask. Recorded V(NaOH) too large → [HCl] too high.'],
  ['You titrated past the endpoint to a dark pink.', 'high', 'Extra NaOH is counted as if it reacted with HCl → [HCl] too high.'],
  ['The Erlenmeyer flask had some DI water in it before the HCl was pipetted in.', 'none', 'The moles of HCl in the flask are unchanged, so the endpoint volume is unchanged.'],
  ['You blew out the last drop of a 25.00 mL volumetric pipet of HCl.', 'high', 'More than 25.00 mL went in, but you calculate with 25.00 mL. More NaOH is needed → [HCl] too high.'],
  ['The volumetric pipet was wet inside and not rinsed with the HCl.', 'low', 'The HCl delivered is diluted: fewer moles, less NaOH needed → [HCl] too low.'],
  ['You read the INITIAL buret volume looking down from above the meniscus (final reading fine).', 'high', 'Looking down makes the reading too low. V = final − initial becomes too large → [HCl] too high.'],
  ['You went past the mark on the KHP volumetric flask but used it anyway.', 'high', 'The real [KHP] is lower than the value you calculate with 100.00 mL, so your reported [KHP] is too high.'],
  ['Some dissolved KHP stayed in the beaker (not rinsed into the flask).', 'high', 'Fewer moles reached the flask than you weighed, so your reported [KHP] is too high.'],
  ['You filled the volumetric flask to the mark while the solution was still warm.', 'low', 'It shrinks as it cools, so it ends below the mark: the real concentration is higher than you report. Reported [KHP] too low.'],
  ['The PbSO₄ precipitate was still damp when weighed (gravimetric lead analysis).', 'high', 'Water adds mass → mass of Pb and % Pb too high.'],
  ['Some fine PbSO₄ passed through the crucible frit.', 'low', 'Lost precipitate → mass too low → % Pb too low.'],
  ['The alum crystals were still wet when weighed (synthesis yield).', 'high', 'Water adds mass → % yield too high.'],
  ['The cuvette had fingerprints in the light path.', 'high', 'Absorbance reads too high → concentration from Beer\'s law too high.'],
  ['You measured the 25 mL HCl aliquot with a graduated cylinder instead of a pipet.', 'none', 'No set direction: the volume is less precise (about ±1%), a random error rather than a systematic one.'],
  ['You weighed the KHP by difference with an analytical balance whose door was open, but the reading was stable both times.', 'none', 'Once stable, a constant offset cancels in m₁ − m₂. It is still poor technique: close the doors.']
];
const D_ERR = { id: 'errors', title: 'Error direction', tag: 'Drill', blurb: 'For 16 lab mistakes, decide whether the reported result goes too high, too low, or is not affected.',
  mount(view) { const st = { i: 0, ok: 0, order: ERRQ.map((_, i) => i).sort(() => Math.random() - .5), locked: false };
    const draw = () => { const q = ERRQ[st.order[st.i]]; view.innerHTML = `<div class="drill pane"><h2>Error direction</h2><p class="note">Question ${st.i + 1} of ${ERRQ.length} · score ${st.ok}</p><p class="q">${q[0]}</p><div class="btns"><button data-v="high">Result too HIGH</button><button data-v="low">Result too LOW</button><button data-v="none">No effect / random only</button></div><div class="fb" hidden></div></div>`;
      $$('[data-v]', view).forEach(b => b.onclick = () => { if (st.locked) return; st.locked = true; const ok = b.dataset.v === q[1]; if (ok) st.ok++; const fb = $('.fb', view); fb.hidden = false;
        fb.innerHTML = `<b class="${ok ? 'okc' : 'badc'}">${ok ? '✓ Correct' : '✗ Answer: ' + { high: 'too high', low: 'too low', none: 'no effect / random' }[q[1]]}.</b> ${q[2]}<div><button class="primary nx">${st.i + 1 < ERRQ.length ? 'Next' : 'See score'}</button></div>`;
        $('.nx', view).onclick = () => { st.locked = false; st.i++; if (st.i >= ERRQ.length) { saveDrill('errors', Math.round(100 * st.ok / ERRQ.length)); view.innerHTML = `<div class="drill pane"><h2>Error direction</h2><p class="big">${st.ok}/${ERRQ.length}</p><button class="primary again">Try again</button></div>`; $('.again', view).onclick = () => D_ERR.mount(view); return; } draw(); }; }); };
    draw(); } };
const OBSQ = [
  ['The NaOH solution was clear and colourless.', 'qual', 'Describes appearance in words: a qualitative observation.'],
  ['Mass of weigh boat and KHP: 3.1218 g', 'quant', 'A measured number with units: quantitative data, goes in the data table.'],
  ['25.00 mL of HCl was pipetted into the flask.', 'action', 'This is something you did, not something you saw: an action, not an observation.'],
  ['The solution turned faint pink and stayed pink for 30 seconds.', 'qual', 'A colour change described in words: qualitative.'],
  ['The KHP was a white crystalline powder.', 'qual', 'Colour and state in words: qualitative.'],
  ['The gas given off was hydrogen.', 'concl', 'Naming what the gas is, is a conclusion. Observe what you see (bubbles, colourless gas), not what you think it is.'],
  ['Initial buret reading: 0.42 mL', 'quant', 'A reading with units: quantitative data.'],
  ['Some solution splashed onto the bench while pouring.', 'err', 'An observed error: record it in observations, with its likely effect on the result.'],
  ['The watch glass was placed on the beaker.', 'action', 'An action. The observation would be what happened next (e.g. droplets condensed on it).'],
  ['Droplets of liquid condensed on the underside of the watch glass.', 'qual', 'What you saw: qualitative.'],
  ['The crucible was handled with bare fingers.', 'err', 'An observed error: oil from fingers adds mass.'],
  ['The reaction was exothermic.', 'concl', 'A conclusion. The observation is "the beaker felt warm".']
];
const OBSLAB = { qual: 'Qualitative observation', quant: 'Quantitative data', action: 'Action (not an observation)', concl: 'Conclusion (not an observation)', err: 'Observed error' };
const D_OBS = { id: 'observations', title: 'Observations', tag: 'Drill', blurb: 'Sort 12 notebook statements: qualitative observation, quantitative data, action, conclusion or observed error.',
  mount(view) { const st = { i: 0, ok: 0, order: OBSQ.map((_, i) => i).sort(() => Math.random() - .5), locked: false };
    const draw = () => { const q = OBSQ[st.order[st.i]]; view.innerHTML = `<div class="drill pane"><h2>Observations</h2><p class="note">Statement ${st.i + 1} of ${OBSQ.length} · score ${st.ok}. What kind of notebook entry is this?</p><p class="q">“${q[0]}”</p><div class="btns">${Object.entries(OBSLAB).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('')}</div><div class="fb" hidden></div></div>`;
      $$('[data-v]', view).forEach(b => b.onclick = () => { if (st.locked) return; st.locked = true; const ok = b.dataset.v === q[1]; if (ok) st.ok++; const fb = $('.fb', view); fb.hidden = false;
        fb.innerHTML = `<b class="${ok ? 'okc' : 'badc'}">${ok ? '✓ Correct' : '✗ ' + OBSLAB[q[1]]}.</b> ${q[2]}<div><button class="primary nx">${st.i + 1 < OBSQ.length ? 'Next' : 'See score'}</button></div>`;
        $('.nx', view).onclick = () => { st.locked = false; st.i++; if (st.i >= OBSQ.length) { saveDrill('observations', Math.round(100 * st.ok / OBSQ.length)); view.innerHTML = `<div class="drill pane"><h2>Observations</h2><p class="big">${st.ok}/${OBSQ.length}</p><button class="primary again">Try again</button></div>`; $('.again', view).onclick = () => D_OBS.mount(view); return; } draw(); }; }); };
    draw(); } };
function saveDrill(id, pct) { const best = store.get('best', {}); best[id] = best[id] || {}; if (!(best[id].practice >= pct)) best[id].practice = pct; store.set('best', best); }
const DRILLS = [D_MOCK, D_GUIDE, D_WHY, D_CALCX, D_CALC, D_SA, D_DATA, D_READ, D_ERR, D_OBS];
