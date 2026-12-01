/* calcexam.js — exam-style, multi-part calculation problems built from raw lab data (like the real final).
   Each problem gives a data table; you answer parts (a), (b), (c)... in order, the way the exam chains them. */
'use strict';
const tbl = (head, rows) => `<table class="dtab"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const f2 = x => x.toFixed(2), f4 = x => x.toFixed(4);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* three buret trials: two agree within 0.10 mL, one is off by 0.3–0.7 mL (the one you must leave out) */
function trials(V, outlier = true) {
  const v1 = +(V + rr(-0.04, 0.04, 2)).toFixed(2), v2 = +(v1 + pick([-1, 1]) * rr(0.02, 0.09, 2)).toFixed(2);
  const vs = [v1, v2]; if (outlier) vs.push(+(V + pick([-1, 1]) * rr(0.3, 0.7, 2)).toFixed(2));
  const order = shuffle(vs.map((v, k) => ({ v, good: k < 2 })));
  return order.map(o => { const i = rr(0.10, 2.40, 2); return { i, f: +(i + o.v).toFixed(2), v: o.v, good: o.good }; });
}
const trialTable = T => tbl(['', ...T.map((_, k) => `Trial ${k + 1}`)], [['Final reading (mL)', ...T.map(t => f2(t.f))], ['Initial reading (mL)', ...T.map(t => f2(t.i))]]);

const XGEN = {
  exp2full: { name: 'Exp 2: KHP → NaOH → unknown HCl', exp: 'Exp 2', make() {
    const m1 = rr(18, 24, 4), dm = rr(4.95, 5.25, 4), m2 = +(m1 - dm).toFixed(4); const cK = dm / M.KHP / 0.2500;
    const cNt = rr(0.0960, 0.1070, 4); const T1 = trials(cK * 25.00 / cNt); const good1 = T1.filter(t => t.good); const avg1 = (good1[0].v + good1[1].v) / 2; const cN = cK * 25.00 / avg1;
    const cH0 = rr(0.85, 1.15, 4); const T2 = trials(cH0 / 10 * 25.00 / cN, false); const avg2 = (T2[0].v + T2[1].v) / 2; const cHd = cN * avg2 / 25.00, cH0c = cHd * 10;
    const bad = T1.findIndex(t => !t.good) + 1;
    return { intro: `A KHP standard (204.22 g/mol) is made by weighing by difference and dissolving the KHP to <b>250.0 mL</b> in a volumetric flask.
      ${tbl(['Weighing', 'Mass (g)'], [['Weighing bottle + KHP, before', f4(m1)], ['Weighing bottle + KHP, after transfer', f4(m2)]])}
      <b>Standardizing NaOH:</b> 25.00 mL portions of the KHP standard are titrated with ~0.1 M NaOH. ${trialTable(T1)}
      <b>Unknown HCl:</b> 25.00 mL of the unknown HCl is diluted to 250.0 mL in a volumetric flask. 25.00 mL portions of the diluted HCl are titrated with the same NaOH. ${trialTable(T2)}
      <p class="note">Use only trials that agree within 0.15 mL.</p>`,
      parts: [
        { q: 'Mass of KHP transferred (g)?', ans: dm, n: sigFigs(f4(dm)), unit: 'g', sol: [`${f4(m1)} − ${f4(m2)} = <b>${f4(dm)} g</b> (by difference; keep 4 decimal places)`] },
        { q: '[KHP] in the 250.0 mL flask?', ans: cK, n: 4, unit: 'M', sol: [`mol KHP = ${f4(dm)} / 204.22 = ${sf(dm / M.KHP, 4)} mol`, `[KHP] = ${sf(dm / M.KHP, 4)} / 0.2500 L = <b>${sf(cK, 4)} M</b>`] },
        { q: 'Average volume of NaOH for the KHP titrations (mL), using only the agreeing trials?', ans: avg1, n: 4, unit: 'mL', tol: 0.0004, sol: [`Volumes: ${T1.map((t, k) => `T${k + 1} = ${f2(t.f)} − ${f2(t.i)} = ${f2(t.v)} mL`).join('; ')}`, `Trial ${bad} disagrees by more than 0.15 mL, so leave it out`, `Average = (${f2(good1[0].v)} + ${f2(good1[1].v)}) / 2 = <b>${f2(avg1)} mL</b>`] },
        { q: '[NaOH]?', ans: cN, n: 4, unit: 'M', sol: [`KHP + NaOH is 1 : 1, so c(NaOH)·V(NaOH) = c(KHP)·V(KHP)`, `c(NaOH) = ${sf(cK, 4)} × 25.00 / ${f2(avg1)} = <b>${sf(cN, 4)} M</b>`] },
        { q: '[HCl] in the <i>diluted</i> solution?', ans: cHd, n: 4, unit: 'M', sol: [`V(NaOH): ${T2.map(t => f2(t.v)).join(' and ')} mL agree; average = ${f2(avg2)} mL`, `HCl + NaOH is 1 : 1: c(HCl) = ${sf(cN, 4)} × ${f2(avg2)} / 25.00 = <b>${sf(cHd, 4)} M</b>`] },
        { q: '[HCl] in the original unknown?', ans: cH0c, n: 4, unit: 'M', sol: [`Dilution factor = 250.0 / 25.00 = 10.00`, `c(original) = ${sf(cHd, 4)} × 10.00 = <b>${sf(cH0c, 4)} M</b>`, `Check: original (~1 M) is 10× the diluted (~0.1 M) ✓`] }] }; } },

  exp2pre: { name: 'Exp 2 pre-lab: planning amounts', exp: 'Exp 2', make() {
    const V = pick([100.00, 250.0]), c = 0.1, mK = c * V / 1000 * M.KHP; const cS = rr(0.95, 1.25, 2), Vf = pick([250, 500]), Vs = 0.10 * Vf / cS;
    const cKt = rr(0.0985, 0.1015, 4), Vend = cKt * 25.00 / cS;
    return { intro: `Planning Exp 2. The KHP standard should be about <b>0.1 M</b> in a <b>${V === 100 ? '100.00' : '250.0'} mL</b> volumetric flask. The stockroom NaOH is <b>${cS.toFixed(2)} M</b>; you need about <b>${Vf} mL of ~0.10 M</b> NaOH.`,
      parts: [
        { q: 'Mass of KHP to weigh out (g, 2 decimal places)?', ans: mK, n: sigFigs(mK.toFixed(2)), unit: 'g', tol: 0.006, sol: [`mol = 0.1 mol/L × ${(V / 1000).toFixed(4)} L = ${sf(c * V / 1000, 3)} mol`, `mass = ${sf(c * V / 1000, 3)} × 204.22 = <b>${mK.toFixed(2)} g</b>`] },
        { q: 'Volume of stock NaOH to dilute (mL)?', ans: Vs, n: 3, unit: 'mL', tol: 0.01, sol: [`C₁V₁ = C₂V₂ → V₁ = 0.10 × ${Vf} / ${cS.toFixed(2)}`, `V₁ = <b>${sf(Vs, 3)} mL</b> (a graduated cylinder is fine: NaOH is standardized afterwards)`] },
        { q: `If you forgot to dilute and titrated 25.00 mL of ${sf(cKt, 4)} M KHP with the stock NaOH, what endpoint volume would you get (mL)?`, ans: Vend, n: 3, unit: 'mL', tol: 0.01, sol: [`V = ${sf(cKt, 4)} × 25.00 / ${cS.toFixed(2)} = <b>${sf(Vend, 3)} mL</b>`, `Only ~2 mL: the ±0.02 mL reading error becomes ~1% — that is why NaOH is diluted 10×`] }] }; } },

  exp1full: { name: 'Exp 1: lead gravimetric + toxicity', exp: 'Exp 1', make() {
    const b1 = rr(15, 22, 4), ms = rr(0.80, 0.95, 4), b2 = +(b1 - ms).toFixed(4); const pct = rr(30, 65, 2) / 100; const mp = +(ms * pct * M.PbSO4 / M.Pb).toFixed(4);
    const c3 = rr(28, 34, 4); const p3 = +(c3 + mp).toFixed(4), pw = +(p3 - rr(0.0025, 0.0070, 4)).toFixed(4);
    const mPbSO4 = p3 - c3, mPb = mPbSO4 * M.Pb / M.PbSO4, pctPb = mPb / ms * 100;
    const body = pick([60, 70, 80, 100]), dose = body * 0.100 * 0.800 / 0.05 / 1000, Vw = dose / mPb * 1000, days = Vw / 2;
    const mRough = pick([0.8, 0.9]), VNa = mRough / M.Pb / 0.35 * 1000;
    return { intro: `Pre-lab: the solid sample is about <b>${mRough} g</b>. In the lab, Pb²⁺ is precipitated as PbSO₄ (303.26 g/mol; Pb = 207.2 g/mol) with 0.35 M Na₂SO₄, filtered into a sintered glass crucible, washed with ethanol and dried in the oven.
      ${tbl(['Weighing', 'Mass (g)'], [['Bottle + sample, before', f4(b1)], ['Bottle + sample, after', f4(b2)], ['Empty crucible (cooled to room temperature)', f4(c3)], ['Crucible + PbSO₄, straight from the oven (still warm)', f4(pw)], ['Crucible + PbSO₄, cooled to room temperature', f4(p3)]])}
      `,
      parts: [
        { q: `Pre-lab: assuming the whole ${mRough} g sample were Pb, what volume of 0.35 M Na₂SO₄ is needed to precipitate it (mL, 2 sig figs)?`, ans: VNa, n: 2, unit: 'mL', tol: 0.03, sol: [`mol Pb = ${mRough} / 207.2 = ${sf(mRough / M.Pb, 3)} mol = mol SO₄²⁻ needed (1 : 1)`, `V = ${sf(mRough / M.Pb, 3)} / 0.35 = ${sf(VNa / 1000, 2)} L = <b>${sf(VNa, 2)} mL</b> (this is the maximum ever needed, so excess is guaranteed)`] },
        { q: 'Mass of sample (g)?', ans: ms, n: 4, unit: 'g', sol: [`${f4(b1)} − ${f4(b2)} = <b>${f4(ms)} g</b>`] },
        { q: 'Mass of PbSO₄ (g)?', ans: mPbSO4, n: sigFigs(f4(mPbSO4)), unit: 'g', sol: [`Use the room-temperature masses: ${f4(p3)} − ${f4(c3)} = <b>${f4(mPbSO4)} g</b>`, `The warm reading is too LOW: rising hot air pushes up on the pan (buoyancy). Never weigh warm objects`] },
        { q: '% Pb in the sample?', ans: pctPb, n: 4, unit: '%', sol: [`mass Pb = ${f4(mPbSO4)} × (207.2 / 303.26) = ${sf(mPb, 4)} g`, `% Pb = ${sf(mPb, 4)} / ${f4(ms)} × 100 = <b>${sf(pctPb, 4)} %</b>`] },
        { q: `Application: the sample was boiled down from 1000 L of town water. Kidney failure occurs at 0.800 mg Pb per L of blood. A ${body} kg person has 100 mL blood per kg, absorbs 5% of ingested lead, and drinks 2 L/day. How many days until kidney failure?`, ans: days, n: 3, unit: 'days', tol: 0.012, sol: [`Pb in blood needed = ${body} kg × 0.100 L/kg × 0.800 mg/L = ${sf(body * 0.08, 3)} mg`, `Ingested dose = ${sf(body * 0.08, 3)} mg / 0.05 = ${sf(dose * 1000, 3)} mg = ${sf(dose, 3)} g`, `Pb per 1000 L = ${sf(mPb, 4)} g → water needed = ${sf(dose, 3)} / ${sf(mPb, 4)} × 1000 L = ${sf(Vw, 3)} L`, `Days = ${sf(Vw, 3)} / 2 L/day = <b>${sf(days, 3)} days</b>`] }] }; } },

  exp4full: { name: 'Exp 4: alum synthesis', exp: 'Exp 4', make() {
    const mAl = rr(0.70, 0.90, 2), cK = pick([1.5, 2.0]); const nAl = mAl / M.Al, VK = nAl / cK * 1000, th = nAl * M.alum;
    const wg = rr(30, 45, 2), y = rr(40, 85, 1) / 100, mA = +(th * y).toFixed(2), wga = +(wg + mA).toFixed(2), pct = mA / th * 100;
    const can = 13.33, canAlum = pct / 100 * can / M.Al * M.alum; const Vr = pick([10, 12, 15]), mr = Vr / 1.7;
    return { intro: `Aluminum foil is dissolved in ${cK.toFixed(1)} M KOH: 2Al + 2KOH + 6H₂O → 2K⁺ + 2Al(OH)₄⁻ + 3H₂. The product is alum, KAl(SO₄)₂·12H₂O (474.39 g/mol); Al = 26.98 g/mol.
      ${tbl(['Weighing (top-loading balance)', 'Mass (g)'], [['Al foil', f2(mAl)], ['Watch glass', f2(wg)], ['Watch glass + dry alum', f2(wga)]])}`,
      parts: [
        { q: `Pre-lab: volume of ${cK.toFixed(1)} M KOH needed to react completely with the Al (mL)?`, ans: VK, n: 2, unit: 'mL', tol: 0.03, sol: [`mol Al = ${f2(mAl)} / 26.98 = ${sf(nAl, 3)} mol; Al : KOH = 2 : 2 = 1 : 1`, `V = ${sf(nAl, 3)} / ${cK.toFixed(1)} = <b>${sf(VK, 2)} mL</b> (2 sig figs: ${f2(mAl)} g and ${cK.toFixed(1)} M). The procedure then uses about double this, so KOH is in excess`] },
        { q: 'Theoretical yield of alum (g)?', ans: th, n: 2, unit: 'g', tol: 0.03, sol: [`1 Al → 1 alum (one Al per formula unit)`, `${sf(nAl, 3)} mol × 474.39 = <b>${sf(th, 2)} g</b> (limited by ${f2(mAl)} g → 2 sig figs)`] },
        { q: 'Actual mass of alum (g)?', ans: mA, n: sigFigs(f2(mA)), unit: 'g', tol: 0.002, sol: [`${f2(wga)} − ${f2(wg)} = <b>${f2(mA)} g</b> (by difference)`] },
        { q: '% yield?', ans: pct, n: 2, unit: '%', tol: 0.02, sol: [`% yield = ${f2(mA)} / ${sf(th, 4)} × 100 = <b>${sf(pct, 2)} %</b> (2 sig figs, from the Al mass)`] },
        { q: `Post-lab: at your % yield, what mass of alum would one ${can} g aluminum can make (g)?`, ans: canAlum, n: 3, unit: 'g', tol: 0.02, sol: [`theoretical = ${can} / 26.98 × 474.39 = ${sf(can / M.Al * M.alum, 4)} g`, `× ${sf(pct, 3)}% = <b>${sf(canAlum, 3)} g</b>`] },
        { q: `Recrystallizing: at 60 °C, 1 g of alum dissolves in 1.7 mL of water. What is the most alum that ${Vr} mL of 60 °C water can dissolve (g)?`, ans: mr, n: 2, unit: 'g', tol: 0.02, sol: [`${Vr} mL / 1.7 mL per g = <b>${sf(mr, 2)} g</b>`] }] }; } },

  exp3dil: { name: 'Exp 3: standards + dilution (allowed part)', exp: 'Exp 3', make() {
    const cs = rr(2.5, 6.5, 1) * 1e-5, pc = pick([20, 40, 60, 80]), Vs = pc / 10, cstd = cs * Vs / 10;
    const [a, b] = pick([[5.00, 25.00], [10.00, 50.00], [2.00, 10.00], [5.00, 50.00]]); const cd = rr(1.1, 4.9, 2) * 1e-6, c0 = cd * b / a;
    return { intro: `Stock dye is <b>${sf(cs, 2)} M</b>. Standards are made with serological pipets to a total of 10.00 mL. A drink sample is diluted before measuring: <b>${f2(a)} mL</b> of drink is diluted to <b>${f2(b)} mL</b>.`,
      parts: [
        { q: `Volume of stock dye for the ${pc}% standard (mL)?`, ans: Vs, n: 3, unit: 'mL', tol: 0.003, sol: [`${pc}% of 10.00 mL = <b>${Vs.toFixed(2)} mL</b> stock + ${(10 - Vs).toFixed(2)} mL water`, `On a 10 mL serological pipet: fill to the ${(10 - Vs).toFixed(2)} mark and drain to the tip, then blow out`] },
        { q: `Concentration of the ${pc}% standard (M)?`, ans: cstd, n: 2, unit: 'M', tol: 0.02, sol: [`C₂ = ${sf(cs, 2)} × ${Vs.toFixed(2)} / 10.00 = <b>${sf(cstd, 2)} M</b>`] },
        { q: `The diluted drink measures ${sf(cd, 2)} M. What is the dye concentration in the undiluted drink (M)?`, ans: c0, n: 2, unit: 'M', tol: 0.02, sol: [`Dilution factor = ${f2(b)} / ${f2(a)} = ${(b / a).toFixed(2)}`, `c(drink) = ${sf(cd, 2)} × ${(b / a).toFixed(2)} = <b>${sf(c0, 2)} M</b>`, `Check: the original must be more concentrated ✓`] }] }; } },

  molar: { name: 'Molar masses & mole conversions', exp: 'All', make() {
    const A = { K: 39.10, Al: 26.98, S: 32.07, O: 16.00, H: 1.008, C: 12.01, Pb: 207.2 };
    const mKHP = 8 * A.C + 5 * A.H + A.K + 4 * A.O, mAlum = A.K + A.Al + 2 * (A.S + 4 * A.O) + 12 * (2 * A.H + A.O), mPbSO4 = A.Pb + A.S + 4 * A.O;
    const g = rr(1.5, 6.5, 2), nAl = rr(0.010, 0.060, 4);
    return { intro: `Atomic masses (g/mol): K 39.10, Al 26.98, S 32.07, O 16.00, H 1.008, C 12.01, Pb 207.2.`,
      parts: [
        { q: 'Molar mass of KHP, KHC₈H₄O₄ (g/mol)?', ans: mKHP, n: 5, unit: 'g/mol', tol: 0.002, sol: [`C₈H₅KO₄: 8(12.01) + 5(1.008) + 39.10 + 4(16.00) = <b>${mKHP.toFixed(2)} g/mol</b>`] },
        { q: 'Molar mass of alum, KAl(SO₄)₂·12H₂O (g/mol)?', ans: mAlum, n: 5, unit: 'g/mol', tol: 0.002, sol: [`K + Al + 2(S + 4 O) + 12(2 H + O) = 39.10 + 26.98 + 2(96.07) + 12(18.016) = <b>${mAlum.toFixed(2)} g/mol</b>`, `Don't forget the 12 waters of hydration`] },
        { q: `Moles of PbSO₄ in ${g.toFixed(2)} g?`, ans: g / mPbSO4, n: 3, unit: 'mol', tol: 0.006, sol: [`M(PbSO₄) = 207.2 + 32.07 + 4(16.00) = ${mPbSO4.toFixed(2)} g/mol`, `mol = ${g.toFixed(2)} / ${mPbSO4.toFixed(2)} = <b>${sf(g / mPbSO4, 3)} mol</b>`] },
        { q: `Mass of alum that contains ${nAl.toFixed(4)} mol of Al (g)?`, ans: nAl * mAlum, n: 4, unit: 'g', tol: 0.003, sol: [`1 Al per alum, so mol alum = ${nAl.toFixed(4)}`, `mass = ${nAl.toFixed(4)} × ${mAlum.toFixed(2)} = <b>${sf(nAl * mAlum, 4)} g</b>`] }] }; } },

  errors: { name: 'Data: precision, % error, sig figs', exp: 'All', make() {
    let tru, vals, mean; do { tru = rr(0.0950, 0.1150, 4); vals = [0, 1, 2].map(() => +(tru * (1 + rr(-0.012, 0.012, 4))).toFixed(4)); mean = vals.reduce((s, v) => s + v, 0) / 3; } while (Math.abs(mean - tru) / tru < 0.002 || Math.max(...vals) === Math.min(...vals));
    const err = Math.abs(mean - tru) / tru * 100; const range = Math.max(...vals) - Math.min(...vals);
    const a = rr(10, 30, 2), b = rr(0.1, 2, 4), sum = a + b;
    return { intro: `Three titrations give [HCl] = <b>${vals.map(f4).join(' M, ')} M</b>. The accepted value is <b>${f4(tru)} M</b>.`,
      parts: [
        { q: 'Mean [HCl] (M)?', ans: mean, n: 4, unit: 'M', tol: 0.0006, sol: [`(${vals.map(f4).join(' + ')}) / 3 = <b>${f4(mean)} M</b>`] },
        { q: '% error of the mean (enter as a positive number)?', ans: err, n: Math.max(1, sigFigs(sf(err, 2))), unit: '%', tol: 0.05, abs: true, sol: [`% error = |experimental − accepted| / accepted × 100`, `|${f4(mean)} − ${f4(tru)}| / ${f4(tru)} × 100 = <b>${sf(err, 2)} %</b>`, `% error measures accuracy (closeness to the true value)`] },
        { q: 'Range of the three results (M)? (a simple measure of precision)', ans: range, n: sigFigs(f4(range)), unit: 'M', tol: 0.02, sol: [`highest − lowest = ${f4(Math.max(...vals))} − ${f4(Math.min(...vals))} = <b>${f4(range)} M</b>`, `Small range = precise; that says nothing about accuracy`] },
        { q: `Add ${f2(a)} mL + ${f4(b)} mL and report with correct sig figs (mL).`, ans: +sum.toFixed(2), n: sigFigs(sum.toFixed(2)), unit: 'mL', tol: 0.0002, sol: [`Adding/subtracting: keep the fewest <i>decimal places</i> (2, from ${f2(a)})`, `${f2(a)} + ${f4(b)} = ${sum.toFixed(4)} → <b>${sum.toFixed(2)} mL</b>`] }] }; } },
};

