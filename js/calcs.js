/* calcs.js — randomized calculation practice with worked solutions (pre-lab + in-lab calcs from every experiment). */
'use strict';
const M = { KHP: 204.22, Pb: 207.2, PbSO4: 303.26, Al: 26.98, alum: 474.39 };
const pick = a => a[Math.floor(Math.random() * a.length)];
const rr = (a, b, d) => +(a + Math.random() * (b - a)).toFixed(d);
/* format to n significant figures; sci notation for small/large */
function sf(x, n) { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); if (e < -3 || e > 5) { const m = x / Math.pow(10, e); return `${m.toFixed(n - 1)} × 10<sup>${e}</sup>`; } return x.toFixed(Math.max(0, n - 1 - e)); }
function sfPlain(x, n) { return sf(x, n).replace(/<\/?sup>/g, '').replace(' × 10', '×10^'); }
function parseAns(s) {
  s = String(s).trim().replace(/\s+/g, '').replace(/,/g, '').replace(/[×xX]10\^?\(?([−\-+]?\d+)\)?/, 'e$1').replace(/−/g, '-').replace(/\*10\^?/, 'e').replace(/%$/, '');
  const v = Number(s); return isFinite(v) && s !== '' ? v : NaN;
}
function sigFigs(raw) {
  let s = String(raw).trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/^[-+]/, '').replace(/%$/, '');
  s = s.split(/[eE×xX*]/)[0];
  const dot = s.includes('.'); const digits = s.replace('.', '').replace(/^0+/, '');
  if (!digits) return 1; return dot ? digits.length : digits.replace(/0+$/, '').length || 1;
}
const steps = a => `<ol class="steps">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;

const GEN = {
  dilution: { name: 'Dilution C₁V₁ = C₂V₂', exp: 'All', make() {
    const C1 = rr(0.05, 2, 4), [V1, V2] = pick([[10.00, 100.0], [25.00, 250.0], [25.00, 100.0], [5.00, 50.00], [10.00, 50.00], [25.00, 50.00]]);
    const C2 = C1 * V1 / V2;
    return { q: `You pipet <b>${V1.toFixed(2)} mL</b> of <b>${C1.toFixed(4)} M</b> HCl into a ${V2} mL volumetric flask and dilute to the mark. What is the concentration of the diluted solution?`, ans: C2, n: 4, unit: 'M',
      sol: steps([`C₁V₁ = C₂V₂, so C₂ = C₁ × V₁ / V₂`, `C₂ = ${C1.toFixed(4)} M × ${V1.toFixed(2)} mL / ${V2} mL`, `C₂ = <b>${sf(C2, 4)} M</b> (4 sig figs: every number has 4)`]) }; } },
  undilute: { name: 'Back-calculate the original', exp: 'All', make() {
    const [V1, V2] = pick([[10.0, 50.0], [5.00, 25.00], [10.00, 100.0], [2.00, 10.00]]); const C2 = rr(1.2, 9.8, 2) * 1e-5; const C1 = C2 * V2 / V1;
    return { q: `A ${V1} mL sample was diluted to ${V2} mL. The diluted solution is <b>${sf(C2, 3)} M</b>. What was the concentration of the <i>original</i> (undiluted) sample?`, ans: C1, n: 3, unit: 'M',
      sol: steps([`The original is more concentrated, so multiply by the dilution factor V₂/V₁ = ${V2}/${V1} = ${(V2 / V1).toFixed(1)}`, `C₁ = ${sf(C2, 3)} × ${(V2 / V1).toFixed(1)} = <b>${sf(C1, 3)} M</b>`, `Check: original > diluted ✓`]) }; } },
  titration: { name: 'Titration → [HCl]', exp: 'Exp 2', make() {
    const c = rr(0.09, 0.85, 4), Vi = rr(0.10, 1.50, 2), Vt = rr(18, 32, 2), Vf = +(Vi + Vt).toFixed(2), Va = 25.00;
    const ans = c * (Vf - Vi) / Va;
    return { q: `Buret readings: initial <b>${Vi.toFixed(2)} mL</b>, final <b>${Vf.toFixed(2)} mL</b> of <b>${c.toFixed(4)} M</b> NaOH. The flask held <b>25.00 mL</b> of HCl. Find [HCl].`, ans, n: 4, unit: 'M',
      sol: steps([`V(NaOH) = ${Vf.toFixed(2)} − ${Vi.toFixed(2)} = ${(Vf - Vi).toFixed(2)} mL = ${((Vf - Vi) / 1000).toFixed(5)} L`, `mol NaOH = ${c.toFixed(4)} × ${((Vf - Vi) / 1000).toFixed(5)} = ${sf(c * (Vf - Vi) / 1000, 5)} mol`, `NaOH + HCl → NaCl + H₂O is 1 : 1, so mol HCl = mol NaOH`, `[HCl] = ${sf(c * (Vf - Vi) / 1000, 5)} mol / 0.02500 L = <b>${sf(ans, 4)} M</b>`]) }; } },
  khpTitr: { name: 'Standardize NaOH with KHP', exp: 'Exp 2', make() {
    const m = rr(0.4, 0.75, 4), V = rr(17, 34, 2); const mol = m / M.KHP, ans = mol / (V / 1000);
    return { q: `<b>${m.toFixed(4)} g</b> of KHP (204.22 g/mol) is dissolved and titrated with NaOH. The endpoint takes <b>${V.toFixed(2)} mL</b>. What is [NaOH]?`, ans, n: 4, unit: 'M',
      sol: steps([`mol KHP = ${m.toFixed(4)} / 204.22 = ${sf(mol, 4)} mol`, `KHP reacts 1 : 1 with NaOH, so mol NaOH = ${sf(mol, 4)} mol`, `[NaOH] = ${sf(mol, 4)} / ${(V / 1000).toFixed(5)} L = <b>${sf(ans, 4)} M</b>`]) }; } },
  khp: { name: 'KHP standard solution', exp: 'Exp 2', make() {
    const m1 = rr(14.5, 22, 4), dm = rr(1.6, 5.8, 4), m2 = +(m1 - dm).toFixed(4); const V = pick([100.00, 250.0]); const ans = (dm / M.KHP) / (V / 1000);
    return { q: `Weighing by difference: vial + KHP = <b>${m1.toFixed(4)} g</b> before, <b>${m2.toFixed(4)} g</b> after transferring. The KHP is made up to <b>${V === 100 ? '100.00' : '250.0'} mL</b> in a volumetric flask. Find [KHP] (204.22 g/mol).`, ans, n: 4, unit: 'M',
      sol: steps([`mass KHP = ${m1.toFixed(4)} − ${m2.toFixed(4)} = ${dm.toFixed(4)} g (weighing by difference)`, `mol = ${dm.toFixed(4)} / 204.22 = ${sf(dm / M.KHP, 4)} mol`, `[KHP] = ${sf(dm / M.KHP, 4)} / ${(V / 1000).toFixed(V === 100 ? 5 : 4)} L = <b>${sf(ans, 4)} M</b>`]) }; } },
  diffMass: { name: 'Weighing by difference', exp: 'All', make() {
    const m1 = rr(12, 25, 4), dm = rr(0.3, 2.5, 4), m2 = +(m1 - dm).toFixed(4);
    return { q: `A weighing bottle with sample weighs <b>${m1.toFixed(4)} g</b>. After tipping some sample into a beaker, it weighs <b>${m2.toFixed(4)} g</b>. What mass was transferred?`, ans: dm, n: sigFigs(dm.toFixed(4)), unit: 'g',
      sol: steps([`Transferred = before − after`, `${m1.toFixed(4)} − ${m2.toFixed(4)} = <b>${dm.toFixed(4)} g</b>`, `Subtraction keeps 4 decimal places (the balance reads to 0.0001 g)`]) }; } },
  lead: { name: '% Pb (gravimetric)', exp: 'Exp 1', make() {
    const ms = rr(0.9, 2.2, 4), pct = rr(20, 70, 2) / 100; const mp = +(ms * pct * M.PbSO4 / M.Pb).toFixed(4); const mPb = mp * M.Pb / M.PbSO4, ans = mPb / ms * 100;
    return { q: `A <b>${ms.toFixed(4)} g</b> sample gives <b>${mp.toFixed(4)} g</b> of dry PbSO₄ (303.26 g/mol; Pb = 207.2 g/mol). What is the % Pb by mass in the sample?`, ans, n: 4, unit: '%',
      sol: steps([`mol PbSO₄ = ${mp.toFixed(4)} / 303.26 = ${sf(mp / M.PbSO4, 4)} mol = mol Pb (1 Pb per PbSO₄)`, `mass Pb = ${sf(mp / M.PbSO4, 4)} × 207.2 = ${sf(mPb, 4)} g`, `% Pb = ${sf(mPb, 4)} / ${ms.toFixed(4)} × 100 = <b>${sf(ans, 4)} %</b>`]) }; } },
  grav: { name: 'Gravimetric % (any element)', exp: 'Exp 1', make() {
    const sys = pick([['Mg', 24.31, 'the Mg precipitate', 140.31], ['Ca', 40.08, 'CaC₂O₄', 128.10], ['Ba', 137.33, 'BaSO₄', 233.39], ['Cl', 35.45, 'AgCl', 143.32]]);
    const [el, Me, ppt, Mp] = sys; const ms = rr(1.0, 2.0, 4), pct = rr(15, 80, 1) / 100; const mp = +(ms * pct * Mp / Me).toFixed(4); const me = mp * Me / Mp, ans = me / ms * 100;
    return { q: `<b>${ms.toFixed(4)} g</b> of sample gives <b>${mp.toFixed(4)} g</b> of ${ppt} (${Mp} g/mol). ${el} = ${Me} g/mol, one ${el} per formula unit. What is the % ${el}?`, ans, n: 4, unit: '%',
      sol: steps([`mass ${el} = ${mp.toFixed(4)} × (${Me} / ${Mp}) = ${sf(me, 4)} g  (gravimetric factor)`, `% ${el} = ${sf(me, 4)} / ${ms.toFixed(4)} × 100 = <b>${sf(ans, 4)} %</b>`]) }; } },
  alum: { name: '% yield of alum', exp: 'Exp 4', make() {
    const mAl = rr(0.5, 1.2, 4), y = rr(35, 92, 1) / 100; const th = mAl / M.Al * M.alum; const mAlum = +(th * y).toFixed(4); const ans = mAlum / th * 100;
    return { q: `You start with <b>${mAl.toFixed(4)} g</b> of Al (26.98 g/mol) and collect <b>${mAlum.toFixed(4)} g</b> of alum, KAl(SO₄)₂·12H₂O (474.39 g/mol). What is the % yield?`, ans, n: 4, unit: '%',
      sol: steps([`mol Al = ${mAl.toFixed(4)} / 26.98 = ${sf(mAl / M.Al, 4)} mol`, `1 Al → 1 alum, so theoretical alum = ${sf(mAl / M.Al, 4)} × 474.39 = ${sf(th, 4)} g`, `% yield = actual / theoretical × 100 = ${mAlum.toFixed(4)} / ${sf(th, 4)} × 100 = <b>${sf(ans, 4)} %</b>`]) }; } },
  sero: { name: 'Serological-pipet standards', exp: 'Exp 3', make() {
    const pc = pick([20, 40, 60, 80, 30, 50, 70]), cs = rr(1.5, 6.5, 2) * 1e-5, Vs = pc / 10; const kind = Math.random() < 0.5;
    if (kind) return { q: `You need 10.00 mL of a <b>${pc}%</b> standard from the stock dye. How many mL of stock do you pipet (then fill to 10.00 mL with water)?`, ans: Vs, n: 3, unit: 'mL',
      sol: steps([`${pc}% of 10.00 mL is stock: 0.${String(pc).padStart(2, '0')} × 10.00 mL = <b>${Vs.toFixed(2)} mL</b> stock`, `Then add ${(10 - Vs).toFixed(2)} mL water to reach 10.00 mL`]) };
    const ans = cs * Vs / 10; return { q: `Stock dye is <b>${sf(cs, 3)} M</b>. You mix <b>${Vs.toFixed(2)} mL</b> stock with <b>${(10 - Vs).toFixed(2)} mL</b> water. What is the concentration of the standard?`, ans, n: 3, unit: 'M',
      sol: steps([`Total volume = ${Vs.toFixed(2)} + ${(10 - Vs).toFixed(2)} = 10.00 mL`, `C₂ = ${sf(cs, 3)} × ${Vs.toFixed(2)} / 10.00 = <b>${sf(ans, 3)} M</b>`]) }; } },
  beer: { name: "Beer's law A = εlc", exp: 'Exp 3', make() {
    const eps = rr(1.2, 13, 1) * 1e4, A = rr(0.150, 0.950, 3), l = 1.00; const kind = Math.random() < 0.5;
    if (kind) { const c = A / (eps * l); return { q: `A dye has ε = <b>${sf(eps, 3)} M⁻¹cm⁻¹</b>. In a 1.00 cm cuvette the absorbance is <b>${A.toFixed(3)}</b>. What is the concentration?`, ans: c, n: 3, unit: 'M',
      sol: steps([`A = εlc, so c = A / (εl)`, `c = ${A.toFixed(3)} / (${sf(eps, 3)} × 1.00) = <b>${sf(c, 3)} M</b>`]) }; }
    const T = rr(12, 85, 1); const Ab = -Math.log10(T / 100); return { q: `The spectrometer reads <b>${T.toFixed(1)} %T</b>. What is the absorbance?`, ans: Ab, n: 3, unit: '',
      sol: steps([`A = −log T, where T is a fraction: T = ${(T / 100).toFixed(3)}`, `A = −log(${(T / 100).toFixed(3)}) = <b>${Ab.toFixed(3)}</b>`, `(A has no units; report 3 decimal places, like the instrument)`]) }; } },
  serial: { name: 'Two-step dilution', exp: 'All', make() {
    const C0 = rr(0.1, 1.5, 4), a = pick([[10.00, 100.0], [25.00, 250.0], [5.00, 50.00]]), b = pick([[10.00, 100.0], [5.00, 50.00], [25.00, 100.0]]); const C2 = C0 * a[0] / a[1] * b[0] / b[1];
    return { q: `<b>${a[0].toFixed(2)} mL</b> of ${C0.toFixed(4)} M stock is diluted to ${a[1]} mL. Then <b>${b[0].toFixed(2)} mL</b> of that is diluted to ${b[1]} mL. What is the final concentration?`, ans: C2, n: 4, unit: 'M',
      sol: steps([`First: ${C0.toFixed(4)} × ${a[0].toFixed(2)}/${a[1]} = ${sf(C0 * a[0] / a[1], 4)} M`, `Second: ${sf(C0 * a[0] / a[1], 4)} × ${b[0].toFixed(2)}/${b[1]} = <b>${sf(C2, 4)} M</b>`, `Overall dilution factor = ${(a[1] / a[0] * b[1] / b[0]).toFixed(0)}×`]) }; } },
};
const D_CALC = { id: 'calcs', title: 'Quick calculation drills', tag: 'Drill', blurb: 'Random numbers every time, graded for value and sig figs, with worked solutions.',
  mount(view) {
    const topics = Object.keys(GEN); const st = { on: new Set(topics), i: 0, N: 10, ok: 0, sfok: 0, cur: null, answered: false };
    view.innerHTML = `<div class="drill pane calc"><h2>Calculation practice</h2>
      <p class="note">Type your answer (e.g. <span class="mono">0.1234</span> or <span class="mono">1.25e-4</span>). Correct value = within 0.5%. Right sig figs = bonus check.</p>
      <div class="chips">${topics.map(k => `<button class="chip on" data-k="${k}">${GEN[k].name}<small>${GEN[k].exp}</small></button>`).join('')}</div>
      <div class="cq"><div class="mono cnt"></div><p class="qtext"></p>
      <div class="cin"><input id="c-in" inputmode="decimal" autocomplete="off" placeholder="answer"><span class="unit"></span><button class="primary go">Check</button></div>
      <div class="fb" hidden></div></div></div>`;
    $$('.chip', view).forEach(b => b.onclick = () => { const k = b.dataset.k; if (st.on.has(k) && st.on.size > 1) st.on.delete(k); else st.on.add(k); b.classList.toggle('on', st.on.has(k)); next(true); });
    const next = (fresh) => { if (fresh) { st.i = 0; st.ok = 0; st.sfok = 0; } const k = pick([...st.on]); st.cur = Object.assign({ k }, GEN[k].make()); st.answered = false;
      $('.cnt', view).textContent = `${GEN[k].name} · ${GEN[k].exp} · question ${st.i + 1} of ${st.N} · ${st.ok} right`;
      $('.qtext', view).innerHTML = st.cur.q; $('.unit', view).textContent = st.cur.unit; $('#c-in').value = ''; $('.fb', view).hidden = true; $('.go', view).textContent = 'Check'; $('#c-in').focus({ preventScroll: true }); };
    $('.go', view).onclick = () => { const fb = $('.fb', view), c = st.cur;
      if (st.answered) { st.i++; if (st.i >= st.N) { saveDrill('calcs', Math.round(100 * st.ok / st.N));
          $('.cq', view).innerHTML = `<p class="big">${st.ok}/${st.N}</p><p>Sig figs right on ${st.sfok} of ${st.ok} correct answers.</p><button class="primary again">Another 10</button>`; $('.again', view).onclick = () => D_CALC.mount(view); return; } next(); return; }
      const raw = $('#c-in').value; const v = parseAns(raw); if (isNaN(v)) { fb.hidden = false; fb.innerHTML = 'Type a number, e.g. 0.1234 or 1.25e-4.'; return; }
      const ok = Math.abs(v - c.ans) <= Math.abs(c.ans) * 0.005; const sfr = sigFigs(raw) === c.n; if (ok) { st.ok++; if (sfr) st.sfok++; } st.answered = true; fb.hidden = false;
      fb.innerHTML = (ok ? `<b class="okc">✓ Correct.</b> ` : `<b class="badc">✗ Not quite.</b> `) + `Answer: <b class="mono">${sf(c.ans, c.n)} ${c.unit}</b>` +
        (ok && !sfr ? ` <span class="warnc">— but report ${c.n} sig figs (you gave ${sigFigs(raw)}). Multiply/divide: keep the fewest sig figs of any value used.</span>` : '') + (!ok && Math.abs(v - c.ans) <= Math.abs(c.ans) * 0.02 ? ' <span class="warnc">Close: check rounding in the middle steps.</span>' : '') +
        (!ok && c.ans && Math.abs(Math.log10(Math.abs(v / c.ans)) - Math.round(Math.log10(Math.abs(v / c.ans)))) < 0.01 && Math.round(Math.log10(Math.abs(v / c.ans))) !== 0 ? ' <span class="warnc">Off by a power of 10: did you convert mL to L?</span>' : '') +
        `<div class="sol"><b>Worked solution</b>${c.sol}</div>`;
      $('.go', view).textContent = st.i + 1 < st.N ? 'Next' : 'See score'; };
    $('#c-in').addEventListener('keydown', e => { if (e.key === 'Enter') $('.go', view).click(); });
    next(true);
  } };
