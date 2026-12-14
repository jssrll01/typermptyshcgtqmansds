import { useSyncExternalStore } from 'react';
import { load, save, defaults, hydrate, wipe } from './storage';
import { evaluateNew, ACHIEVEMENTS } from '../data/achievements';
import { dateKey, addDays, uid, levelInfo } from './utils';
import { toast } from './toast';

let state = load();
const subs = new Set();

function commit(next) { state = next; subs.forEach((f) => f()); save(state); }
export const getState = () => state;
export const subscribe = (f) => { subs.add(f); return () => { subs.delete(f); }; };
// Selectors must return stable references (sub-objects of state).
export const useStore = (sel = (s) => s) => useSyncExternalStore(subscribe, () => sel(state), () => sel(state));

export const setSettings = (p) => commit({ ...state, settings: { ...state.settings, ...p } });
export const setProfile = (p) => commit({ ...state, profile: { ...state.profile, ...p } });
export const setGoals = (p) => commit({ ...state, goals: { ...state.goals, ...p } });
export const dismissInstall = () => commit({ ...state, flags: { ...state.flags, installDismissed: Date.now() } });

export const streakNow = (daily) => {
  if (!daily.last) return 0;
  const t = dateKey();
  return daily.last === t || daily.last === addDays(t, -1) ? daily.streak : 0;
};

function settle(next, prevLevel, at) {
  const un = evaluateNew(next);
  if (un.length) {
    const ach = { ...next.achievements };
    un.forEach((a) => { ach[a.id] = at; });
    next = { ...next, achievements: ach, profile: { ...next.profile, xp: next.profile.xp + un.length * 40 } };
  }
  const lv = levelInfo(next.profile.xp).level;
  commit(next);
  un.forEach((a) => toast({ type: 'award', title: 'Achievement unlocked', message: a.name, ms: 3600 }));
  if (lv > prevLevel) toast({ type: 'success', title: 'Level up', message: 'You reached level ' + lv });
  return { unlocked: un.map((a) => a.id), levelUp: lv > prevLevel };
}

export function addResult(res) {
  const s = state, at = Date.now(), dk = dateKey(), id = uid();
  const prevLevel = levelInfo(s.profile.xp).level;
  const prev = res.recKey ? s.records[res.recKey] : null;
  const pb = res.completed !== false && !!res.recKey && res.time >= 5 && (!prev || res.wpm > prev.wpm);
  const dayKey = res.date || dk;
  let xp = Math.max(5, Math.round(res.wpm * (res.acc / 100) * (res.time / 15)));
  if (pb) xp += 25;
  if (res.mode === 'daily' && !s.daily.done[dayKey]) xp += 40;

  const { keys, ...slim } = res;
  const weak = Object.entries(keys || {}).filter(([, v]) => v.m > 0).sort((a, b) => b[1].m - a[1].m).slice(0, 6).map(([k, v]) => [k, v.m]);
  const rec = { ...slim, id, at, xp, pb, weak, unlocked: [] };

  const ks = { ...s.keyStats };
  for (const [k, v] of Object.entries(keys || {})) { const o = ks[k] || { h: 0, m: 0 }; ks[k] = { h: o.h + v.h, m: o.m + v.m }; }
  const t = s.today.date === dk ? s.today : { date: dk, tests: 0, seconds: 0 };
  const today = { date: dk, tests: t.tests + 1, seconds: t.seconds + res.time };
  const totals = {
    tests: s.totals.tests + 1, seconds: s.totals.seconds + res.time, chars: s.totals.chars + (res.chars || 0),
    words: s.totals.words + (res.words || 0), errors: s.totals.errors + (res.errors || 0)
  };
  let daily = s.daily;
  if (res.mode === 'daily') {
    const o = daily.done[dayKey];
    const done = { ...daily.done, [dayKey]: !o || res.wpm > o.wpm ? { wpm: res.wpm, acc: res.acc, at } : o };
    let streak = daily.streak;
    if (!o) streak = daily.last === addDays(dayKey, -1) ? daily.streak + 1 : daily.last === dayKey ? daily.streak : 1;
    daily = { done, streak, best: Math.max(daily.best, streak), last: !daily.last || dayKey > daily.last ? dayKey : daily.last };
  }
  const records = pb ? { ...s.records, [res.recKey]: { wpm: res.wpm, acc: res.acc, at, id } } : s.records;
  const base = { ...s, results: [rec, ...s.results].slice(0, 500), records, keyStats: ks, today, totals, daily, profile: { ...s.profile, xp: s.profile.xp + xp } };
  const out = settle(base, prevLevel, at);
  rec.unlocked = out.unlocked;
  return { result: rec, isBest: pb, ...out };
}

export function addMatch(m) {
  const s = state, at = Date.now();
  const prevLevel = levelInfo(s.profile.xp).level;
  const won = m.place === 1, b = s.battle, streak = won ? b.streak + 1 : 0;
  const rec = { ...m, id: uid(), at, won };
  const base = {
    ...s, matches: [rec, ...s.matches].slice(0, 200),
    battle: { played: b.played + 1, won: b.won + (won ? 1 : 0), streak, best: Math.max(b.best, streak), rating: Math.max(100, b.rating + (m.ratingDelta || 0)) },
    profile: { ...s.profile, xp: s.profile.xp + (m.xp || 0) }
  };
  settle(base, prevLevel, at);
  return rec;
}

export const deleteResult = (id) => commit({ ...state, results: state.results.filter((r) => r.id !== id) });
export const clearResults = () => commit({ ...state, results: [], matches: [] });
export function resetProgress() {
  const d = defaults(), p = state.profile;
  commit({ ...d, settings: state.settings, profile: { ...d.profile, name: p.name, avatar: p.avatar, createdAt: p.createdAt, onboarded: true } });
}
export function clearAllData() { wipe(); commit(defaults()); }
export const exportData = () => JSON.stringify({ app: 'typer', exportedAt: Date.now(), data: state }, null, 2);
export function importData(text) {
  try {
    const j = JSON.parse(text);
    const d = j && typeof j === 'object' && j.data && typeof j.data === 'object' ? j.data : j;
    if (!d || typeof d !== 'object' || Array.isArray(d)) return { ok: false, error: 'Invalid file' };
    if (!d.profile && !d.results && !d.settings) return { ok: false, error: 'Not a Typer export' };
    commit(hydrate(d));
    return { ok: true };
  } catch (e) { return { ok: false, error: 'Could not read file' }; }
}
export { ACHIEVEMENTS };
