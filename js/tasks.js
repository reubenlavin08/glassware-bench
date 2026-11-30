/* tasks.js — each bench: layout, goal (no steps), notebook, optional hints (Practice only), grading. */
'use strict';
/* ---------- shared kit ---------- */
function wash(w, x = 110) { return spawn(w, 'wash', { x, label: 'wash bottle' }); }
function waste(w, x = 240) { return spawn(w, 'beaker', { shape: 'beaker250', x, label: 'waste beaker', role: 'waste', cap: '250 mL', film: 0.7 }); }
function wetPipet(w, x, y = 640) { return spawn(w, 'vpipet', { shape: 'vpipet25', x, y, label: '25 mL pipet', ...Liq(0.10), upper: Liq(0.08), upperAt: 300 }); }
function bulb(w, x) { return spawn(w, 'bulb', { x, y: BENCH, label: 'bulb', sq: 0 }); }
function bottle(w, x, l1, l2, n, stock = true) { return spawn(w, 'bottle', { shape: 'bottle500', x, label: l1 + ' bottle', l1, l2, ...Liq(420, n), stock, film: 3 }); }
function dryBeaker(w, x, label = 'clean dry beaker', shape = 'beaker100', cap = '100 mL') { return spawn(w, 'beaker', { shape, x, label, cap, film: 0.6 }); }
const eyeRecent = w => w.keys.KeyE || (w.lastEye != null && w.t - w.lastEye < 2.5);

/* notebook "Record" snapshot helpers */
const snapBuret = w => { const b = find(w, q => q.type === 'buret'); return { val: buretReading(b), eye: eyeRecent(w), t: w.t, extra: { air: b.air > 0, funnel: kids(w, b).some(c => c.type === 'funnel'), hang: b.hang > 0, stop: b.stop, closedAgo: b.stop > 0 ? 0 : w.t - (b.closedAt ?? -99) } }; };
const snapBalance = w => { const bal = find(w, q => q.type === 'balance' && w.items.some(i => i.onPan === q && i.type === 'boat')) || find(w, q => q.type === 'balance' && q.res === 4); return { val: +balanceText(bal), shown: balanceText(bal), bal: bal.res, stable: bal.stable, doors: !!bal.doorsOpen, t: w.t, boatOn: w.items.some(i => i.onPan === bal && i.type === 'boat') }; };

/* ===================== 0. Controls tutorial ===================== */
const T_TUT = {
  id: 'tutorial', blurb: 'Learn the controls with plain water. Start here.', title: 'Controls tutorial', tag: 'Start here · water only', exam: false,
  goal: 'Learn the controls with plain water. Each line ticks itself off when you have done it. The real benches give you no list.',
  setup(w) { wash(w); waste(w); spawn(w, 'beaker', { shape: 'beaker250', x: 470, label: 'water', cap: '250 mL', ...Liq(180), film: .7 }); dryBeaker(w, 620, 'empty beaker', 'beaker150', '150 mL'); wetPipet(w, 820); bulb(w, 900); spawn(w, 'erlen', { shape: 'erlen250', x: 1080, label: 'Erlenmeyer', film: .5 }); },
  checklist: [
    ['Click the 25 mL pipet to pick it up. It stays in your hand after you let go.', w => !!w.hand],
    ['Click the red bulb, then hold S to squeeze the air out of it.', w => (find(w, b => b.type === 'bulb').sq || 0) > 0.9 || happened(w, 'bulbOn', d => d.sq > 0.8)],
    ['Drag the squeezed bulb onto the top of the pipet (a pink ring shows where).', w => happened(w, 'bulbOn')],
    ['Drag the pipet so its tip is under the water, click it, then hold W to let the bulb draw water up.', w => happened(w, 'draw')],
    ['Hold F (your finger), and while still holding F, drag the bulb off the top.', w => happened(w, 'bulbOff', d => d.sealed)],
    ['Keep F held and tap D: each tap lets one drop out. Hold D for a slow drip.', w => (w.stats.drops || 0) >= 3],
    ['Keep F held and hold R: the pipet tilts level and rolls so the liquid coats the inside.', w => happened(w, 'pipetRolled')],
    ['Hold E and watch the magnified view (top right): your eye drops level with the meniscus.', w => w.lastEye != null],
    ['Move the tip so it touches the inside wall of the empty beaker, then let go of F: it drains down the wall.', w => happened(w, 'drained')],
    ['Pick up the wash bottle, point its nozzle (left) over a beaker and hold Space.', w => w.log.some(l => l.text.startsWith('Squirted'))],
    ['Pick up the water beaker, hold its lip over another beaker and hold Space to pour.', w => w.log.some(l => l.text.startsWith('Poured'))],
    ['Press Q to switch to the close-up camera, and Q again to go back.', w => w.cam.z > 1.5 || w.camUsed]
  ],
  notebook: [], hints: [], grade() { return null; }
};

