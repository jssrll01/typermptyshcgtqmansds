export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const cx = (...a) => a.filter(Boolean).join(' ');
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const p2 = (n) => String(n).padStart(2, '0');
export const dateKey = (d = new Date()) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
export const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dateKey(new Date(y, m - 1, d + n)); };
export const fmtTime = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + p2(s % 60); };
export const fmtDuration = (s) => {
  s = Math.round(s);
  if (s < 60) return s + 's';
  if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
  return Math.floor(s / 3600) + 'h ' + Math.floor((s % 3600) / 60) + 'm';
};
export const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const fmtDateTime = (t) => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const levelInfo = (xp) => {
  xp = Math.max(0, xp || 0);
  const level = Math.floor(Math.sqrt(xp / 120)) + 1;
  const start = 120 * (level - 1) ** 2, next = 120 * level ** 2;
  return { level, xp, start, next, pct: (xp - start) / (next - start) };
};

export const TIERS = [
  { id: 'bronze', name: 'Bronze', min: 0, color: 'var(--bronze)' },
  { id: 'silver', name: 'Silver', min: 30, color: 'var(--silver)' },
  { id: 'gold', name: 'Gold', min: 50, color: 'var(--gold)' },
  { id: 'platinum', name: 'Platinum', min: 70, color: 'var(--tier-blue)' },
  { id: 'master', name: 'Master', min: 90, color: 'var(--tier-purple)' }
];
export const tierOf = (wpm) => { let t = TIERS[0]; for (const x of TIERS) if (wpm >= x.min) t = x; return t; };
export const accColor = (a) => (a >= 97 ? 'var(--ok)' : a >= 90 ? 'var(--accent)' : a >= 80 ? 'var(--warn)' : 'var(--err)');

export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    try {
      const a = document.createElement('textarea');
      a.value = t; a.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(a); a.select();
      const ok = document.execCommand('copy'); a.remove(); return ok;
    } catch (_) { return false; }
  }
}
