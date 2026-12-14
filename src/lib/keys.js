export function keyRates(ks, min = 8) {
  return Object.entries(ks || {})
    .map(([k, v]) => {
      const miss = (v && v.m) || 0, att = miss + ((v && v.h) || 0);
      return { k, att, miss, rate: att ? miss / att : 0 };
    })
    .filter((x) => x.att >= min)
    .sort((a, b) => b.rate - a.rate);
}
export const weakLetters = (ks, n = 5) => keyRates(ks).filter((x) => /^[a-z]$/.test(x.k) && x.rate > 0.04).slice(0, n);
export function heatMap(ks) {
  const h = {};
  keyRates(ks, 5).forEach((x) => { if (x.rate > 0) h[x.k] = Math.min(1, x.rate * 5); });
  return h;
}