/* ===================== 1. Pipet 25.00 mL ===================== */
const T_PIPET = {
  id: 'pipet', blurb: 'Clean, rinse, fill, set the mark and deliver a volumetric pipet.', title: 'Pipet exactly 25.00 mL', tag: 'Volumetric pipet',
  goal: 'Deliver exactly 25.00 mL of the 0.1000 M HCl into the Erlenmeyer flask using the 25 mL volumetric pipet, the way you would in the lab. Record the volume delivered.',
  setup(w) { w.analyte = 'a'; w.ideal = { c: 0.1000, V: 25.00 }; wash(w); waste(w); bottle(w, 420, 'HCl', '0.1000 M', { a: 0.042 }); dryBeaker(w, 560); wetPipet(w, 760); bulb(w, 840); spawn(w, 'erlen', { shape: 'erlen250', x: 1040, label: 'Erlenmeyer', role: 'target', film: .5 }); },
  notebook: [{ id: 'v', label: 'Volume of HCl delivered (mL)', type: 'calc' }],
  hints: [
    ['Pour some HCl from the stock bottle into the clean dry beaker (you never pipet from the stock bottle).', w => find(w, i => i.label === 'clean dry beaker').V > 20],
    ['Rinse the pipet with the HCl: draw ~5 mL, finger on, roll it level (R), drain to waste. Do this twice.', w => w.events.filter(e => e.ev === 'pipetRolled' && conc(e.data.p, 'a') > 0.09).length >= 2],
    ['Squeeze the bulb (S), seal it on, put the tip deep in the beaker and draw above the mark (W).', w => (w.hand && w.hand.V > 25.2) || happened(w, 'drained')],
    ['Finger on (F), bulb off. Over the waste beaker, hold E and let drops out (D) until the meniscus bottom sits on the mark.', w => w.hand && Math.abs(w.hand.V - 25.10) < 0.03 && !bulbOf(w, w.hand)],
    ['Touch the tip to the waste beaker wall to take off the hanging drop.', w => !(w.hand && w.hand.hang > 0)],
    ['Move to the Erlenmeyer, tip against its inside wall, let go of F, and keep the tip there ~10 s after it empties.', w => happened(w, 'held10')]
  ],
  grade(w, nb) {
    const e = find(w, i => i.role === 'target'), p = find(w, i => i.type === 'vpipet');
    if (!(e.n.a > 0)) return { error: 'Nothing has been delivered to the Erlenmeyer yet.' };
    const molIdeal = 0.1000 * 0.02500, err = (e.n.a - molIdeal) / molIdeal * 100;
    const R = [];
    // break the error into its causes
    const dil = e.pipC ? (e.pipC / 0.1000 - 1) * 100 : 0;
    const setErr = e.pipSetV ? (e.pipSetV - 25.10) / 25 * 100 : 0;
    const tail = p.V > 0.1005 && !p.blown ? -(p.V - 0.10) / 25 * 100 : 0;
    const parts = [[dil, 'dilution by water left in the pipet'], [setErr, `meniscus set ${e.pipSetV > 25.10 ? 'above' : 'below'} the mark (${(e.pipSetV - 25.10 >= 0 ? '+' : '') + (e.pipSetV - 25.10).toFixed(3)} mL)`], [tail, 'tip lifted off the wall before it finished draining'], [p.blown ? 0.36 : 0, 'last drop blown out'], [e.pipHang ? 0.12 : 0, 'hanging drop not touched off before moving']].filter(x => Math.abs(x[0]) >= 0.02);
    R.push(row('Result', 'HCl delivered vs a perfect 25.00 mL', Math.abs(err) <= 0.12 ? 4 : Math.abs(err) <= 0.3 ? 2.5 : Math.abs(err) <= 1 ? 1 : 0, 4,
      `${err >= 0 ? '+' : ''}${err.toFixed(2)}% (a 25 mL pipet is good to ±0.12%).`, SRC.glass, parts.length ? 'Where it came from: ' + parts.map(x => `${x[0] >= 0 ? '+' : ''}${x[0].toFixed(2)}% ${x[1]}`).join('; ') : ''));
    R.push(...pipetRows(w, p, { c: 0.1000 }));
    const setd = e.pipSetV != null ? e.pipSetV - 25.10 : NaN;
    R.push(row('Technique', 'Bottom of the meniscus on the mark', Math.abs(setd) <= 0.015 ? 2 : Math.abs(setd) <= 0.03 ? 1 : 0, 2, Number.isFinite(setd) ? `It was ${Math.abs(setd).toFixed(3)} mL ${setd > 0 ? 'above' : 'below'} the mark when you started delivering.` : '', SRC.pipet));
    R.push(row('Technique', 'Eye level with the mark while setting it', e.pipEye ? 1 : 0, 1, e.pipEye ? '' : 'The last drop before delivery was let out without E held, so you were looking from above (parallax). Hold E until the meniscus sits on the mark.', SRC.pipet));
    R.push(row('Technique', 'Hanging drop touched off on the waste beaker', e.pipHang ? 0 : 1, 1, e.pipHang ? 'A drop was still hanging from the tip when you moved into the flask, so it went in as extra.' : '', SRC.pipet));
    R.push(row('Technique', 'Drained with the tip on the flask wall, held ~10 s', happened(w, 'held10') ? 2 : p.V < 0.12 ? 1 : 0, 2, happened(w, 'held10') ? '' : 'Keep the tip touching the inside wall after it empties for about 10 s so the calibrated amount drains.', SRC.pipet));
    R.push(row('Technique', 'Did not blow out the tip', p.blown ? 0 : 1, 1, p.blown ? 'The bulb was squeezed after draining. The small amount left in a volumetric pipet tip is part of its calibration.' : '', SRC.pipet));
    R.push(row('Technique', 'No spills', w.flags.spill < 0.3 ? 1 : 0, 1, w.flags.spill >= 0.3 ? `${w.flags.spill.toFixed(1)} mL went onto the bench.` : '', SRC.obs));
    R.push(row('Data', 'Volume recorded as 25.00 mL', String(nb.v && nb.v.typed || '').trim() === '25.00' ? 1 : 0, 1, `You wrote "${nb.v && nb.v.typed || '—'}". A volumetric pipet is read as 25.00 mL (4 significant figures).`, SRC.glass));
    return { rows: R, summary: `Delivered the equivalent of ${(e.n.a / 0.1000 * 1000).toFixed(3)} mL of 0.1000 M HCl.` };
  }
};