const D_CALCX = { id: 'calcexam', title: 'Exam-style calculations', tag: 'Drill', blurb: 'Full multi-part problems from raw lab data, like the real final: pick trials, chain the steps, sig figs graded.',
  mount(view) {
    const topics = Object.keys(XGEN); const st = { on: new Set(topics), cur: null, right: 0, total: 0 };
    view.innerHTML = `<div class="drill pane calc"><h2>Exam-style calculations</h2>
      <p class="note">One problem at a time, the way the final asks it: a data table, then parts (a), (b), (c)… where each answer feeds the next. Show-your-work style: carry extra digits, round only at the end. For quick single-step reps, use <a href="#calcs">Quick calculation drills</a>.</p>
      <div class="chips">${topics.map(k => `<button class="chip on" data-k="${k}">${XGEN[k].name}<small>${XGEN[k].exp}</small></button>`).join('')}</div>
      <div class="xq"></div></div>`;
    $$('.chip', view).forEach(b => b.onclick = () => { const k = b.dataset.k; if (st.on.has(k) && st.on.size > 1) st.on.delete(k); else st.on.add(k); b.classList.toggle('on', st.on.has(k)); next(); });
    const next = () => { const k = pick([...st.on]); st.cur = Object.assign({ k }, XGEN[k].make()); const c = st.cur;
      $('.xq', view).innerHTML = `<div class="mono cnt">${XGEN[k].name} · ${XGEN[k].exp} · score so far ${st.right}/${st.total} parts</div><div class="xintro">${c.intro}</div>` +
        c.parts.map((p, i) => `<div class="xpart" data-i="${i}"><p class="qtext"><b>(${'abcdefgh'[i]})</b> ${p.q}</p><div class="cin"><input inputmode="decimal" autocomplete="off" placeholder="answer"><span class="unit">${p.unit}</span><button class="primary go">Check</button><button class="ghost show">Show solution</button></div><div class="fb" hidden></div></div>`).join('') +
        `<div class="xend"><button class="primary nextp">New problem</button></div>`;
      $$('.xpart', view).forEach(el => { const p = c.parts[+el.dataset.i], inp = $('input', el), fb = $('.fb', el);
        const show = (head) => { fb.hidden = false; fb.innerHTML = head + `<div class="sol"><b>Worked solution</b>${steps(p.sol)}</div>`; };
        $('.go', el).onclick = () => { if (p.done) return; const raw = inp.value, v0 = parseAns(raw); if (isNaN(v0)) { fb.hidden = false; fb.innerHTML = 'Type a number, e.g. 0.1234 or 1.25e-4.'; return; }
          const v = p.abs ? Math.abs(v0) : v0; const ok = Math.abs(v - p.ans) <= Math.abs(p.ans) * (p.tol || 0.005) || Math.abs(v - parseAns(sfPlain(p.ans, p.n))) <= Math.abs(p.ans) * 1e-6; /* exact value, or the correctly rounded one */ const sfr = sigFigs(raw) === p.n; p.done = true; st.total++; if (ok) st.right++;
          inp.readOnly = true; el.classList.add(ok ? 'right' : 'wrong');
          show((ok ? `<b class="okc">✓ Correct.</b> ` : `<b class="badc">✗ Not quite.</b> `) + `Answer: <b class="mono">${sf(p.ans, p.n)} ${p.unit}</b>` +
            (ok && !sfr ? ` <span class="warnc">— report ${p.n} sig figs (you gave ${sigFigs(raw)}).</span>` : '') +
            (!ok && Math.abs(v - p.ans) <= Math.abs(p.ans) * 0.03 ? ' <span class="warnc">Close: check which values you used and your rounding.</span>' : '') +
            (!ok && p.ans && Math.abs(Math.log10(Math.abs(v / p.ans)) - Math.round(Math.log10(Math.abs(v / p.ans)))) < 0.01 && Math.round(Math.log10(Math.abs(v / p.ans))) !== 0 ? ' <span class="warnc">Off by a power of 10: mL vs L, or a dilution factor?</span>' : ''));
          const nx = el.nextElementSibling && $('input', el.nextElementSibling); if (nx) nx.focus({ preventScroll: true }); };
        $('.show', el).onclick = () => { if (!p.done) { p.done = true; st.total++; inp.readOnly = true; el.classList.add('wrong'); } show(`Answer: <b class="mono">${sf(p.ans, p.n)} ${p.unit}</b>`); };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') $('.go', el).click(); }); });
      $('.nextp', view).onclick = () => { if (st.total) saveDrill('calcexam', Math.round(100 * st.right / st.total)); next(); view.scrollIntoView && window.scrollTo({ top: 0 }); };
      $('.xpart input', view).focus({ preventScroll: true }); };
    next();
  } };
