/* profiles.js — glassware shapes.
   Each vessel is a solid of revolution: a list of [height above the bottom, inner radius] points (world px).
   Volume is integrated from the shape (V = k·Σ π r² dh) and k is chosen so the calibration mark sits at its
   true volume. So a level in a narrow neck rises fast, a level in a pipet bulb rises slowly — like real glass. */
'use strict';
const SHAPES = {};
function ellipseSeg(h0, h1, rNeck, rMax, n = 16) { // rounded bulb between h0 and h1
  const pts = [], mid = (h0 + h1) / 2, half = (h1 - h0) / 2;
  for (let i = 0; i <= n; i++) { const h = h0 + (h1 - h0) * i / n; const t = (h - mid) / half; pts.push([h, Math.max(rNeck, rMax * Math.sqrt(Math.max(0, 1 - t * t)))]); }
  return pts;
}
function makeShape(id, pts, ref) {
  // ref: {h: height of calibration, V: volume there} or {top: true, V} for nominal capacity at full height
  const H = pts[pts.length - 1][0];
  const r = h => { if (h <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) { if (h <= pts[i][0]) { const [h0, r0] = pts[i - 1], [h1, r1] = pts[i]; return h1 === h0 ? r1 : r0 + (r1 - r0) * (h - h0) / (h1 - h0); } } return pts[pts.length - 1][1]; };
  const dh = 0.25, n = Math.ceil(H / dh), raw = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) { const h = (i - 0.5) * dh; raw[i] = raw[i - 1] + Math.PI * r(h) ** 2 * dh; }
  const refH = ref.h != null ? ref.h : H; const k = ref.V / raw[Math.round(refH / dh)];
  const tab = raw.map(v => v * k);
  const S = {
    id, pts, H, r, k, tab, dh, cap: tab[n],
    V(h) { h = clamp(h, 0, H); return tab[Math.round(h / dh)]; },
    h(V) { if (V <= 0) return 0; if (V >= tab[n]) return H; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tab[m] < V) lo = m; else hi = m; } const f = (V - tab[lo]) / ((tab[hi] - tab[lo]) || 1); return (lo + f) * dh; }
  };
  SHAPES[id] = S; return S;
}
/* ---- the glassware set (world units: px; the bench is 1600 × 900) ---- */
makeShape('beaker100', [[0, 34], [92, 34]], { top: true, V: 125 });
makeShape('beaker150', [[0, 40], [104, 40]], { top: true, V: 185 });
makeShape('beaker250', [[0, 48], [124, 48]], { top: true, V: 300 });
makeShape('bottle500', [[0, 50], [132, 50], [150, 24], [156, 12], [178, 12]], { h: 150, V: 560 });
makeShape('erlen250', [[0, 62], [6, 63], [104, 18], [112, 15], [160, 15]], { h: 104, V: 265 });
makeShape('vial20', [[0, 15], [66, 15]], { top: true, V: 22 });
// 100.00 mL volumetric flask: round bulb, long neck, mark on the neck
makeShape('vflask100', [[0, 30], ...ellipseSeg(2, 96, 8, 50).slice(1).filter(p => p[0] < 92), [92, 8], [270, 8]], { h: 205, V: 100.00 });
makeShape('vflask250', [[0, 42], ...ellipseSeg(2, 128, 10, 66).slice(1).filter(p => p[0] < 124), [124, 10], [330, 10]], { h: 255, V: 250.0 });
// 25 mL volumetric pipet: taper, lower stem, bulb, upper stem. Calibrated mark holds 25.10 mL (0.10 mL stays in the tip by design).
makeShape('vpipet25', [[0, 0.7], [26, 2.2], [120, 2.4], ...ellipseSeg(122, 292, 2.4, 13.5).slice(1), [296, 2.4], [560, 2.4]], { h: 470, V: 25.10 });
// 10 mL serological pipet, graduated 0.00 (top) to 10.00 (tip), blow-out type
makeShape('spipet10', [[0, 0.8], [22, 4.0], [500, 4.0]], { h: 452, V: 10.00 });
// 50 mL buret: tip, stopcock, then a long tube graduated 0 (top) … 50 (bottom)
makeShape('buret50', [[0, 0.9], [44, 1.6], [70, 2.2], [92, 5.6], [610, 5.6]], { h: 580, V: 52.30 });
makeShape('pasteur', [[0, 0.8], [62, 2.2], [70, 4.6], [150, 4.6]], { top: true, V: 2.4 });
makeShape('funnel', [[0, 2.5], [22, 2.5], [56, 30]], { top: true, V: 12 });
/* calibration points for graduated items */
const BURET = { h0: 560, h50: 96 };          // height of the 0.00 and 50.00 graduations
BURET.V0 = SHAPES.buret50.V(BURET.h0); BURET.V50 = SHAPES.buret50.V(BURET.h50);
BURET.scale = (BURET.V0 - BURET.V50) / 50;     // mL of glass per mL of scale (≈1 by construction below)
const SPIPET = { h0: 452, h10: 0 };
/* rescale so the graduated distance is exactly 50.00 mL / 10.00 mL */
(function fixScale() {
  const b = SHAPES.buret50, f = 50 / (b.V(BURET.h0) - b.V(BURET.h50)); for (let i = 0; i < b.tab.length; i++) b.tab[i] *= f; b.cap = b.tab[b.tab.length - 1];
  BURET.V0 = b.V(BURET.h0); BURET.V50 = b.V(BURET.h50);
  const s = SHAPES.spipet10, g = 10 / (s.V(SPIPET.h0) - s.V(SPIPET.h10)); for (let i = 0; i < s.tab.length; i++) s.tab[i] *= g; s.cap = s.tab[s.tab.length - 1];
  SPIPET.V0 = s.V(SPIPET.h0); SPIPET.V10 = s.V(SPIPET.h10);
})();
const buretReadingOf = V => 50 - (V - BURET.V50);       // reading at the bottom of the meniscus
const buretVOfReading = R => BURET.V50 + (50 - R);
const seroReadingOf = V => 10 - (V - SPIPET.V10);
const seroVOfReading = R => SPIPET.V10 + (10 - R);