/* ===================== 2. Titration ===================== */
const T_TITR = {
  id: 'titration', blurb: 'Prepare a buret, pipet HCl and titrate to the phenolphthalein endpoint, twice.', title: 'Titrate the unknown HCl', tag: 'Buret · pipet · titration',
  goal: 'The NaOH is 0.1046 M. Find the concentration of the unknown HCl to 4 significant figures: titrate 25.00 mL portions to the phenolphthalein endpoint. Do at least two trials whose volumes agree within 0.15 mL. Record every buret reading.',
  setup(w) {
    w.analyte = 'a'; w.cA = +rand(0.0880, 0.1150).toFixed(4); w.cB = 0.1046; wash(w, 90); waste(w, 210);
    bottle(w, 340, 'NaOH', '0.1046 M', { b: 0.1046 * 0.42 }); bottle(w, 450, 'HCl', 'unknown', { a: w.cA * 0.42 });
    dryBeaker(w, 560, 'HCl beaker'); spawn(w, 'funnel', { shape: 'funnel', x: 640, y: BENCH, label: 'funnel' });
    spawn(w, 'indic', { x: 700, y: BENCH, label: '' }); wetPipet(w, 760, 620); bulb(w, 812);
    spawn(w, 'buret', { shape: 'buret50', x: 990, y: 650, label: 'buret', ...Liq(0.3), stop: 0, upper: Liq(0.25), upperAt: 260 });
    spawn(w, 'stirrer', { x: 990, y: BENCH, h: 34, on: false, speed: 0.35 });
    spawn(w, 'erlen', { shape: 'erlen250', x: 1170, label: 'flask 1', role: 'target', film: .5 });
    spawn(w, 'erlen', { shape: 'erlen250', x: 1310, label: 'flask 2', role: 'target', film: .5 });
    spawn(w, 'erlen', { shape: 'erlen250', x: 1450, label: 'flask 3', role: 'target', film: .5 });
  },
  notebook: [
    { id: 'i1', label: 'Trial 1 initial (mL)', type: 'read', snap: snapBuret }, { id: 'f1', label: 'Trial 1 final (mL)', type: 'read', snap: snapBuret },
    { id: 'i2', label: 'Trial 2 initial (mL)', type: 'read', snap: snapBuret }, { id: 'f2', label: 'Trial 2 final (mL)', type: 'read', snap: snapBuret },
    { id: 'i3', label: 'Trial 3 initial (optional)', type: 'read', snap: snapBuret }, { id: 'f3', label: 'Trial 3 final (optional)', type: 'read', snap: snapBuret },
    { id: 'v', label: 'Average volume NaOH used (mL)', type: 'calc' }, { id: 'c', label: '[HCl] (mol/L)', type: 'calc' }
  ],
  hints: [
    ['Wash the buret: funnel on, a little DI water in, stopcock closed, roll it (R), drain to waste.', w => w.events.some(e => e.ev === 'buretRolled')],
    ['Rinse it the same way with a few mL of NaOH.', w => w.events.some(e => e.ev === 'buretRolled' && conc(find(w, q => q.type === 'buret'), 'b') > 0.05)],
    ['Close the stopcock, fill near 0.00 mL through the funnel, then flush the tip (stopcock fully open over waste) to clear the air bubble.', w => happened(w, 'bubbleCleared')],
    ['Remove the funnel, touch the tip drop off on the waste beaker, wait, hold E, and record the initial reading.', w => w.nb.i1 && w.nb.i1.snap],
    ['Pipet 25.00 mL of HCl (rinse the pipet with HCl first) into flask 1, add 2–3 drops of indicator, put it on the stirrer (M).', w => find(w, q => q.label === 'flask 1').n.ind > 0],
    ['Titrate: fast at first, then drops (D) when the pink flashes linger. Finish with a half drop (Shift+D) rinsed in with the wash bottle.', w => find(w, q => q.label === 'flask 1').pink > 0.05],
    ['Wait ~30 s with the stopcock closed, hold E, record the final reading. Then do trial 2 in flask 2.', w => w.nb.f2 && w.nb.f2.snap]
  ],
  grade(w, nb) {
    const R = []; const b = find(w, q => q.type === 'buret'); const flasks = w.items.filter(q => q.role === 'target' && (q.n.a || 0) > 0 && (q.titrV || 0) > 0.5); // only flasks actually titrated (HCl + indicator or a recorded initial reading), not rinse dumps
    if (!flasks.length) return { error: 'Titrate at least one flask first (HCl pipetted in, indicator added, NaOH from the buret).' };
    // readings
    const reads = ['i1', 'f1', 'i2', 'f2', 'i3', 'f3'].map(k => nb[k]).filter(r => r && r.snap);
    const readOK = r => Math.abs(num(r.typed) - r.snap.val) <= 0.021 && decimals(r.typed) === 2;
    const nOK = reads.filter(readOK).length;
    R.push(row('Data', 'Buret readings correct (±0.02 mL, 2 decimal places)', reads.length ? 3 * nOK / reads.length : 0, 3, reads.map(r => `${r.label}: you wrote ${r.typed || '—'}, true ${r.snap.val.toFixed(2)}${r.snap.eye ? '' : ' (eye not level)'}`).join(' · ') || 'No readings recorded.', SRC.buret));
    R.push(row('Technique', 'Eye level (E) when reading', reads.length && reads.every(r => r.snap.eye) ? 1 : 0, 1, reads.some(r => !r.snap.eye) ? 'Some readings were taken looking from above. Hold E (and use the reader card, B) when you read.' : '', SRC.buret));
    R.push(row('Technique', 'Waited ~30 s after closing the stopcock before final readings', reads.filter(r => /final/.test(r.label)).every(r => r.snap.extra.closedAgo >= 25) && reads.some(r => /final/.test(r.label)) ? 1 : 0, 1, 'Liquid drains down the walls for a few seconds after you stop; reading too soon reads low. Hold X to fast-forward.', SRC.buret));
    // buret prep
    const rolls = w.events.filter(e => e.ev === 'buretRolled'); const cB = b.cAtFirst ?? conc(b, 'b');
    R.push(row('Technique', 'Buret rinsed with NaOH so leftover water did not dilute it', firstNaOHConc(w) >= 0.9985 * w.cB ? 2 : firstNaOHConc(w) >= 0.995 * w.cB ? 1 : 0, 2, `NaOH in the buret was ${(firstNaOHConc(w) / w.cB * 100).toFixed(2)}% of the bottle strength when you titrated.`, SRC.buret, firstNaOHConc(w) < 0.9985 * w.cB ? `This makes [HCl] ${((w.cB / firstNaOHConc(w) - 1) * 100).toFixed(2)}% too high (more NaOH volume needed).` : ''));
    R.push(row('Technique', 'Stopcock closed while filling', w.flags.fillOpen ? 0 : 1, 1, w.flags.fillOpen ? 'NaOH ran straight through the open stopcock while you filled.' : '', SRC.buret));
    R.push(row('Technique', 'Air bubble flushed out of the tip before reading', happened(w, 'bubbleLate') ? 0 : 1, 1, happened(w, 'bubbleLate') ? 'The bubble came out during a titration, so the reading jumped about 0.12 mL with no NaOH delivered.' : '', SRC.buret));
    R.push(row('Technique', 'Funnel removed before the initial reading', (b.funnelDrip || 0) > 0.005 ? 0 : 1, 1, (b.funnelDrip || 0) > 0.005 ? `The funnel dripped ${b.funnelDrip.toFixed(3)} mL into the buret after you started, which shifts the reading.` : '', SRC.buret));
    // titrations
    const endRows = flasks.map(f => { const ex = (f.n.b || 0) - (f.n.a || 0); const over = ex / w.cB * 1000; return { f, over }; });
    const epScore = endRows.map(r => r.over < -0.01 ? 0 : r.over <= 0.06 ? 1 : r.over <= 0.15 ? 0.6 : r.over <= 0.4 ? 0.3 : 0);
    R.push(row('Technique', 'Endpoint: palest pink lasting 30 s', 4 * epScore.reduce((a, b) => a + b, 0) / epScore.length, 4, endRows.map(r => `${nm(r.f)}: ${r.over < -0.01 ? `${(-r.over).toFixed(2)} mL short of the endpoint` : `${r.over.toFixed(2)} mL past equivalence`}`).join(' · '), SRC.titr));
    const ind = flasks.map(f => f.indDrops || 0);
    R.push(row('Technique', '2–3 drops of indicator', ind.filter(n => n >= 2 && n <= 3).length / ind.length, 1, `Drops used: ${ind.join(', ')}.`, SRC.titr));
    R.push(row('Technique', 'Flask stirred while adding NaOH', flasks.filter(f => (f.unstirred || 0) < 0.5).length / flasks.length, 1, flasks.some(f => (f.unstirred || 0) >= 0.5) ? `NaOH went in without stirring (${flasks.filter(f => (f.unstirred || 0) >= 0.5).map(nm).join(', ')}). Use the magnetic stirrer at low speed.` : '', SRC.buret));
    R.push(row('Technique', 'Slowed to drops near the endpoint', flasks.filter(f => !f.fastNear).length / flasks.length, 1, flasks.some(f => f.fastNear) ? `The stopcock was still open wide within about 1 mL of the endpoint (${flasks.filter(f => f.fastNear).map(nm).join(', ')}).` : '', SRC.titr));
    R.push(row('Technique', 'HCl portions pipetted correctly', 2 * flasks.filter(f => f.pipC != null && f.pipC >= 0.9985 * w.cA && Math.abs(f.pipSetV - 25.10) <= 0.03).length / flasks.length, 2, flasks.map(f => `${nm(f)}: ${f.pipC == null ? 'not pipetted' : `${(f.pipC / w.cA * 100).toFixed(2)}% strength, ${(f.pipSetV - 25.10 >= 0 ? '+' : '') + (f.pipSetV - 25.10).toFixed(3)} mL at the mark`}`).join(' · '), SRC.pipet));
    // replicates
    const vols = [[nb.i1, nb.f1], [nb.i2, nb.f2], [nb.i3, nb.f3]].filter(p => p[0] && p[1] && p[0].typed && p[1].typed).map(p => num(p[1].typed) - num(p[0].typed));
    let agree = false; for (let i = 0; i < vols.length; i++) for (let j = i + 1; j < vols.length; j++) if (Math.abs(vols[i] - vols[j]) <= 0.15) agree = true;
    R.push(row('Data', 'Two trials agree within 0.15 mL', agree ? 2 : 0, 2, vols.length ? `Your volumes: ${vols.map(v => v.toFixed(2)).join(', ')} mL.` : 'Fewer than two complete trials recorded.', SRC.titr));
    const avg = vols.length ? vols.reduce((a, b) => a + b, 0) / vols.length : NaN; const cUser = num(nb.c && nb.c.typed);
    const expC = w.cB * num(nb.v && nb.v.typed) / 25.00;
    R.push(row('Calc', '[HCl] = c(NaOH)·V(NaOH) / V(HCl)', Number.isFinite(expC) && Math.abs(cUser - expC) / expC < 0.002 ? 2 : 0, 2, Number.isFinite(expC) ? `From your average volume: ${expC.toFixed(4)} M. You wrote ${nb.c && nb.c.typed || '—'}.` : 'Enter your average volume and [HCl].', SRC.titr));
    R.push(row('Calc', '4 significant figures', sigfigs(nb.c && nb.c.typed) === 4 ? 1 : 0, 1, '', SRC.glass));
    const acc = (cUser - w.cA) / w.cA * 100;
    R.push(row('Result', 'Your [HCl] vs the true value', Math.abs(acc) <= 0.25 ? 4 : Math.abs(acc) <= 0.6 ? 2.5 : Math.abs(acc) <= 1.5 ? 1 : 0, 4, `True [HCl] = ${w.cA.toFixed(4)} M. You are ${Number.isFinite(acc) ? (acc >= 0 ? '+' : '') + acc.toFixed(2) + '%' : '—'} off.`, SRC.titr));
    R.push(row('Technique', 'No spills', w.flags.spill < 1 ? 1 : 0, 1, w.flags.spill >= 1 ? `${w.flags.spill.toFixed(1)} mL spilled.` : '', SRC.obs));
    return { rows: R, summary: Number.isFinite(avg) ? `Average of your trials: ${avg.toFixed(2)} mL.` : '' };
  }
};
function firstNaOHConc(w) { return w.cBfirst != null ? w.cBfirst : conc(find(w, q => q.type === 'buret'), 'b'); }

