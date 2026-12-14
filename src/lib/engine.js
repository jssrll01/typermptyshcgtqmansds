import { POOLS, ALL_EN, QUOTES, SNIPPETS } from '../data/words';
import { clamp } from './utils';

function hashStr(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}
export function rng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hashStr(String(seed));
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEVEL = {
  easy: { pp: 0, np: 0, sp: 0, cp: 0, qp: 0 },
  medium: { pp: 0.07, np: 0, sp: 0, cp: 0, qp: 0.012 },
  hard: { pp: 0.14, np: 0.09, sp: 0, cp: 0, qp: 0.02 },
  expert: { pp: 0.2, np: 0.14, sp: 0.1, cp: 0.03, qp: 0.025 }
};
const SYM = ['&', '@', '#', '%', '$', '*', '+', '=', '/'];

export function generateWords(o) {
  const { difficulty = 'medium', language = 'english', count = 50, punctuation = false, numbers = false, seed, weakKeys } = o;
  const r = rng(seed === undefined ? Math.floor(Math.random() * 4294967296) : seed);
  const L = LEVEL[difficulty] || LEVEL.medium;
  const code = language === 'code';
  const pp = code ? 0 : Math.max(L.pp, punctuation ? 0.16 : 0);
  const np = code ? 0 : Math.max(L.np, numbers ? 0.12 : 0);
  const pool = language === 'english' ? POOLS.english[difficulty] || POOLS.english.medium : POOLS[language] || POOLS.english.medium;
  const weak = weakKeys && weakKeys.length ? weakKeys : null;
  let wpool = null;
  if (weak) {
    const base = language === 'english' ? ALL_EN : pool;
    const f = base.filter((x) => weak.some((k) => x.toLowerCase().includes(k)));
    if (f.length >= 6) wpool = f;
  }
  const out = [];
  let cap = pp > 0;
  while (out.length < count) {
    const x = r();
    if (!code && !weak && x < L.qp) { out.push(...QUOTES[Math.floor(r() * QUOTES.length)].split(' ')); continue; }
    if (!code && !weak && x < L.qp + L.cp) { out.push(...SNIPPETS[Math.floor(r() * SNIPPETS.length)].split(' ')); continue; }
    const src = wpool && r() < 0.7 ? wpool : pool;
    let word = src[Math.floor(r() * src.length)];
    if (np && r() < np) {
      word = String(Math.floor(r() * (r() < 0.5 ? 100 : 10000)));
    } else if (!code) {
      if (pp > 0 && cap) { word = word[0].toUpperCase() + word.slice(1); cap = false; }
      if (L.sp && r() < L.sp) { const s = SYM[Math.floor(r() * SYM.length)]; word = r() < 0.5 ? s + word : word + s; }
      if (pp > 0 && r() < pp) {
        const q = r();
        if (q < 0.5) word += ',';
        else if (q < 0.8) { word += '.'; cap = true; }
        else if (q < 0.9) { word += '?'; cap = true; }
        else if (q < 0.95) word = '(' + word + ')';
        else word += ';';
      }
    }
    out.push(word);
  }
  return out.slice(0, count);
}

export function computeStats({ correct, typed, total, wrong, seconds }) {
  const min = Math.max(seconds, 0.001) / 60;
  return { wpm: correct / 5 / min, raw: typed / 5 / min, cpm: correct / min, acc: total ? clamp(((total - wrong) / total) * 100, 0, 100) : 100 };
}
export function consistency(inst) {
  const a = inst.slice(1).filter((x) => x > 0);
  if (a.length < 2) return 0;
  const m = a.reduce((s, x) => s + x, 0) / a.length;
  if (!m) return 0;
  const sd = Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length);
  return Math.round(clamp(100 * (1 - sd / m), 0, 100));
}
export function downsample(arr, max) {
  if (arr.length <= max) return arr;
  const step = arr.length / max;
  return Array.from({ length: max }, (_, i) => arr[Math.floor(i * step)]);
}
export function posFromChars(words, n) {
  let c = 0;
  for (let i = 0; i < words.length; i++) {
    const L = words[i].length + 1;
    if (n < c + L) return { w: i, off: n - c };
    c += L;
  }
  const last = words.length - 1;
  return { w: last, off: words[last].length };
}
