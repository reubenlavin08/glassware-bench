/* util.js — small helpers shared by every module */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const fx = (v, d) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const num = v => { const x = parseFloat(String(v).trim().replace(/×\s*10\^?/, 'e').replace(/x\s*10\^?/, 'e')); return Number.isFinite(x) ? x : NaN; };
function decimals(str) { const s = String(str).trim(); const i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
function sigfigs(str) {
  let s = String(str).trim().toLowerCase().replace(/\s/g, '');
  let m = s.split(/e|x10\^?|×10\^?/)[0].replace(/^[+-]/, '');
  if (!/\d/.test(m)) return 0;
  const dot = m.includes('.');
  let d = m.replace('.', '').replace(/^0+/, '');
  if (!dot) d = d.replace(/0+$/, '');
  return d.length;
}
function hexToRgb(h) { h = h.trim(); if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number); h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function rgba(c, a) { const A = hexToRgb(c); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }
const store = {
  get(k, d) { try { const v = localStorage.getItem('gps-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('gps-' + k, JSON.stringify(v)); } catch (e) {} }
};
function fmtTime(t) { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; }
