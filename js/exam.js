/* exam.js — short-answer technique questions, recording-data drill, and the exam-sections hub. */
'use strict';
/* [question, key points the answer must contain] — self-marked */
const SAQ = [
  ['Why is a volumetric pipet rinsed with the sample solution before use?', ['DI water left inside from washing would dilute the sample', 'Rinsing with the sample replaces that water, so the concentration delivered is correct']],
  ['Why must you NOT blow out the last drop from a volumetric pipet?', ['It is calibrated to deliver by gravity flow only', 'The drop left in the tip is included in the calibration', 'Blowing it out delivers more than 25.00 mL']],
  ['Why is the sample poured into a clean, dry beaker instead of pipetting from the stock bottle?', ['Pipetting from the stock bottle could contaminate the stock', 'A dry beaker does not dilute the sample (or rinse a wet one 3× with the sample)']],
  ['Why is the funnel removed from the top of the buret before titrating?', ['Drops from the funnel could fall into the buret', 'That would change the volume reading (false reading)']],
  ['Why must the air bubble be removed from the buret tip?', ['If it leaves during the titration the reading drops without that volume entering the flask', 'The recorded volume would be too large']],
  ['Why is the buret rinsed with the titrant after washing with water?', ['Water left inside would dilute the titrant', 'A diluted titrant needs more volume → wrong (too high) concentration of the analyte']],
  ['How do you read a buret correctly?', ['Buret straight in the clamp', 'Eye level with the bottom of the meniscus (avoid parallax)', 'White card / black line behind it', 'Read to 2 decimal places']],
  ['What is the endpoint of a phenolphthalein titration and how do you know you reached it?', ['A colour change: colourless → faint pink', 'The palest pink that persists for 30 s']],
  ['What is the difference between the endpoint and the equivalence point?', ['Equivalence point: reactants combined in exact stoichiometric amounts', 'Endpoint: the colour change you observe', 'A good titration makes the endpoint as close as possible to the equivalence point']],
  ['Why rinse the walls of the Erlenmeyer flask with DI water near the endpoint?', ['Drops may have splashed onto the walls and not reacted', 'Rinsing them in makes sure the true endpoint is reached', 'Adding water does not change the moles, so the result is not affected']],
  ['Why is a magnetic stirrer used at low speed?', ['Keeps the solution mixed so the titrant reacts', 'Low speed avoids splashing up the walls']],
  ['What is a standard solution?', ['A solution whose concentration is known to at least 4 significant figures']],
  ['Why weigh by difference?', ['Some solid sticks to the weigh boat and never reaches the beaker', 'Mass transferred = mass before − mass after gives the exact mass that went in']],
  ['What do you do if you fill a volumetric flask past the mark? Why?', ['Start again', 'The concentration is now lower than calculated (unknown)', 'Pouring some out would remove solute too']],
  ['Why is the volumetric flask inverted about 20 times while holding the stopper?', ['To mix the solution thoroughly so it is uniform', 'Holding the stopper prevents leaks/loss of solution']],
  ['How is a solid transferred quantitatively into a volumetric flask?', ['Dissolve it in a little DI water in a beaker', 'Pour down a stirring rod through a funnel', 'Rinse beaker, rod and funnel 3× with DI water into the flask']],
  ['Why are objects weighed at room temperature and with the balance doors closed?', ['Warm objects create convection currents that lift the pan → reads too light', 'Closed doors stop air currents → stable reading']],
  ['Why use a sintered glass crucible instead of filter paper for a gravimetric analysis?', ['Glass can be oven-dried at high temperature (paper decomposes)', 'The solid stays in the crucible — no transfer losses']],
  ['Why is the filter paper wetted before a Buchner (vacuum) filtration?', ['It seals the paper flat over all the holes', 'So solid cannot pass under/around the paper']],
  ['Explain the difference between systematic and random error, with an example of each.', ['Systematic: flaw in equipment/method, same direction every time, affects accuracy (e.g. miscalibrated balance)', 'Random: equal chance + or −, cannot be eliminated, affects precision (e.g. balance reading varying by 0.0002 g)', 'Mistakes like spills are neither — redo the step']],
  ['What is parallax error and how do you avoid it?', ['Reading a scale from above or below the meniscus gives a wrong value', 'Keep your eye level with the bottom of the meniscus']],
  ['Why is the analytical wavelength chosen at the maximum absorbance in colourimetry?', ['Greatest sensitivity: biggest change in A per change in concentration', 'Beer’s law A = εlc gives a straight calibration line']],
];
const D_SA = { id: 'shortanswer', title: 'Short-answer techniques', tag: 'Drill', blurb: 'Answer in your own words, then tick the key points you hit.',
  mount(view) {
    const order = SAQ.map((q, i) => i).sort(() => Math.random() - 0.5); const st = { i: 0, pts: 0, max: 0 };
    view.innerHTML = `<div class="drill pane sa"><h2>Short-answer technique questions</h2><p class="note">Write (or say) your answer first. Then reveal the key points and tick the ones you actually said — that is how a TA marks it.</p><div class="saq"></div></div>`;
    const Q = $('.saq', view);
    const show = () => { if (st.i >= order.length) { saveDrill('shortanswer', Math.round(100 * st.pts / Math.max(1, st.max))); Q.innerHTML = `<p class="big">${st.pts}/${st.max} key points</p><button class="primary">Go again</button>`; $('button', Q).onclick = () => D_SA.mount(view); return; }
      const [q, keys] = SAQ[order[st.i]];
      Q.innerHTML = `<div class="mono cnt">Question ${st.i + 1} of ${order.length} · ${st.pts}/${st.max} points so far</div><p class="gq">${q}</p><textarea rows="4" placeholder="Your answer…"></textarea><button class="primary rev">Show key points</button><div class="keys2" hidden></div>`;
      $('textarea', Q).focus({ preventScroll: true });
      $('.rev', Q).onclick = () => { const K = $('.keys2', Q); K.hidden = false; $('.rev', Q).hidden = true;
        K.innerHTML = `<p class="note">Tick each point your answer covered:</p>${keys.map((k, j) => `<label class="kp"><input type="checkbox" data-j="${j}"> ${k}</label>`).join('')}<button class="primary nx">Next question</button>`;
        $('.nx', K).onclick = () => { const got = $$('input:checked', K).length; st.pts += got; st.max += keys.length; st.i++; show(); }; }; };
    show();
  } };

