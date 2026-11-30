/* whys.js — "why do we do this step / add this reagent?" for each experiment (from the Exp 1–4 overviews' purple questions).
   Students who took the final say the written part asks exactly these. Self-marked like the short-answer drill. */
'use strict';
const WHYQ = [
  // Exp 1 — gravimetric lead
  ['Exp 1', 'What is the aim of Exp 1, and why does lead matter?', ['Find the % lead in an unknown solid by gravimetric analysis (precipitate PbSO₄ and weigh it)', 'Lead is toxic (e.g. kidney failure at high blood levels), so contaminated water is a health risk']],
  ['Exp 1', 'Why pre-weigh the sample on the top-loading balance before the analytical balance?', ['Quick and rough: gets close to the target (~0.8 g) without wasting time on the slow analytical balance', 'The exact mass is then found by difference on the analytical balance (4 decimal places)']],
  ['Exp 1', 'Why is the sample dissolved with acetic acid (acidic conditions)?', ['Pb²⁺ hydrolyzes in water: Pb²⁺ + H₂O → Pb(OH)⁺ + H⁺', 'Extra H⁺ pushes that equilibrium back (Le Chatelier), so lead stays as Pb²⁺ and precipitates fully as PbSO₄']],
  ['Exp 1', 'Why deionized water, and why does its volume not need to be measured accurately?', ['Tap water has ions (e.g. sulfate, chloride) that could react or add mass', 'The water only dissolves the sample; the lead is all weighed at the end, so volume does not enter the calculation']],
  ['Exp 1', 'Why is excess Na₂SO₄ added, and why is it measured only roughly (graduated cylinder)?', ['Excess sulfate makes sure ALL the Pb²⁺ precipitates (calculated as if the whole sample were lead)', 'Extra sulfate stays dissolved and is washed away, so the exact amount does not matter']],
  ['Exp 1', 'What is digestion and why is it done?', ['Keeping the precipitate hot (gentle boil ~10 min) under a watch glass', 'Small particles dissolve and larger ones grow → easier to filter, fewer particles pass through the crucible, purer solid']],
  ['Exp 1', 'Why cover the beaker with a watch glass while heating?', ['Prevents loss of solution by spattering/bumping', 'Keeps dust/contaminants out and reduces evaporation']],
  ['Exp 1', 'Why rinse the stirring rod and watch glass into the beaker/crucible?', ['Precipitate sticks to them', 'Quantitative transfer: any PbSO₄ left behind makes the % Pb too low']],
  ['Exp 1', 'Why is the crucible handled with tongs/paper and weighed at room temperature?', ['Oils from fingers add mass', 'A warm crucible weighs too little: rising hot air (convection/buoyancy) pushes up on the pan']],
  ['Exp 1', 'Why wash the precipitate with ethanol at the end?', ['Ethanol removes/replaces the water in the precipitate', 'It evaporates quickly under suction, so the solid dries faster and completely before weighing']],
  ['Exp 1', 'Why weigh the crucible before AND after on the same analytical balance?', ['Mass of PbSO₄ = (crucible + solid) − (empty crucible)', 'Same balance cancels any calibration difference between balances']],
  ['Exp 1', 'Why poke a hole in the foil lid when the crucible goes in the oven?', ['Lets water/ethanol vapour escape so the solid dries', 'The foil still keeps dust out']],
  // Exp 2 — titration
  ['Exp 2', 'Why is KHP used to standardize NaOH instead of just weighing NaOH?', ['KHP is a primary standard: very pure, stable, does not absorb water or CO₂, high molar mass (small weighing error)', 'NaOH is hygroscopic and absorbs CO₂, so its mass/concentration cannot be known exactly']],
  ['Exp 2', 'Why is the ~1 M HCl (and ~1 M NaOH) diluted about 10× before titrating?', ['Titrant and sample should be similar concentrations so the endpoint takes ~25 mL', 'A tiny endpoint volume (~2.5 mL) would make the ±0.02 mL reading error a large % error']],
  ['Exp 2', 'Why must the HCl dilution use a volumetric pipet + volumetric flask, but the NaOH dilution can use a graduated cylinder?', ['HCl is the unknown: the dilution factor must be exact (4 sig figs) to back-calculate the original', 'NaOH is standardized afterwards against KHP, so its rough concentration does not matter']],
  ['Exp 2', 'Why does adding ~50 mL of water to the flask before titrating not change the result?', ['It does not change the MOLES of acid in the flask', 'The endpoint depends only on moles (1 : 1 reaction), not on concentration']],
  ['Exp 2', 'Why phenolphthalein, and what does the endpoint look like?', ['It is colourless in acid and pink in base, changing near the equivalence point of a strong base titration', 'Endpoint = the palest pink that lasts ~30 s']],
  ['Exp 2', 'Why do at least two titrations that agree within 0.15 mL?', ['Shows the result is precise/reproducible', 'If two do not agree, do another trial and use the agreeing ones']],
  ['Exp 2', 'Why cool the KHP solution before filling the volumetric flask to the mark?', ['The flask is calibrated at 20 °C', 'Warm liquid has expanded; when it cools the volume shrinks below the mark → concentration wrong']],
  ['Exp 2', 'Why never pipet directly from the volumetric flask or stock bottle?', ['Could contaminate the whole solution', 'Pour some into a clean, dry beaker and pipet from that']],
  // Exp 3 — dyes
  ['Exp 3', 'What is the aim of Exp 3?', ['Identify (qualitative) the dyes in a powdered drink with chromatography and absorbance spectra', 'Quantify (quantitative) the dye with a Beer’s-law calibration and compare to the ADI']],
  ['Exp 3', 'How does column chromatography separate the dyes?', ['Mobile phase (water) carries the mixture through a stationary phase (solid adsorbent)', 'Each dye interacts with the stationary phase differently, so they move at different speeds and separate']],
  ['Exp 3', 'What is the analytical wavelength and why measure there?', ['The wavelength of maximum absorbance (λmax) for that dye', 'Most sensitive: biggest change in A per change in concentration, and least affected by small wavelength errors']],
  ['Exp 3', 'Why is a blank (DI water / solvent) used?', ['Sets absorbance to zero for the cuvette + solvent', 'So the measured absorbance is due only to the dye']],
  ['Exp 3', 'Why make a set of standards (20–100%) instead of using one?', ['A calibration line (A vs concentration) shows Beer’s law holds over the range', 'The unknown’s concentration is read from the line; the unknown’s A should fall within the standards']],
  ['Exp 3', 'A red dye looks red. Which colour does it absorb most?', ['It transmits/reflects red', 'It absorbs the complementary colour (green/blue-green, ~500 nm)']],
  // Exp 4 — alum
  ['Exp 4', 'What is the aim of Exp 4, and why is it useful?', ['Convert waste aluminum into alum, KAl(SO₄)₂·12H₂O, and find the % yield', 'Recycling Al saves energy; alum is a coagulant that clears suspended solids from water (Al(OH)₃ traps particles)']],
  ['Exp 4', 'Why weigh the aluminum at the start?', ['Al is the limiting reactant: the theoretical yield is calculated from it', 'Needed for % yield']],
  ['Exp 4', 'Why is the Al + KOH step done in the fume hood?', ['Hydrogen gas (H₂) is given off — flammable', 'KOH is corrosive']],
  ['Exp 4', 'How can you speed up the Al dissolving in KOH?', ['Heat gently on the hot plate', 'Small pieces (more surface area)']],
  ['Exp 4', 'Why vacuum-filter the solution while it is still hot?', ['Removes the black insoluble impurities (e.g. iron/coating)', 'Hot keeps the product dissolved so it passes through; impurities would otherwise contaminate the alum']],
  ['Exp 4', 'Why keep the volume small (≤ 50 mL, minimal rinse water)?', ['Alum is soluble in water', 'Too much water → less alum crystallizes → lower yield']],
  ['Exp 4', 'What two jobs does the H₂SO₄ do, and what is the white precipitate that forms then dissolves?', ['Provides the sulfate ions for alum and makes the solution acidic', 'The white gel is Al(OH)₃; more acid + heat dissolves it to Al³⁺ (Al(OH)₃ is amphoteric)']],
  ['Exp 4', 'How do you get the alum to crystallize?', ['Cool the solution in an ice bath (alum is much less soluble cold)', 'If none forms, scratch the beaker bottom with a glass rod to start crystals']],
  ['Exp 4', 'Why wash the crystals with CHILLED 50% ethanol/water then ethanol, not deionized water?', ['Alum dissolves in water → washing with DI water would dissolve product and lower the yield', 'Alum is barely soluble in cold ethanol; ethanol also evaporates quickly to dry the crystals']],
  ['Exp 4', 'In the crystallization filtration, what do you keep: the crystals or the filtrate?', ['The crystals on the filter paper are the product', '(In the first hot filtration it was the opposite: keep the filtrate)']],
  ['Exp 4', 'What is recrystallization and what does crystal size tell you?', ['Dissolve in the minimum hot water to make a saturated solution, then cool slowly and undisturbed', 'Large, few crystals usually mean higher purity']],
  ['Exp 4', 'How do you show alum contains SO₄²⁻?', ['Add BaCl₂ (barium) solution to dissolved alum', 'A white precipitate of BaSO₄ forms: Ba²⁺ + SO₄²⁻ → BaSO₄(s)']],
  ['Exp 4', 'How do you show alum contains K⁺?', ['Flame test: clean the wire loop in HCl + flame until it glows, then hold alum crystals in the flame', 'K⁺ gives a purple/lilac-blue flame (Na⁺ would be intense yellow; Al gives no colour)']],
  ['Exp 4', 'How do you show alum contains Al³⁺?', ['Dissolve alum, add aluminon (red dye), then NH₄OH until basic (litmus turns blue)', 'A pink/red precipitate (lake) forms if Al³⁺ is present']],
];
const D_WHY = { id: 'whys', title: 'Experiment whys', tag: 'Drill', blurb: 'Why each step and reagent in Exp 1–4: purpose, reagents, ion tests. Self-marked.',
  mount(view) {
    const exps = ['Exp 1', 'Exp 2', 'Exp 3', 'Exp 4']; const st = { on: new Set(exps), i: 0, pts: 0, max: 0, order: [] };
    view.innerHTML = `<div class="drill pane sa calc"><h2>Experiment whys</h2><p class="note">Past students say the written part asks why each reagent/step is there (e.g. how do we know alum has K⁺, why not rinse crystals with DI water). Don't memorize exact amounts; know the reason. Answer first, then tick the key points you said.</p>
      <div class="chips">${exps.map(e => `<button class="chip on" data-k="${e}">${e}<small>${WHYQ.filter(q => q[0] === e).length} questions</small></button>`).join('')}</div><div class="saq"></div></div>`;
    const Q = $('.saq', view);
    const start = () => { st.order = WHYQ.map((q, i) => i).filter(i => st.on.has(WHYQ[i][0])).sort(() => Math.random() - 0.5); st.i = 0; st.pts = 0; st.max = 0; show(); };
    $$('.chip', view).forEach(b => b.onclick = () => { const k = b.dataset.k; if (st.on.has(k) && st.on.size > 1) st.on.delete(k); else st.on.add(k); b.classList.toggle('on', st.on.has(k)); start(); });
    const show = () => { if (st.i >= st.order.length) { saveDrill('whys', Math.round(100 * st.pts / Math.max(1, st.max))); Q.innerHTML = `<p class="big">${st.pts}/${st.max} key points</p><button class="primary">Go again</button>`; $('button', Q).onclick = start; return; }
      const [ex, q, keys] = WHYQ[st.order[st.i]];
      Q.innerHTML = `<div class="mono cnt">${ex} · question ${st.i + 1} of ${st.order.length} · ${st.pts}/${st.max} points</div><p class="gq">${q}</p><textarea rows="3" placeholder="Your answer…"></textarea><button class="primary rev">Show key points</button><div class="keys2" hidden></div>`;
      $('textarea', Q).focus({ preventScroll: true });
      $('.rev', Q).onclick = () => { const K = $('.keys2', Q); K.hidden = false; $('.rev', Q).hidden = true;
        K.innerHTML = `<p class="note">Tick each point your answer covered:</p>${keys.map((k, j) => `<label class="kp"><input type="checkbox" data-j="${j}"> ${k}</label>`).join('')}<button class="primary nx">Next question</button>`;
        $('.nx', K).onclick = () => { st.pts += $$('input:checked', K).length; st.max += keys.length; st.i++; show(); }; }; };
    start();
  } };