/* ===================== 3. KHP standard solution ===================== */
const T_STD = {
  id: 'standard', blurb: 'Weigh KHP by difference, dissolve, transfer and make up 100.00 mL.', title: 'Make a KHP standard solution', tag: 'Weighing · volumetric flask',
  goal: 'Make 100.00 mL of about 0.1 M KHP (204.22 g/mol) in the volumetric flask. Weigh about 2.0 g by difference on the analytical balance, dissolve it, transfer it quantitatively, make it up to the mark and mix. Record your masses and calculate [KHP] to 4 significant figures.',
  setup(w) {
    w.analyte = 'k'; wash(w, 90); waste(w, 205);
    spawn(w, 'jar', { x: 320, label: 'KHP' }); spawn(w, 'spatula', { x: 330, y: 600, label: '' });
    spawn(w, 'balance', { x: 500, y: BENCH, res: 2, w: 150, h: 60, panH: 52, label: 'top-loading balance' });
    spawn(w, 'balance', { x: 700, y: BENCH, res: 4, w: 190, h: 170, panH: 60, doorsOpen: true, label: 'analytical balance' });
    spawn(w, 'boat', { x: 420, y: BENCH, label: 'weigh boat', mass: +rand(1.82, 1.92).toFixed(4) });
    spawn(w, 'hotplate', { x: 880, y: BENCH, h: 30, on: false });
    dryBeaker(w, 1000, '150 mL beaker', 'beaker150', '150 mL');
    spawn(w, 'rod', { x: 1080, y: BENCH, label: 'stirring rod' });
    spawn(w, 'funnel', { shape: 'funnel', x: 1150, y: BENCH, label: 'funnel' });
    spawn(w, 'vflask', { shape: 'vflask100', x: 1290, label: '100 mL volumetric flask', markV: 100.00, markLabel: '100 mL', role: 'target', ...Liq(0.3), film: .5 });
    spawn(w, 'stopper', { x: 1390, y: BENCH, label: 'stopper' });
    spawn(w, 'beaker', { shape: 'beaker100', x: 1470, label: 'DI water', cap: '100 mL', ...Liq(60), film: .6 });
    spawn(w, 'pasteur', { shape: 'pasteur', x: 1540, y: 560, label: 'dropper' });
  },
  notebook: [
    { id: 'm1', label: 'Boat + KHP, analytical (g)', type: 'read', snap: snapBalance }, { id: 'm2', label: 'Emptied boat, analytical (g)', type: 'read', snap: snapBalance },
    { id: 'm', label: 'Mass of KHP (g)', type: 'calc' }, { id: 'c', label: '[KHP] (mol/L)', type: 'calc' }
  ],
  hints: [
    ['Rough weigh: boat on the top-loading balance, tare (T), spatula ~2.0 g of KHP into the boat (Space).', w => (find(w, q => q.type === 'boat').solid || 0) > 1.6],
    ['Analytical balance: close the doors (O), wait for the stable dot, record boat + KHP.', w => w.nb.m1 && w.nb.m1.snap],
    ['Tip the KHP into the beaker (boat over the beaker, Space). Put the emptied boat back, doors closed, record it.', w => w.nb.m2 && w.nb.m2.snap],
    ['Add ~30 mL DI water, put the rod in the beaker, then pick the rod up and hold S to stir until no solid is left. Warm on the hot plate if you like, but let it cool.', w => happened(w, 'dissolved')],
    ['Funnel in the flask, pour down the rod, then rinse the beaker, rod and funnel 3× into the flask.', w => find(w, q => q.type === 'vflask').V > 60],
    ['Remove the funnel, fill to a few cm below the mark, then use the dropper (W to fill, D for a drop) with E held until the meniscus sits on the mark.', w => Math.abs(vDisp(find(w, q => q.type === 'vflask')) - 100) < 0.03],
    ['Drag the stopper onto the flask, select the flask, then press Shift + I 20 times (Shift = holding the stopper; I alone leaks).', w => (find(w, q => q.type === 'vflask').inv || 0) >= 20]
  ],
  grade(w, nb) {
    const f = find(w, q => q.type === 'vflask'); const R = [];
    if (f.V < 60) return { error: 'Make the solution in the volumetric flask first.' };
    const m1 = nb.m1, m2 = nb.m2; const recOK = r => r && r.snap && r.typed === r.snap.shown;
    const weighed = (m1 && m2 && m1.snap && m2.snap) ? num(m1.typed) - num(m2.typed) : NaN;
    R.push(row('Data', 'Both masses recorded exactly as the analytical balance showed them', (recOK(m1) ? 1 : 0) + (recOK(m2) ? 1 : 0), 2, [m1, m2].map((r, i) => r && r.snap ? `${i ? 'Empty boat' : 'Boat + KHP'}: you wrote ${r.typed || '—'}, display ${r.snap.shown}${r.snap.bal !== 4 ? ' (TOP-LOADING balance)' : ''}` : `${i ? 'Empty boat' : 'Boat + KHP'}: not recorded`).join(' · '), SRC.weigh));
    R.push(row('Technique', 'Analytical readings taken with doors closed and a stable reading', [m1, m2].every(r => r && r.snap && r.snap.bal === 4 && !r.snap.doors && r.snap.stable) ? 2 : [m1, m2].some(r => r && r.snap && r.snap.bal === 4 && !r.snap.doors) ? 1 : 0, 2, 'Open doors let air currents push on the pan; record the first reading that stays the same for 2 s (the dot lights).', SRC.weigh));
    R.push(row('Technique', 'Mass in the target range (≈2.04 g ± 0.1 g)', weighed >= 1.94 && weighed <= 2.14 ? 1 : 0, 1, Number.isFinite(weighed) ? `${weighed.toFixed(4)} g` : '', SRC.weigh));
    R.push(row('Technique', 'Solid fully dissolved before it went into the flask', happened(w, 'solidPoured') ? 0 : 1, 1, happened(w, 'solidPoured') ? 'Undissolved KHP was poured into the flask.' : '', SRC.std));
    const weighedK = (w.items.reduce((a, i) => a + (i.type !== 'jar' && i.type !== 'spatula' && i.type !== 'boat' ? (i.solid || 0) + (i.n && i.n.k || 0) * MW_KHP : 0), 0));
    const inFlask = (f.n.k || 0) * MW_KHP + (f.solid || 0);
    const lostPct = weighedK > 0 ? (1 - inFlask / weighedK) * 100 : 0;
    R.push(row('Technique', 'Quantitative transfer (funnel, rod, 3 rinses)', lostPct <= 0.05 ? 3 : lostPct <= 0.2 ? 2 : lostPct <= 1 ? 1 : 0, 3, `${lostPct.toFixed(2)}% of the KHP you transferred out of the boat did not reach the flask${lostPct > 0.05 ? ' (left in the beaker, on the rod or funnel, or spilled)' : ''}.`, SRC.std, lostPct > 0.05 ? `Makes your reported [KHP] ${lostPct.toFixed(2)}% too high.` : ''));
    const warm = f.filledWarmT || 20; const v20 = f.V;
    R.push(row('Technique', 'Made up to the mark at room temperature, not past it', f.overMark ? 0 : Math.abs(v20 - 100) <= 0.05 ? 2 : Math.abs(v20 - 100) <= 0.12 ? 1 : 0, 2, f.overMark ? 'The meniscus went above the mark: in the lab you start again.' : `At 20 °C the flask holds ${v20.toFixed(2)} mL (flask tolerance ±0.08 mL).${f.T > 23 ? ` It is still ${f.T.toFixed(0)} °C — warm solution shrinks as it cools.` : ''}`, SRC.std));
    R.push(row('Technique', 'Eye level, flask flat on the bench for the last drops', f.lastDropEye && f.lastDropFlat ? 1 : 0, 1, !f.lastDropEye ? 'The last drops went in without E held.' : !f.lastDropFlat ? 'The flask was held up off the bench for the last drops.' : '', SRC.std));
    R.push(row('Technique', 'Stoppered and inverted 20× holding the stopper', (f.inv || 0) >= 20 && !(f.leaks > 0) ? 1 : (f.inv || 0) >= 10 ? 0.5 : 0, 1, `${f.inv || 0} inversions${f.leaks ? `, leaked ${f.leaks}× (stopper not held)` : ''}.`, SRC.std));
    const expC = weighed / MW_KHP / 0.10000; const cu = num(nb.c && nb.c.typed);
    R.push(row('Calc', 'c = (m / 204.22) / 0.10000 L', Number.isFinite(expC) && Math.abs(cu - expC) / expC < 0.002 ? 2 : 0, 2, Number.isFinite(expC) ? `From your masses: ${expC.toFixed(4)} M. You wrote ${nb.c && nb.c.typed || '—'}.` : '', SRC.std));
    R.push(row('Calc', '4 significant figures', sigfigs(nb.c && nb.c.typed) === 4 ? 1 : 0, 1, '', SRC.glass));
    const trueC = (f.n.k || 0) / (f.V / 1000); const acc = (cu - trueC) / trueC * 100;
    R.push(row('Result', 'Your [KHP] vs what is really in the flask', Math.abs(acc) <= 0.15 ? 4 : Math.abs(acc) <= 0.4 ? 2.5 : Math.abs(acc) <= 1 ? 1 : 0, 4, `Really in the flask: ${trueC.toFixed(4)} M. You are ${Number.isFinite(acc) ? (acc >= 0 ? '+' : '') + acc.toFixed(2) + '%' : '—'} off.`, SRC.std));
    return { rows: R, summary: '' };
  }
};

