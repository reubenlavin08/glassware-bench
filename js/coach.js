/* coach.js — watches what you do. In Practice it explains a slip the moment it happens;
   in Exam it stays silent and everything comes out in the debrief. Each note cites its technique sheet. */
'use strict';
const SRC = {
  pipet: 'Technique: using a volumetric pipet', buret: 'Technique: using a buret', titr: 'Technique: titrations',
  std: 'Technique: standard solutions', weigh: 'Technique: weighing objects', glass: 'Technique: volumetric glassware',
  sero: 'Technique: diluting solutions (serological pipet)', obs: 'Taking observations in the lab'
};
/* live notes: [kind, text, source]. kind 'slip' = something a TA would mark; 'tip' = a nudge; 'good' = done right */
const NOTES = {
  stockContam: ['slip', 'You put glassware into a stock reagent. Never pipet or draw from a stock bottle (or a volumetric flask): pour what you need into a clean, dry beaker first. The stock may now be contaminated.', SRC.pipet],
  flood: ['slip', 'Liquid was drawn into the bulb. Stop releasing the bulb once the level is about 2 cm above the mark. A wet bulb contaminates the next sample.', SRC.pipet],
  airDrawn: ['tip', 'The tip came out of the liquid while the bulb was pulling, so air was drawn in. Keep the tip well below the surface while filling.', SRC.pipet],
  bulbOff: null, bulbOn: null,
  bubbles: ['tip', 'Squeezing the bulb with the tip in the liquid blows bubbles. Squeeze the air out first, then seal the bulb on the pipet.', SRC.pipet],
  blowOut: null,
  hangRemoved: null, drained: null, held10: ['good', 'Tip held on the wall ~10 s after draining: the calibrated volume has been delivered.', SRC.pipet],
  pipetRolled: null, buretRolled: null,
  overMark: ['slip', 'The meniscus went above the calibration mark. You cannot take liquid back out: in the lab you would start the solution again.', SRC.std],
  neckMiss: ['slip', 'Pouring into a narrow neck without a funnel: much of it ran down the outside. Use a funnel.', SRC.std],
  noRod: ['slip', 'Pouring from a beaker without guiding it down a stirring rod: drops run down the outside of the beaker and are lost.', SRC.std],
  solidPoured: ['slip', 'Undissolved solid went into the flask. Dissolve the solid completely in the beaker first.', SRC.std],
  solidSpill: ['slip', 'Solid fell onto the bench or balance. Spilled reagent is lost from your sample.', SRC.weigh],
  dissolved: ['good', 'All the solid has dissolved.', SRC.std],
  stopperNotHeld: ['slip', 'Hold the stopper firmly (Shift) while inverting, or solution leaks out.', SRC.std],
  invertNoStopper: ['slip', 'Never invert a volumetric flask without its stopper.', SRC.std],
  invert: null,
  bubbleLate: ['slip', 'The air bubble in the buret tip came out during the titration, so the reading jumped without that volume being delivered. Flush the tip (stopcock fully open over the waste beaker) before the initial reading.', SRC.buret],
  bubbleCleared: ['good', 'Tip flushed: no air bubble left in the buret tip.', SRC.buret],
  buretOverflow: ['slip', 'The buret overflowed. Fill it to just below the 0.00 mL line.', SRC.buret],
  buretHangRemoved: null, halfDropRinsed: ['good', 'Partial drop rinsed into the flask with the wash bottle: the right way to add less than one drop.', SRC.titr],
  wallsRinsed: ['good', 'Splashes rinsed down the inside walls: they can now react.', SRC.titr],
  indicator: null, titrantIn: null, onPan: null, offPan: null, tare: null, funnelOn: null, draw: null
};
const COACH = {
  fire(w, ev, data = {}) {
    w.events.push({ t: w.t, ev, data });
    const n = NOTES[ev]; if (n === undefined) return; if (!n) { this.special(w, ev, data); return; }
    const first = !w.events.slice(0, -1).some(e => e.ev === ev);
    if (!first && n[0] !== 'slip') return;
    if (w.mode === 'practice' && first) say(w, n[0], n[1], n[2]);
  },
  special(w, ev, d) {
    const P = w.mode === 'practice';
    if (ev === 'bulbOn' && d.sq < 0.3 && P) say(w, 'tip', 'The bulb was put on without squeezing it first, so it has no suction. Take it off, hold S to squeeze the air out, then put it back on.', SRC.pipet);
    if (ev === 'bulbOff' && !d.sealed && d.p.V > 0.5 && P) say(w, 'slip', 'The bulb came off with nothing sealing the top, so the pipet started draining. Hold F (index finger) BEFORE you pull the bulb off.', SRC.pipet);
    if (ev === 'blowOut') { if (d.p.type === 'vpipet' && d.tgt.role === 'target' && P) say(w, 'slip', 'You squeezed out the last bit after the pipet had drained. A volumetric pipet is calibrated "to deliver" with that small amount left in the tip, so blowing it out adds too much.', SRC.pipet); if (d.p.type === 'spipet' && P) say(w, 'good', 'Blown out: a serological pipet is calibrated to deliver everything down to the tip.', SRC.sero); }
    if (ev === 'titrantIn') { const e0 = d.e; if (!((e0.n.a || 0) > 0 && (e0.n.ind > 0 || initRead(w)))) { e0.rinseB = (e0.rinseB || 0) + d.v; return; } e0.titrV = (e0.titrV || 0) + d.v; if (w.cBfirst == null) { const b = find(w, q => q.type === 'buret'); w.cBfirst = conc(b, 'b'); } const e = d.e; const ex = (e.n.b || 0) - (e.n.a || 0) - (e.n.k || 0); const nearEq = ex > -0.0001 * (e.target || 0.1); // within ~1 mL of 0.1 M
      if (!(e.stir > 0) && !(e.swirl > 0)) { e.unstirred = (e.unstirred || 0) + d.v; if (P && e.unstirred > 0.5 && !e.toldStir) { e.toldStir = true; say(w, 'tip', 'The flask is not being stirred. Put it on the magnetic stirrer (M, low speed) or swirl it so each addition mixes.', SRC.buret); } }
      if (ex > -6e-5 && d.q > 0.35) { e.fastNear = true; if (P && !e.toldSlow) { e.toldSlow = true; say(w, 'tip', 'The pink flashes are lasting longer — you are close. Switch to drops (D) so you do not overshoot.', SRC.titr); } }
      if (!(e.n.ind > 0) && P && !e.toldInd) { e.toldInd = true; say(w, 'slip', 'There is no indicator in the flask, so you cannot see the endpoint. Add 2–3 drops of phenolphthalein first.', SRC.titr); } }
    if (ev === 'indicator' && d.e.indDrops === 4 && P) say(w, 'tip', 'More than 2–3 drops of indicator is unnecessary (the indicator itself is a weak acid).', SRC.titr);
    if (ev === 'onPan' && d.bal.res === 4 && d.bal.doorsOpen && P) say(w, 'tip', 'Close the balance doors (O) before reading: air currents make the reading drift.', SRC.weigh);
    if (ev === 'tare' && d.bal.doorsOpen && P) say(w, 'tip', 'Taring with the doors open gives a drifting zero. Close the doors first.', SRC.weigh);
    if (ev === 'hangRemoved' && d.tgt && d.tgt.role === 'waste' && P && !w.events.some(e => e.ev === 'hangRemoved' && e !== w.events[w.events.length - 1])) say(w, 'good', 'Hanging drop touched off on the waste beaker wall.', SRC.pipet);
    if (ev === 'drained' && d.p.type === 'vpipet' && !d.p.touch && d.dest && d.dest.role === 'target' && P) say(w, 'tip', 'Drain with the tip touching the inside wall of the flask, then keep it there for about 10 s.', SRC.pipet);
  },
  tick(w, dt) {},
};
function say(w, kind, text, src) {
  w.coach = w.coach || []; w.coach.unshift({ t: w.t, kind, text, src });
  if (kind !== 'tip' || w.mode === 'practice') w.toast = { t: w.t, text: text.split('. ')[0] + '.', kind: kind === 'good' ? 'good' : 'bad' };
  if (UI.onCoach) UI.onCoach();
}
/* ---------- debrief rows: {cat, title, got, max, why, effect, src} ---------- */
function row(cat, title, got, max, why = '', src = '', effect = '') { return { cat, title, got: Math.round(got * 2) / 2, max, why, src, effect }; }
function happened(w, ev, pred) { return w.events.some(e => e.ev === ev && (!pred || pred(e.data))); }
function firstT(w, ev, pred) { const e = w.events.find(e => e.ev === ev && (!pred || pred(e.data))); return e ? e.t : null; }
/* pipet technique rows, shared by every task that pipets */
function pipetRows(w, p, ideal) {
  const R = [];
  const rolls = w.events.filter(e => e.ev === 'pipetRolled' && e.data.p === p);
  const washRolls = rolls.filter(e => (describe(e.data.p) === 'water'));
  R.push(row('Technique', 'Rinsed the pipet with the sample (draw ~5 mL, roll level, discard)', p.cAt >= 0.9985 * ideal.c ? 2 : p.cAt >= 0.995 * ideal.c ? 1 : 0, 2,
    p.cAt != null ? `The solution inside the pipet when you delivered was ${(p.cAt / ideal.c * 100).toFixed(2)}% of the stock strength.${p.cAt < 0.9985 * ideal.c ? ' Water left from washing diluted it. Draw a few mL of sample, finger on, hold R to roll it level so it coats the walls, drain it to waste, and repeat.' : ''}` : 'No delivery happened.', SRC.pipet,
    p.cAt != null ? `${((p.cAt / ideal.c - 1) * 100).toFixed(2)}% on moles delivered` : ''));
  R.push(row('Technique', 'Never pipetted from the stock bottle', w.flags.stockContam ? 0 : 1, 1, w.flags.stockContam ? 'Glassware went into a stock reagent. Pour a portion into a clean dry beaker and work from that.' : '', SRC.pipet));
  R.push(row('Technique', 'No liquid sucked into the bulb', p.flood ? 0 : 1, 1, p.flood ? 'You kept releasing the bulb after the liquid reached the top. Stop ~2 cm above the mark.' : '', SRC.pipet));
  R.push(row('Technique', 'Index finger seal when the bulb came off', happened(w, 'bulbOff', d => d.p === p && !d.sealed && d.p.V > 0.5) ? 0 : 1, 1, happened(w, 'bulbOff', d => d.p === p && !d.sealed && d.p.V > 0.5) ? 'At least once you pulled the bulb off without F held, so the pipet drained uncontrolled.' : '', SRC.pipet));
  return R;
}
