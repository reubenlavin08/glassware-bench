/* guide.js — Technique speedrun: learn → put the steps in order → quick MC, for every technique on the lab final.
   Content follows the CHEM 121 technique sheets. */
'use strict';
const GUIDE = [
  { id: 'glass', t: 'Volumetric glassware & tolerances', min: 2,
    why: 'Know which glass is precise, what it measures, and how many decimals to write.',
    pts: [
      '<b>Volumetric flask</b> — <i>contains</i> one exact volume at 20 °C. 250.0 mL flask = <b>250.0 ± 0.12 mL</b> (a 250 mL beaker is ±10 mL!). Used to make standard solutions.',
      '<b>Volumetric pipet</b> — <i>delivers</i> one exact volume <b>by gravity</b>. 25 mL pipet = <b>25.00 ± 0.03 mL</b>. The drop left in the tip is part of the calibration.',
      '<b>Buret</b> — delivers <i>variable</i> volumes. 50 mL buret = <b>50.00 ± 0.05 mL</b>, 0 at the top, 50 at the bottom, read to <b>2 decimal places</b>.',
      '<b>Serological pipet</b> — graduated; volume = reading before − reading after. Less precise than a volumetric pipet.',
      'Beakers, Erlenmeyers and graduated cylinders are <b>not</b> volumetric glassware: rough volumes only.'],
    traps: ['Writing a buret reading as 23.4 instead of 23.40 (always 2 dp).', 'Using a beaker to “measure” a volume that goes into a calculation.'],
    q: [['A 250.0 mL volumetric flask is good to about…', ['± 0.12 mL', '± 0.03 mL', '± 10 mL', '± 1 mL'], 'Volumetric flask 250.0 ± 0.12 mL. ±10 mL is a beaker; ±0.03 mL is the 25 mL pipet.'],
        ['Which piece of glassware delivers a variable but precise volume?', ['Buret', 'Volumetric pipet', 'Volumetric flask', 'Beaker'], 'The buret delivers any volume from 0 to 50 mL to ±0.05 mL. A volumetric pipet delivers one fixed volume.'],
        ['A volumetric flask is calibrated to…', ['Contain its volume at 20 °C', 'Deliver its volume', 'Deliver its volume after blowing out', 'Contain ± 1 mL'], 'Flasks are “to contain” (TC). Pipets and burets are “to deliver” (TD).']] },
  { id: 'vpipet', t: 'Volumetric pipet', min: 3,
    why: 'The most-watched skill on the practical. Every step has a reason the TA will look for.',
    steps: ['Wash 3× with DI water: half-fill, hold horizontal, roll, drain through the tip',
      'Pour the sample into a clean, DRY beaker (never pipet from the stock bottle)',
      'Rinse the pipet with ~5 mL of sample: roll, drain to waste (removes water that would dilute it)',
      'Squeeze the bulb, seal it on the top, release slowly to fill ≥ 2 cm PAST the mark',
      'Pull the bulb off and seal the top with your INDEX finger (not thumb)',
      'Over the waste beaker, ease your finger: drain until the meniscus bottom sits on the mark, at eye level',
      'Touch the tip to the beaker wall to remove the hanging drop',
      'Move to the flask, touch the tip to its wall, lift your finger: drain by gravity',
      'Hold the tip on the wall ~10 s more. Do NOT blow out the last drop'],
    traps: ['Blowing out the last drop → more than 25.00 mL delivered → result too high.', 'Not rinsing with the sample → water dilutes it → fewer moles delivered.', 'Pipetting straight from the stock bottle → contaminates the stock.', 'Air bubbles: keep the tip under the surface while filling.'],
    q: [['After the pipet drains, a small drop stays in the tip. You should…', ['Leave it — it is part of the calibration', 'Blow it out with the bulb', 'Shake it out', 'Touch it to a paper towel'], 'Volumetric pipets are calibrated to deliver by gravity; the tip drop is accounted for. Blowing it out delivers too much.'],
        ['Why rinse the pipet with the sample after washing with water?', ['Water left inside would dilute the sample', 'To warm the pipet', 'To lubricate the glass', 'It is not necessary'], 'Leftover DI water dilutes the first portion drawn up → fewer moles delivered.'],
        ['Which finger seals the top of the pipet?', ['Index finger', 'Thumb', 'Any finger', 'No finger — keep the bulb on'], 'Index finger gives fine control when easing the level down to the mark.']] },
  { id: 'buret', t: 'Buret: clean, fill, read', min: 3,
    steps: ['Funnel on top, stopcock closed: add 5–10 mL DI water, tilt and roll, drain through the tip (×2–3)',
      'Rinse 2–3× with 5–10 mL of the titrant the same way (removes water that would dilute it)',
      'Close the stopcock and fill to near 0 with the funnel, over the sink',
      'Open the stopcock briefly into waste to clear the air bubble from the tip',
      'REMOVE the funnel (drips from it change the reading)',
      'Touch the tip to a beaker wall to remove the hanging drop',
      'Read the bottom of the meniscus at eye level, white card behind, to 2 dp'],
    why: 'Burets are read from the TOP down: the scale increases as you go down.',
    traps: ['Buret rinsed only with water → titrant diluted → more volume needed → [analyte] too high.', 'Air bubble in the tip leaves during the titration → volume reads too large.', 'Funnel left on top → drips raise the level mid-titration.', 'Reading from above/below → parallax error.', 'It does NOT have to start exactly at 0.00 mL — just on the scale.'],
    q: [['A buret shows the meniscus between the 23.4 and 23.5 lines, about 1/5 of the way down. You record…', ['23.42 mL', '23.4 mL', '23.6 mL', '23.42 g'], 'Two decimal places; the second is estimated (the scale gets bigger going down).'],
        ['Why remove the funnel before titrating?', ['Drops from the funnel would fall in and change the reading', 'It blocks your view of the flask', 'It slows the flow', 'It contaminates the indicator'], 'Drips from the funnel add volume that was not delivered from the reading.'],
        ['An air bubble in the tip disappears during the titration. The recorded volume is…', ['Too large', 'Too small', 'Unaffected', 'Exactly 0.05 mL low'], 'The level drops as the bubble fills, but that volume never reached the flask → V too big → [analyte] too high.']] },
  { id: 'titr', t: 'Titration & endpoint', min: 3,
    steps: ['Pipet the analyte (e.g. 25.00 mL HCl) into an Erlenmeyer flask; add a few drops of phenolphthalein',
      'Put the flask on the stirrer at LOW speed (no splashing up the walls)',
      'Record the initial buret reading to 2 dp',
      'Buret tip below the flask lip; stopcock with your non-dominant hand',
      'Add titrant quickly at first; slow to dropwise when the pink takes longer to fade',
      'Rinse the flask walls with DI water; use half-drops (rinse the drop off the tip) near the end',
      'Stop at the palest pink that lasts 30 s; wait ~30 s, then read the final volume'],
    why: 'Endpoint = colour change you see. Equivalence point = moles exactly matched. A good titration makes them the same.',
    traps: ['Dark pink = overshot → too much NaOH → [HCl] too high. An overshot trial must be repeated.', 'Water in the Erlenmeyer before titrating does NOT matter (moles of HCl unchanged).', 'Replicate trials should agree within ~0.15 mL.'],
    q: [['Phenolphthalein in the HCl flask is ___ in acid and ___ in base.', ['colourless; pink', 'pink; colourless', 'yellow; blue', 'colourless; blue'], 'The first lasting faint pink means a tiny excess of NaOH: the endpoint.'],
        ['You added DI water to the Erlenmeyer to rinse its walls. The titre volume…', ['Is unchanged', 'Increases', 'Decreases', 'Doubles'], 'Rinsing with water does not change the moles of acid, so the same NaOH is needed.'],
        ['The endpoint is the palest pink that lasts…', ['30 seconds', '1 second', '5 minutes', 'until stirring stops'], 'The technique sheet: faint colour persisting 30 s.']] },
  { id: 'std', t: 'Standard solution (volumetric flask)', min: 3,
    why: 'Standard = concentration known to ≥ 4 significant figures.',
    steps: ['Weigh the solid BY DIFFERENCE into a clean beaker (analytical balance)',
      'Dissolve it completely in a small amount of DI water with a clean stirring rod',
      'Rinse the volumetric flask, stopper and funnel 3× with DI water',
      'Pour the solution down the stirring rod through the funnel into the flask',
      'Rinse beaker, rod and funnel 3× with DI water, all rinses into the flask (quantitative transfer)',
      'Fill with water to a few cm below the mark',
      'Flask flat on the bench, eye level: add water dropwise until the meniscus bottom is on the line',
      'Stopper and invert 20×, holding the stopper, letting the bubble rise each time'],
    traps: ['Overshoot the line → you MUST start again (concentration now too low).', 'Not holding the stopper while inverting → leaks.', 'Skipping the rinses → solid left behind → real concentration lower than calculated.', 'The flask does NOT need to be dry — water is added anyway.'],
    q: [['You fill a volumetric flask 2 mm past the mark. You should…', ['Start again', 'Pour a little out', 'Use it and note it', 'Remove some with a pipet'], 'Pouring out removes solute too. The concentration is unknown → remake it.'],
        ['How do you get ALL the dissolved solid into the flask?', ['Rinse beaker, rod and funnel 3× into the flask', 'Scrape the beaker', 'Use more solid', 'Heat the beaker'], 'Quantitative transfer: every rinse goes into the flask.'],
        ['When setting the meniscus, the flask should be…', ['Flat on the bench with your eye level with the mark', 'Held up to the light at arm’s length', 'Tilted toward you', 'In the fume hood'], 'Flat and at eye level avoids parallax.']] },
  { id: 'dil', t: 'Diluting with a pipet + flask', min: 2,
    pts: ['<b>Dilution factor</b> = C(original) / C(diluted) = V(flask) / V(pipet). 25.00 mL → 250.0 mL is a 10× dilution.',
      'Pipet the stock into the volumetric flask, fill to the mark with DI water, invert 20×.',
      'After titrating the diluted solution, <b>multiply by the dilution factor</b> to get the original concentration.',
      '<b>C₁V₁ = C₂V₂</b> — use the pipet and flask volumes (4 sig figs).'],
    why: 'Concentrated samples are diluted so the titration volumes are sensible.',
    traps: ['Forgetting to multiply back by the dilution factor at the end.', 'Rinsing the volumetric flask with the stock (NO — rinse it with DI water only).'],
    q: [['25.00 mL of acid is diluted to 250.0 mL. The diluted acid titrates as 0.1012 M. The original is…', ['1.012 M', '0.01012 M', '0.1012 M', '10.12 M'], 'Dilution factor 250.0/25.00 = 10, so original = 10 × 0.1012 = 1.012 M.'],
        ['The volumetric flask for a dilution should be rinsed with…', ['DI water', 'The stock solution', 'Acetone', 'Nothing'], 'It gets filled with water anyway; rinsing with stock would add extra solute.']] },
  { id: 'sero', t: 'Serological pipet (Exp 3 standards)', min: 2,
    pts: ['Graduated pipet: volume delivered = <b>initial reading − final reading</b>.',
      'To deliver 2.0 mL from a 10 mL pipet, fill to the <b>8.0</b> mark and drain to 10.0. To deliver 7.0 mL, fill to <b>3.0</b>.',
      'A <b>60 % standard</b> in 10.00 mL = 6.00 mL stock + 4.00 mL water.',
      'Read both levels at eye level (bottom of the meniscus).'],
    why: 'Exp 3 makes 20/40/60/80/100 % dye standards this way.',
    traps: ['Mixing up “fill to” and “deliver”.', 'Using the same pipet for dye and water without rinsing.'],
    q: [['To pipet 7.0 mL with a 10.0 mL serological pipet you fill to the…', ['3.0 mL mark', '7.0 mL mark', '0.0 mL mark', '10.0 mL mark'], 'Delivering from 3.0 down to 10.0 gives 7.0 mL.'],
        ['How much water for a 60 % standard with 10.00 mL total?', ['4.00 mL', '6.00 mL', '60 mL', '0.60 mL'], '6.00 mL stock + 4.00 mL water = 10.00 mL.']] },
  { id: 'weigh', t: 'Balances & weighing by difference', min: 3,
    steps: ['Pre-weigh roughly on the TOP-LOADING balance (tare a weigh boat, add ≈ the mass)',
      'At the ANALYTICAL balance, close ALL the doors and tare to 0.0000 g',
      'Weigh boat + sample, record to 4 dp (first stable reading, ~2 s)',
      'Tip the sample into the beaker — don’t chase the particles stuck to the boat',
      'Reweigh the emptied boat and record',
      'Mass transferred = (boat + sample) − (emptied boat)'],
    pts: ['<b>Top-loading</b>: reads 0.01 g (± 0.05 g), for rough/preparative work. <b>Analytical</b>: ± 0.0001 g, always 4 decimal places.',
      'Weigh at room temperature, dry, with tongs/paper — warm objects read light, fingerprints and breath add mass.',
      'Use the <b>same balance</b> for every mass in one calculation.'],
    why: 'Weighing by difference gives the exact mass that really went into the beaker, even if some sticks to the boat.',
    traps: ['Doors open → air currents → unstable reading.', 'Weighing a warm crucible → reads too light.', 'Asked for “0.8 g”? Anything 0.7–0.9 g is fine — just record the exact mass.'],
    q: [['Which balance for a mass needed to 4 significant figures?', ['Analytical balance', 'Top-loading balance', 'Either', 'A spring scale'], 'Analytical reads 0.0001 g.'],
        ['Some solid sticks to the weigh boat. Weighing by difference means…', ['It doesn’t matter — you only count what left the boat', 'You must scrape it all out', 'You must start over', 'Add the stuck mass on'], 'The reweighed boat includes the stuck bit, so the difference is exactly what went in.'],
        ['A warm crucible on the analytical balance reads…', ['Too light', 'Too heavy', 'Correctly', 'Negative'], 'Convection currents lift the pan.']] },
  { id: 'filt', t: 'Filtration: crucible vs Buchner (Exp 1, 4)', min: 2,
    pts: ['<b>Quantitative</b> (every particle, e.g. PbSO₄ in Exp 1): <b>sintered glass crucible</b> under vacuum → oven-dry → weigh. Glass survives the oven; the solid never leaves the crucible.',
      '<b>Preparative</b> (e.g. alum crystals in Exp 4): <b>Buchner funnel + filter paper</b> under vacuum — faster, not for exact masses.',
      'Buchner: paper covers all holes, <b>wet the paper</b> first to seal it, pour onto the middle, ≤ half full, rinse the beaker 3×, break the vacuum at the hose before turning it off.',
      'Don’t touch a weighed crucible with bare hands (oil adds mass).'],
    why: 'Pick the right filtration for whether you need every gram.',
    traps: ['Fingerprints on the crucible → mass too large → % too high.', 'Not drying fully → water counted as product → too high.'],
    q: [['For a gravimetric (exact mass) analysis, filter with…', ['A sintered glass crucible', 'Filter paper in a Buchner funnel', 'A coffee filter', 'Gravity through cotton'], 'Glass can be oven-dried and nothing is transferred off it.'],
        ['Why wet the filter paper in a Buchner funnel first?', ['It seals the paper to the funnel so solid can’t slip under', 'To make it heavier', 'To dissolve the sample', 'To cool the funnel'], 'A wet, flat paper seals every hole.'],
        ['You handled a weighed crucible with bare fingers. The product mass is…', ['Too large', 'Too small', 'Unchanged', 'Negative'], 'Skin oil adds mass.']] },
  { id: 'colour', t: 'Colourimetry & Beer’s law (Exp 3)', min: 2,
    pts: ['<b>A = −log(I/I₀)</b> and <b>Beer’s law A = εlc</b>: absorbance is proportional to concentration.',
      'Choose the <b>analytical wavelength</b> = the wavelength of maximum absorbance.',
      'Measure standards of known concentration → straight-line <b>calibration graph</b> (A vs c) → read the unknown off the line.',
      'A red dye <b>transmits</b> red and <b>absorbs</b> other colours (low absorbance in the red).',
      'Identify a dye by matching the <b>shape</b> of its absorbance spectrum.'],
    why: 'Same idea as titration: compare the unknown to standards.',
    traps: ['Fingerprints/bubbles on the cuvette raise the absorbance.', 'Mixing up absorbed vs transmitted colour.'],
    q: [['The analytical wavelength is chosen where the dye…', ['Absorbs the most', 'Absorbs the least', 'Is brightest', 'Is colourless'], 'Maximum absorbance gives the most sensitive, straightest calibration.'],
        ['A calibration graph plots…', ['Absorbance vs concentration of standards', 'Wavelength vs time', 'Mass vs volume', '%T vs wavelength'], 'A = εlc is a straight line through the origin.']] },
  { id: 'chrom', t: 'Column chromatography (Exp 3)', min: 1,
    pts: ['Separates a mixture: a <b>mobile phase</b> carries it through a <b>stationary phase</b>; components with stronger <b>affinity</b> for the stationary phase move slower.',
      'Keep ~1 cm of solvent above the sand bed at all times; load 1–1.5 mL (one Pasteur pipet) without disturbing the sand.',
      'Pull through slowly with the syringe; collect each coloured band separately. <b>Purity matters more than yield.</b>'],
    why: 'Used to isolate dyes before colourimetry.',
    traps: ['Letting the column run dry.', 'Collecting two bands together.'],
    q: [['A component that sticks strongly to the stationary phase…', ['Moves through the column slowly', 'Comes out first', 'Never moves', 'Evaporates'], 'Higher affinity for the stationary phase = longer time in the column.']] },
  { id: 'obs', t: 'Observations & data', min: 2,
    pts: ['<b>Quantitative</b> = numbers (mass, volume, temperature) → the <b>DATA table</b>, with units and correct decimals.',
      '<b>Qualitative</b> = words, no numbers → the <b>OBSERVATIONS</b> section: colour, transparency (clear/cloudy), state, bubbling, smell, spills.',
      'An <b>action</b> is not an observation: “5 mL of acid was added” ✗ · “the acid was clear and colourless” ✓.',
      'Don’t name the gas (that’s a conclusion). Record mistakes you see: “sample splashed onto the bench”.',
      'Record during the lab, as it happens. Never erase — cross out with one line.'],
    why: 'Observations are worth marks on the final.',
    traps: ['“Clear” ≠ “colourless”: a solution can be clear and blue.', '“The filtration apparatus worked well” is not an observation.'],
    q: [['Which is a qualitative observation?', ['The NaOH solution was clear and colourless', '25.00 mL of HCl was pipetted', 'Mass of beaker = 52.1134 g', 'The gas was hydrogen'], 'Words describing appearance. The pipetting is an action; the mass is data; naming the gas is a conclusion.'],
        ['Where does “mass of weigh boat = 1.0832 g” go?', ['Data table', 'Observations section', 'Conclusion', 'Nowhere'], 'Numbers are quantitative data.']] },
  { id: 'err', t: 'Errors, precision & accuracy', min: 2,
    pts: ['<b>Systematic</b> error: flaw in equipment/method, same direction every time → precise but <b>inaccurate</b>. Can be found and corrected.',
      '<b>Random</b> error: equal chance + or −, never eliminated (e.g. balance reads ±0.0002 g) → poor <b>precision</b>.',
      '<b>Mistakes</b> (spills, wrong solution, dirty glassware, misreading) are NOT experimental errors — note them in observations and redo.',
      '<b>Precision</b> = agreement between trials. <b>Accuracy</b> = closeness to the true value.'],
    why: 'Error questions = say the error AND which way it pushes the result.',
    traps: ['Calling a spill a “random error”.', 'Trials 25.35, 25.33, 25.36 mL vs true 26.47 mL = precise but not accurate.'],
    q: [['Three titres agree within 0.03 mL but are 1 mL from the true value. They are…', ['Precise, not accurate', 'Accurate, not precise', 'Both', 'Neither'], 'Agreement = precision; distance from truth = accuracy.'],
        ['Spilling some solution is…', ['A mistake — record it and redo', 'A random error', 'A systematic error', 'Ignorable'], 'Mistakes are not valid experimental errors.']] },
  { id: 'sf', t: 'Sig figs & measured numbers', min: 2,
    pts: ['Estimate one digit past the smallest division (to ~1/5 of it): buret to 0.01 mL → 2 dp.',
      'Leading zeros never count (0.0178 = 3 sf). Trailing zeros count only with a decimal point (250.0 mL = 4 sf, 250 mL = 2 sf).',
      '<b>× ÷</b>: answer has the fewest <b>significant figures</b>. <b>+ −</b>: answer has the fewest <b>decimal places</b>.',
      'Keep one extra digit in the middle steps; round only at the end.',
      'Exact numbers (1000 mL = 1 L, counted items, mole ratios) have unlimited sig figs.',
      'Write 0.50 g, never .50 g.'],
    why: 'Most calculation marks are lost on sig figs, not chemistry.',
    traps: ['Subtracting buret readings: 24.58 − 0.66 = 23.92 (keep 2 dp).'],
    q: [['How many sig figs in 250.0 mL?', ['4', '3', '2', '5'], 'The trailing zero after the decimal counts.'],
        ['21.71 × 0.029 × 89.2 should be reported as…', ['56', '56.16', '56.2', '56.159'], '0.029 has 2 sig figs → 2 sf answer.']] },
  { id: 'hood', t: 'Fume hood (Exp 4)', min: 1,
    pts: ['Protects you from toxic gases by pulling lab air out through ducts.', 'Check the paper strip is pulled <b>in</b>. Keep everything <b>behind the blue line</b>.', 'Sash <b>below the sash-level arrow</b>; never put your head under the sash.'],
    why: 'A safety question is easy marks.',
    traps: ['Working with the sash fully raised.'],
    q: [['Equipment in a fume hood should be kept…', ['Behind the blue line', 'At the front edge', 'On the sash', 'Outside the hood'], 'Behind the line so fumes are drawn up the duct.']] },
];

