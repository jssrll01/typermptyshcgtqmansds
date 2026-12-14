import { getState } from './store';

let ctx = null;
function ac() {
  try {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) { return null; }
}
const vol = () => { const s = getState().settings; return s.sound ? s.volume / 100 : 0; };
function play(freq, dur, type = 'sine', gain = 0.15, when = 0) {
  const v = vol(); if (!v) return;
  const c = ac(); if (!c) return;
  try {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * v), t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* ignore */ }
}
export function haptic(p) {
  try { if (getState().settings.haptics && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ }
}
export const sfx = {
  key: () => play(620 + Math.random() * 60, 0.035, 'triangle', 0.18),
  error: () => { play(150, 0.09, 'sawtooth', 0.14); haptic(12); },
  tick: () => play(440, 0.12, 'sine', 0.25),
  go: () => { play(880, 0.25, 'sine', 0.3); haptic(30); },
  finish: () => { [523, 659, 784].forEach((f, i) => play(f, 0.22, 'sine', 0.25, i * 0.09)); haptic([20, 40, 20]); },
  unlock: () => { [659, 880, 1175].forEach((f, i) => play(f, 0.18, 'triangle', 0.22, i * 0.08)); }
};
