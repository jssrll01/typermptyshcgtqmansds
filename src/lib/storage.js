export const VERSION = 1;
const KEY = 'typer:data';
const BAK = 'typer:corrupt-backup';
let recovered = false;
export const wasRecovered = () => recovered;

export function defaults() {
  return {
    v: VERSION,
    profile: { name: 'Player', avatar: 'zap', createdAt: Date.now(), onboarded: false, xp: 0 },
    settings: {
      theme: 'midnight', intensity: 'normal', density: 'comfortable', fontSize: 24, caretStyle: 'line', caretSmooth: 90,
      sound: true, volume: 60, haptics: true, animation: 'full', showLiveWpm: true, showKeyboard: false,
      language: 'english', punctuation: false, numbers: false, defaultDuration: 30, defaultDifficulty: 'medium'
    },
    goals: { dailyTests: 3, targetWpm: 50 },
    results: [], matches: [], records: {}, achievements: {},
    daily: { done: {}, streak: 0, best: 0, last: '' },
    keyStats: {},
    totals: { tests: 0, seconds: 0, chars: 0, words: 0, errors: 0 },
    battle: { played: 0, won: 0, streak: 0, best: 0, rating: 1000 },
    today: { date: '', tests: 0, seconds: 0 },
    flags: { installDismissed: 0 }
  };
}

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const MIGRATIONS = { 0: (d) => d };
function migrate(d) {
  let v = Number(d.v) || 0;
  while (v < VERSION) { if (MIGRATIONS[v]) d = MIGRATIONS[v](d); v++; }
  d.v = VERSION;
  return d;
}
function merge(base, inc) {
  const out = {};
  for (const k of Object.keys(base)) {
    const b = base[k], i = isObj(inc) ? inc[k] : undefined;
    if (i === undefined) out[k] = b;
    else if (isObj(b)) out[k] = Object.keys(b).length === 0 ? (isObj(i) ? i : b) : merge(b, i);
    else if (Array.isArray(b)) out[k] = Array.isArray(i) ? i : b;
    else out[k] = typeof i === typeof b && (typeof i !== 'number' || Number.isFinite(i)) ? i : b;
  }
  return out;
}
const ENUM = {
  theme: ['midnight', 'graphite', 'abyss'], intensity: ['soft', 'normal', 'vivid'], density: ['compact', 'comfortable', 'spacious'],
  caretStyle: ['line', 'block', 'underline'], animation: ['full', 'reduced', 'off'],
  language: ['english', 'spanish', 'filipino', 'code'], defaultDifficulty: ['easy', 'medium', 'hard', 'expert']
};
const RANGE = { fontSize: [16, 40], caretSmooth: [0, 200], volume: [0, 100], defaultDuration: [5, 600] };

export function hydrate(raw) {
  const base = defaults();
  const d = merge(base, migrate(isObj(raw) ? { ...raw } : {}));
  d.results = d.results.filter((r) => isObj(r) && Number.isFinite(r.wpm) && typeof r.id === 'string').slice(0, 500);
  d.matches = d.matches.filter((m) => isObj(m) && typeof m.id === 'string').slice(0, 200);
  for (const k of Object.keys(ENUM)) if (!ENUM[k].includes(d.settings[k])) d.settings[k] = base.settings[k];
  for (const k of Object.keys(RANGE)) d.settings[k] = Math.min(RANGE[k][1], Math.max(RANGE[k][0], d.settings[k]));
  d.profile.name = String(d.profile.name).slice(0, 20) || 'Player';
  d.profile.xp = Math.max(0, d.profile.xp);
  d.goals.dailyTests = Math.min(20, Math.max(1, d.goals.dailyTests));
  return d;
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) {
      recovered = true;
      try { localStorage.setItem(BAK, raw); } catch (_) { /* ignore */ }
      return defaults();
    }
    if (!isObj(parsed)) { recovered = true; return defaults(); }
    return hydrate(parsed);
  } catch (e) { return defaults(); }
}

let timer = null, pending = null;
export function flush() {
  clearTimeout(timer); timer = null;
  if (!pending) return;
  try { localStorage.setItem(KEY, JSON.stringify(pending)); } catch (e) {
    try { localStorage.setItem(KEY, JSON.stringify({ ...pending, results: pending.results.slice(0, 100), matches: pending.matches.slice(0, 40) })); } catch (_) { /* quota */ }
  }
  pending = null;
}
export function save(s) { pending = s; clearTimeout(timer); timer = setTimeout(flush, 250); }
export function wipe() { pending = null; try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
}