/* recording data: [question, options (first is correct), explanation] */
const DATAQ = [
  ['The meniscus in a buret sits exactly on the 23.4 line. You record…', ['23.40 mL', '23.4 mL', '23.400 mL', '23 mL'], 'Burets are always recorded to 2 decimal places, even when the second digit is 0.'],
  ['The analytical balance shows 2.0386 g. You record…', ['2.0386 g', '2.04 g', '2.039 g', '2 g'], 'Analytical balance masses are always 4 decimal places.'],
  ['The volume delivered by a 25 mL volumetric pipet is recorded as…', ['25.00 mL', '25 mL', '25.0 mL', '25.000 mL'], '25.00 ± 0.03 mL — two decimal places.'],
  ['The volume of a 250 mL volumetric flask is recorded as…', ['250.0 mL', '250 mL', '250.00 mL', '0.25 L'], '250.0 ± 0.12 mL; 250 mL (2 sf) would imply ±10 mL.'],
  ['Initial buret reading 0.66 mL, final 24.58 mL. Volume delivered =', ['23.92 mL', '23.9 mL', '25.24 mL', '24.58 mL'], 'Final − initial, keeping 2 decimal places.'],
  ['A top-loading balance reads 1.5 g of copper sulfate. In the data table you write…', ['The mass as displayed, with its unit (e.g. 1.52 g)', 'About 1.5 grams', '1.5', 'Enough copper sulfate'], 'Data = numbers with units and the precision of the instrument.'],
  ['How should one-half gram be written?', ['0.50 g', '.50 g', '.5 g', '0.5000 g'], 'Always a leading zero (a lost decimal point in .50 reads as 50).'],
  ['“The NaOH solution was clear and colourless” belongs in…', ['The observations section', 'The data table', 'The conclusion', 'Nowhere'], 'Qualitative (words) → observations.'],
  ['“Mass of crucible = 31.2214 g” belongs in…', ['The data table', 'The observations section', 'The discussion only', 'Nowhere'], 'Quantitative (numbers) → data table.'],
  ['You spilled a few drops of the KHP solution. You should…', ['Record it in the observations and redo the step if possible', 'Call it a random error', 'Ignore it', 'Call it a systematic error'], 'Spills are mistakes, not experimental errors.'],
  ['Which is an observation (not an action)?', ['Liquid condensed on the watch glass', 'The watch glass was put on the beaker', '5 mL of acetic acid was added', 'The solution was heated for 5 minutes'], 'An observation describes what you saw happen, not what you did.'],
  ['You wrote the wrong number in your data table. You…', ['Cross it out with one line and write the correct value beside it', 'Erase it', 'Use correction fluid', 'Tear out the page'], 'Original data must stay readable.'],
  ['Three titres: 23.92, 23.88, 24.31 mL. Which do you use?', ['23.92 and 23.88 — they agree within 0.15 mL', 'All three averaged', 'Only 24.31', 'The largest'], 'Use concordant trials; 24.31 is an outlier.'],
  ['The gas released smelled like rotten eggs. In observations you write…', ['A gas with a rotten-egg smell was given off', 'H₂S gas was produced', 'Nothing — smells are not observations', 'The reaction made sulfur'], 'Describe it; naming the gas is a conclusion.'],
];
const D_DATA = { id: 'recording', title: 'Recording data', tag: 'Drill', blurb: 'Decimals, units, data table vs observations.',
  mount(view) {
    const order = DATAQ.map((q, i) => i).sort(() => Math.random() - 0.5); const st = { i: 0, ok: 0, ans: false };
    view.innerHTML = `<div class="drill pane rd"><h2>Recording data & observations</h2><div class="rdq"></div></div>`; const Q = $('.rdq', view);
    const show = () => { if (st.i >= order.length) { saveDrill('recording', Math.round(100 * st.ok / order.length)); Q.innerHTML = `<p class="big">${st.ok}/${order.length}</p><button class="primary">Go again</button>`; $('button', Q).onclick = () => D_DATA.mount(view); return; }
      const [q, opts, why] = DATAQ[order[st.i]]; const sh = opts.map((o, j) => j).sort(() => Math.random() - 0.5); st.ans = false;
      Q.innerHTML = `<div class="mono cnt">Question ${st.i + 1} of ${order.length} · ${st.ok} right</div><p class="gq">${q}</p><div class="gopts">${sh.map(j => `<button class="gopt" data-j="${j}">${opts[j]}</button>`).join('')}</div><div class="fb" hidden></div>`;
      $$('.gopt', Q).forEach(b => b.onclick = () => { if (st.ans) return; st.ans = true; const ok = +b.dataset.j === 0; if (ok) st.ok++;
        $$('.gopt', Q).forEach(x => { x.disabled = true; if (+x.dataset.j === 0) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
        const fb = $('.fb', Q); fb.hidden = false; fb.innerHTML = `${ok ? '<b class="okc">✓</b>' : '<b class="badc">✗</b>'} ${why} <button class="primary nx">Next</button>`; $('.nx', fb).onclick = () => { st.i++; show(); }; }); };
    show();
  } };

/* the four parts of the final, with the tools for each */
const EXAM_PARTS = [
  { t: 'Practical — volumetric glassware', w: 'Highest', pct: 35, links: [['#guide', 'Speedrun cards 1–8'], ['#pipet', 'Pipet bench'], ['#titration', 'Titration bench'], ['#standard', 'Standard solution bench'], ['#dilution', 'Dilution bench'], ['#serological', 'Serological bench'], ['#reading', 'Buret reading']] },
  { t: 'Techniques — short answer & multiple choice', w: 'High', pct: 25, links: [['#whys', 'Experiment whys (Exp 1–4)'], ['#guide', 'Speedrun quizzes (all 15)'], ['#shortanswer', 'Short-answer questions']] },
  { t: 'Calculations — pre-lab & in-lab, any experiment (dilutions yes, not Exp 3 in-lab)', w: 'High', pct: 25, links: [['#calcexam', 'Exam-style problems'], ['#calcs', 'Quick drills']] },
  { t: 'Skills — observations, errors & recording data', w: 'Medium', pct: 15, links: [['#observations', 'Observations'], ['#errors', 'Error direction'], ['#recording', 'Recording data']] },
];
function examHubHtml() {
  const best = store.get('best', {}), gd = store.get('guideDone', {});
  const score = id => id === '#guide' ? `${Object.keys(gd).length}/${GUIDE.length}` : (best[id.slice(1)] && (best[id.slice(1)].practice ?? best[id.slice(1)].exam) != null ? `${best[id.slice(1)].practice ?? best[id.slice(1)].exam}%` : '');
  return `<section class="hub"><h3>The final, part by part</h3><a class="mockcta" href="#mock"><b>Take the full mock exam →</b><span>90 min · titration + dilution practical, then a written paper built from what past students say is on it</span></a><p class="note">1.5 h, closed book. Bring a lab coat, safety glasses and a non-programmable calculator. Check your section’s date, time and room.</p>
    <div class="parts">${EXAM_PARTS.map((p, k) => `<div class="part"><div class="ph"><span class="pn">${k + 1}</span><b>${p.t}</b></div><div class="pw"><span class="pill">${p.w}</span> ~${p.pct}% of study time</div>
      <div class="pl">${p.links.map(([h, l]) => { const s = score(h); return `<a href="${h}">${l}${s ? ` <small>${s}</small>` : ''}</a>`; }).join('')}</div></div>`).join('')}</div></section>`;
}
