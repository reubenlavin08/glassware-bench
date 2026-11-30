/* Touch / iPad controls: an action pad that shows only the buttons for what you are holding.
   Buttons are press-and-hold, so you can drag with one finger and squeeze / pour / seal with another. */
var TOUCH = (navigator.maxTouchPoints || 0) > 0 || matchMedia('(pointer: coarse)').matches;
if (TOUCH) document.documentElement.classList.add('touch');

/* [label, key code, kind]  kind: 'hold' = held while pressed, 'tap' = one action, 'shift' = action with Shift held */
const PAD = {
  pipet: [['Squeeze', 'KeyS', 'hold'], ['Release', 'KeyW', 'hold'], ['Finger', 'KeyF', 'hold'], ['Drip', 'KeyD', 'hold'], ['Roll', 'KeyR', 'hold'], ['Eye level', 'KeyE', 'hold']],
  bulb: [['Squeeze', 'KeyS', 'hold'], ['Release', 'KeyW', 'hold']],
  pour: [['Pour', 'Space', 'hold']],
  beaker: [['Pour', 'Space', 'hold'], ['Stir', 'KeyS', 'hold']],
  rod: [['Stir', 'KeyS', 'hold']],
  vflask: [['Pour', 'Space', 'hold'], ['Invert (holding stopper)', 'KeyI', 'shift'], ['Eye level', 'KeyE', 'hold']],
  vial: [['Pour', 'Space', 'hold'], ['Cap', 'KeyC', 'tap'], ['Invert', 'KeyI', 'tap']],
  wash: [['Squirt', 'Space', 'hold'], ['Small squirt', 'KeyD', 'tap']],
  pasteur: [['Fill', 'KeyW', 'tap'], ['Drop', 'KeyD', 'tap']],
  indic: [['1 drop', 'KeyD', 'tap']],
  buret: [['Open ▲', 'ArrowUp', 'tap'], ['Close ▼', 'ArrowDown', 'tap'], ['Shut', 'Digit0', 'tap'], ['Drop', 'KeyD', 'tap'], ['½ drop', 'KeyD', 'shift'], ['Roll', 'KeyR', 'tap'], ['Card', 'KeyB', 'tap'], ['Eye level', 'KeyE', 'hold']],
  balance: [['Tare', 'KeyT', 'tap'], ['Doors', 'KeyO', 'tap']],
  spatula: [['Scoop / tap', 'Space', 'hold']],
  hotplate: [['On / off', 'KeyP', 'tap']],
  stirrer: [['On / off', 'KeyM', 'tap'], ['Slower', 'BracketLeft', 'tap'], ['Faster', 'BracketRight', 'tap']],
};
function padFor(s) {
  if (!s) return [];
  const t = s.type === 'bulb' && s.parent ? s.parent.type : s.type;
  if (t === 'vpipet' || t === 'spipet') return PAD.pipet;
  if (['bottle', 'erlen', 'boat'].includes(t)) return PAD.pour;
  if (t === 'beaker') return PAD.beaker;
  return PAD[t] || [];
}
function wireTouchPad(view) {
  if (!TOUCH) return;
  let pad = document.querySelector('.tpad');
  if (!pad) { pad = document.createElement('div'); pad.className = 'tpad'; document.body.appendChild(pad); }
  let sig = null;
  const press = (b, on) => {
    const w = UI.world; if (!w) return; const code = b.dataset.k, kind = b.dataset.kind;
    b.classList.toggle('on', on);
    if (kind === 'hold') { const first = on && !w.keys[code]; w.keys[code] = on; if (code === 'Shift') return; if (code === 'KeyE' && on) w.lastEye = w.t; if (first) keyAct(w, code, !!w.keys.Shift); }
    else if (on) { const sh = kind === 'shift'; const was = w.keys.Shift; if (sh) w.keys.Shift = true; w.keys[code] = true; keyAct(w, code, sh || !!w.keys.Shift); w.keys[code] = false; if (sh) w.keys.Shift = was; }
  };
  const build = () => {
    const w = UI.world; const list = padFor(w && w.sel).concat([['Close-up', 'KeyQ', 'tap']]);
    const s = list.map(x => x.join(':')).join('|'); if (s === sig) return; sig = s;
    if (w) for (const k of ['KeyS', 'KeyW', 'KeyF', 'KeyD', 'KeyR', 'KeyE', 'Space', 'Shift']) w.keys[k] = false;
    pad.innerHTML = list.map(([l, k, kind]) => `<button tabindex="-1" data-k="${k}" data-kind="${kind}" class="${kind === 'hold' ? 'hold' : ''}">${l}</button>`).join('');
    pad.querySelectorAll('button').forEach(b => {
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); press(b, true); });
      const off = e => { if (b.classList.contains('on')) press(b, false); };
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
      b.addEventListener('contextmenu', e => e.preventDefault());
    });
  };
  build(); clearInterval(wireTouchPad.t); wireTouchPad.t = setInterval(() => { if (!document.body.classList.contains('ingame')) { pad.innerHTML = ''; sig = null; return; } build(); }, 120);
}