const D_GUIDE = { id: 'guide', title: 'Technique speedrun', tag: 'Learn', blurb: 'Every technique: learn it, order the steps from memory, then a quick quiz.',
  mount(view) {
    const done = store.get('guideDone', {});
    const total = GUIDE.length, n = () => GUIDE.filter(g => done[g.id]).length;
    view.innerHTML = `<div class="drill pane guide"><div class="ghead"><h2>Technique speedrun</h2><span class="mono gprog"></span></div>
      <p class="note">~35 min for all of it. Each card: read → put the steps in order → quiz. Then go do <a href="#calcs">Calculations</a>, <a href="#errors">Error direction</a> and <a href="#observations">Observations</a>.</p>
      <div class="gbar"><i></i></div><div class="glist"></div><div class="gcard" hidden></div></div>`;
    const prog = () => { $('.gprog', view).textContent = `${n()} / ${total} done`; $('.gbar i', view).style.width = (100 * n() / total) + '%'; };
    const list = () => { $('.gcard', view).hidden = true; const L = $('.glist', view); L.hidden = false;
      L.innerHTML = GUIDE.map((g, i) => `<button class="gitem ${done[g.id] ? 'done' : ''}" data-i="${i}"><span class="gn">${done[g.id] ? '✓' : i + 1}</span><span class="gt">${g.t}</span><span class="gm">${g.min} min</span></button>`).join('') +
        `<button class="primary gnext">${n() < total ? 'Continue where I left off →' : 'All done — go to Calculations →'}</button>`;
      $$('.gitem', L).forEach(b => b.onclick = () => open(+b.dataset.i));
      $('.gnext', L).onclick = () => { const i = GUIDE.findIndex(g => !done[g.id]); if (i < 0) location.hash = '#calcs'; else open(i); }; prog(); };
    const open = (i) => { const g = GUIDE[i]; $('.glist', view).hidden = true; const C = $('.gcard', view); C.hidden = false; window.scrollTo(0, 0);
      const stage = { s: 'learn' }; const render = () => {
        const head = `<div class="ghd"><button class="ghost gback">← All techniques</button><span class="mono">${i + 1} / ${total}</span></div><h3>${g.t}</h3>`;
        if (stage.s === 'learn') {
          C.innerHTML = head + `<p class="gwhy">${g.why}</p>` +
            (g.steps ? `<h4>Steps</h4><ol class="gsteps">${g.steps.map(s => `<li>${s}</li>`).join('')}</ol>` : '') +
            (g.pts ? `<h4>${g.steps ? 'Also know' : 'Key points'}</h4><ul class="gpts">${g.pts.map(s => `<li>${s}</li>`).join('')}</ul>` : '') +
            `<h4>Traps (and which way they push the result)</h4><ul class="gtraps">${g.traps.map(s => `<li>${s}</li>`).join('')}</ul>` +
            `<button class="primary gok">${g.steps ? 'Got it — order the steps →' : 'Got it — quiz me →'}</button>`;
          $('.gok', C).onclick = () => { stage.s = g.steps ? 'order' : 'quiz'; stage.k = 0; stage.ok = 0; render(); };
        } else if (stage.s === 'order') {
          const order = stage.order || (stage.order = g.steps.map((s, k) => k).sort(() => Math.random() - 0.5)); stage.next = stage.next || 0; stage.miss = stage.miss || 0;
          C.innerHTML = head + `<p class="gwhy">Tap the steps <b>in order</b>, from memory. ${stage.next}/${g.steps.length} placed${stage.miss ? ` · ${stage.miss} wrong tap${stage.miss > 1 ? 's' : ''}` : ''}.</p>
            <ol class="gplaced">${g.steps.slice(0, stage.next).map(s => `<li>${s}</li>`).join('')}</ol>
            <div class="gpool">${order.filter(k => k >= stage.next).map(k => `<button class="gstep" data-k="${k}">${g.steps[k]}</button>`).join('')}</div>`;
          $$('.gstep', C).forEach(b => b.onclick = () => { const k = +b.dataset.k; if (k === stage.next) { stage.next++; if (stage.next >= g.steps.length) { stage.s = 'quiz'; stage.k = 0; stage.ok = 0; stage.ordMiss = stage.miss; } render(); } else { stage.miss++; b.classList.add('nope'); setTimeout(() => b.classList.remove('nope'), 450); $('.gwhy', C).innerHTML = `Not yet — that comes later. ${stage.next}/${g.steps.length} placed · ${stage.miss} wrong tap${stage.miss > 1 ? 's' : ''}.`; } });
        } else if (stage.s === 'quiz') {
          if (stage.k >= g.q.length) { done[g.id] = true; store.set('guideDone', done);
            C.innerHTML = head + `<p class="big">${stage.ok}/${g.q.length}</p><p>${stage.ok === g.q.length && !stage.ordMiss ? 'Clean run.' : 'Review the traps above if anything surprised you.'}${stage.ordMiss != null ? ` Step order: ${stage.ordMiss} wrong tap${stage.ordMiss === 1 ? '' : 's'}.` : ''}</p>
              <div class="gbtns"><button class="ghost again">Redo this card</button>${i + 1 < total ? `<button class="primary nx">Next: ${GUIDE[i + 1].t} →</button>` : `<a class="primary btnlink" href="#calcs">Now do Calculations →</a>`}</div>`;
            $('.again', C).onclick = () => { stage.s = 'learn'; delete stage.order; delete stage.next; delete stage.miss; delete stage.ordMiss; render(); }; const nx = $('.nx', C); if (nx) nx.onclick = () => open(i + 1); $('.gback', C).onclick = list; prog(); return; }
          const [qq, opts, why] = g.q[stage.k]; const sh = stage.sh && stage.shk === stage.k ? stage.sh : (stage.shk = stage.k, stage.sh = opts.map((o, j) => j).sort(() => Math.random() - 0.5));
          C.innerHTML = head + `<p class="gwhy">Question ${stage.k + 1} of ${g.q.length}</p><p class="gq">${qq}</p><div class="gopts">${sh.map(j => `<button class="gopt" data-j="${j}">${opts[j]}</button>`).join('')}</div><div class="fb" hidden></div>`;
          $$('.gopt', C).forEach(b => b.onclick = () => { if (stage.ans) return; stage.ans = true; const j = +b.dataset.j, ok = j === 0; if (ok) stage.ok++;
            $$('.gopt', C).forEach(x => { x.disabled = true; if (+x.dataset.j === 0) x.classList.add('right'); }); if (!ok) b.classList.add('wrong');
            const fb = $('.fb', C); fb.hidden = false; fb.innerHTML = `${ok ? '<b class="okc">✓</b>' : '<b class="badc">✗</b>'} ${why} <button class="primary gn2">Next</button>`;
            $('.gn2', C).onclick = () => { stage.ans = false; stage.k++; render(); }; });
        }
        const bk = $('.gback', C); if (bk) bk.onclick = list;
      }; render(); };
    list();
  } };
