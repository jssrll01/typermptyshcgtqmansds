export const MODE_LABEL = { timed: 'Timed', words: 'Words', practice: 'Practice', daily: 'Daily', battle: 'Battle' };
export const ordinal = (n) => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export function describeRun(r) {
  const base = MODE_LABEL[r.mode] || 'Test';
  if (r.mode === 'timed') return base + ' ' + r.duration + 's';
  if (r.mode === 'words') return base + ' ' + r.wordCount;
  return base;
}
export const dayLetter = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'narrow' });
};