/* ===================== 4. Quantitative dilution ===================== */
const T_DIL = {
  id: 'dilution', blurb: 'Make an exact 10× dilution with a pipet and a 250 mL volumetric flask.', title: 'Dilute 25.00 mL to 250.0 mL', tag: 'Pipet + volumetric flask',
  goal: 'The HCl stock is about 1 M. Make an exact 10× dilution: 25.00 mL of it made up to 250.0 mL in the volumetric flask, mixed. Then record the dilution factor.',
  setup(w) { w.analyte = 'a'; w.cS = +rand(0.95, 1.08).toFixed(4); wash(w, 90); waste(w, 210); bottle(w, 350, 'HCl', '≈1 M stock', { a: w.cS * 0.42 }); dryBeaker(w, 480); wetPipet(w, 640); bulb(w, 700);
    spawn(w, 'funnel', { shape: 'funnel', x: 800, y: BENCH, label: 'funnel' });
    spawn(w, 'vflask', { shape: 'vflask250', x: 960, label: '250 mL volumetric flask', markV: 250.0, markLabel: '250 mL', role: 'target', ...Liq(0.4), film: .6 });
    spawn(w, 'stopper', { x: 1080, y: BENCH, label: 'stopper' }); spawn(w, 'beaker', { shape: 'beaker100', x: 1180, label: 'DI water', cap: '100 mL', ...Liq(60), film: .6 }); spawn(w, 'pasteur', { shape: 'pasteur', x: 1260, y: 560, label: 'dropper' }); },
  notebook: [{ id: 'df', label: 'Dilution factor', type: 'calc' }],
  hints: T_PIPET.hints.slice(0, 5).concat([['Deliver into the volumetric flask (tip on the neck wall), then fill to the mark: wash bottle first, dropper for the last drops, E held.', w => Math.abs(vDisp(find(w, q => q.type === 'vflask')) - 250) < 0.05], ['Stopper and invert 20× holding the stopper (Shift + I).', w => (find(w, q => q.type === 'vflask').inv || 0) >= 20]]),
  grade(w, nb) { const f = find(w, q => q.type === 'vflask'); if (!(f.n.a > 0)) return { error: 'Pipet the HCl into the flask first.' }; const p = find(w, q => q.type === 'vpipet');
    const trueDF = w.cS / conc(f, 'a'); const R = [];
    R.push(row('Result', 'Real dilution factor vs exactly 10.00', Math.abs(trueDF / 10 - 1) <= 0.0015 ? 4 : Math.abs(trueDF / 10 - 1) <= 0.004 ? 2.5 : Math.abs(trueDF / 10 - 1) <= 0.01 ? 1 : 0, 4, `Your flask is diluted ${trueDF.toFixed(3)}× (${((trueDF / 10 - 1) * 100).toFixed(2)}%).`, SRC.glass));
    R.push(...pipetRows(w, p, { c: w.cS }));
    R.push(row('Technique', 'Meniscus on the pipet mark, eye level', f.pipSetV != null && Math.abs(f.pipSetV - 25.10) <= 0.03 && f.pipEye ? 2 : f.pipSetV != null && Math.abs(f.pipSetV - 25.10) <= 0.03 ? 1 : 0, 2, f.pipSetV != null ? `${(f.pipSetV - 25.10 >= 0 ? '+' : '') + (f.pipSetV - 25.10).toFixed(3)} mL from the mark${f.pipEye ? '' : ', eye not level'}.` : '', SRC.pipet));
    R.push(row('Technique', 'Flask made up to the mark, not past it', f.overMark ? 0 : Math.abs(f.V - 250) <= 0.12 ? 2 : Math.abs(f.V - 250) <= 0.3 ? 1 : 0, 2, f.overMark ? 'Went past the mark.' : `${f.V.toFixed(2)} mL (tolerance ±0.12 mL).`, SRC.glass));
    R.push(row('Technique', 'Inverted 20× holding the stopper', (f.inv || 0) >= 20 && !(f.leaks > 0) ? 1 : 0, 1, `${f.inv || 0} inversions.`, SRC.std));
    R.push(row('Calc', 'Dilution factor written as 10.00', ['10.00', '10.0', '10'].includes(String(nb.df && nb.df.typed || '').trim()) ? 1 : 0, 1, '250.0 mL / 25.00 mL = 10.00', SRC.glass));
    return { rows: R }; }
};

/* ===================== 5. Serological dilution set ===================== */
const T_SER = {
  id: 'serological', blurb: 'Make 60% and 20% dye standards with serological pipets.', title: 'Make dye standards', tag: 'Serological pipet',
  goal: 'Stock Blue #1 dye is 3.20 × 10⁻⁵ M. Make 10.00 mL of the 60% and the 20% standards in the two vials, using one serological pipet for dye and one for water. Record the concentration of each.',
  setup(w) { w.analyte = 'd'; wash(w, 90); waste(w, 210);
    spawn(w, 'beaker', { shape: 'beaker100', x: 360, label: 'dye stock', cap: '100 mL', ...Liq(70, { d: 3.2e-5 * 0.07 }), film: .6 });
    spawn(w, 'beaker', { shape: 'beaker100', x: 480, label: 'DI water', cap: '100 mL', ...Liq(80), film: .6 });
    spawn(w, 'spipet', { shape: 'spipet10', x: 620, y: 640, label: 'pipet A (dye)', ...Liq(0.05), upper: Liq(0.05), upperAt: 200 });
    spawn(w, 'spipet', { shape: 'spipet10', x: 700, y: 640, label: 'pipet B (water)', ...Liq(0.05), upper: Liq(0.05), upperAt: 200 });
    bulb(w, 780); spawn(w, 'vial', { shape: 'vial20', x: 950, label: '60% vial', tag: '60%', role: 'target', film: 0 }); spawn(w, 'vial', { shape: 'vial20', x: 1060, label: '20% vial', tag: '20%', role: 'target', film: 0 }); },
  notebook: [{ id: 'c60', label: '[dye] in 60% standard (M)', type: 'calc' }, { id: 'c20', label: '[dye] in 20% standard (M)', type: 'calc' }],
  hints: [['Rinse pipet A with dye. To deliver 6.00 mL, fill to the 4.00 mark (10 − 6), drain to the tip, then squeeze the bulb to blow out the last drop.', w => find(w, q => q.tag === '60%').V > 5.5], ['Water with pipet B: 4.00 mL (fill to the 6.00 mark). Cap (C) and invert (I).', w => find(w, q => q.tag === '60%').V > 9.5], ['20% standard: 2.00 mL dye (fill to the 8.00 mark) + 8.00 mL water (fill to the 2.00 mark).', w => find(w, q => q.tag === '20%').V > 9.5]],
  grade(w, nb) { const R = []; for (const [tag, frac, key] of [['60%', 0.6, 'c60'], ['20%', 0.2, 'c20']]) { const v = find(w, q => q.tag === tag); const c = conc(v, 'd'), want = 3.2e-5 * frac, acc = (c - want) / want * 100;
      R.push(row('Result', `${tag} standard: total volume 10.00 mL`, Math.abs(v.V - 10) <= 0.05 ? 1 : Math.abs(v.V - 10) <= 0.15 ? 0.5 : 0, 1, `${v.V.toFixed(2)} mL in the vial.`, SRC.sero));
      R.push(row('Result', `${tag} standard: concentration`, Math.abs(acc) <= 0.8 ? 2 : Math.abs(acc) <= 2 ? 1 : 0, 2, v.V > 0 ? `${c.toExponential(3)} M (${acc >= 0 ? '+' : ''}${acc.toFixed(2)}% from ${want.toExponential(2)} M).` : 'Empty.', SRC.sero));
      R.push(row('Calc', `${tag}: recorded concentration`, Math.abs(num(nb[key] && nb[key].typed) - want) / want < 0.01 ? 1 : 0, 1, `Expected ${want.toExponential(2)} M (3.20×10⁻⁵ × ${frac.toFixed(2)}). You wrote ${nb[key] && nb[key].typed || '—'}.`, SRC.sero));
      R.push(row('Technique', `${tag}: capped and inverted`, v.capped && (v.inv || 0) >= 3 ? 1 : 0, 1, '', SRC.sero)); }
    const blown = w.events.filter(e => e.ev === 'blowOut').length;
    R.push(row('Technique', 'Serological pipets blown out (they are calibrated to the tip)', blown >= 2 ? 1 : 0, 1, blown >= 2 ? '' : 'After draining a blow-out serological pipet, squeeze the bulb to push out the last drop.', SRC.sero));
    R.push(row('Technique', 'No liquid sucked into the bulb', w.items.some(q => q.flood) ? 0 : 1, 1, '', SRC.pipet));
    return { rows: R }; }
};
const TASKS = [T_TUT, T_PIPET, T_TITR, T_STD, T_DIL, T_SER];
