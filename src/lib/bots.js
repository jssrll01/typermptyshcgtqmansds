import { rng } from './engine';

export const BOTS = [
  { id: 'tortoise', name: 'Tortoise', icon: 'turtle', wpm: 28, acc: 96, style: 'steady', blurb: 'Slow, steady and careful' },
  { id: 'rookie', name: 'Rookie', icon: 'bird', wpm: 42, acc: 92, style: 'erratic', blurb: 'Fast bursts, shaky rhythm' },
  { id: 'ember', name: 'Ember', icon: 'flame', wpm: 58, acc: 94, style: 'sprinter', blurb: 'Blazing start, fades late' },
  { id: 'volt', name: 'Volt', icon: 'zap', wpm: 75, acc: 95, style: 'steady', blurb: 'Relentless and consistent' },
  { id: 'nova', name: 'Nova', icon: 'rocket', wpm: 92, acc: 97, style: 'slowstart', blurb: 'Slow start, devastating finish' },
  { id: 'apex', name: 'Apex', icon: 'crown', wpm: 115, acc: 98, style: 'steady', blurb: 'The one to beat' }
];

const DT = 0.1;
export function buildTrack(bot, seed, maxT = 240) {
  const r = rng(String(seed) + bot.id);
  const p1 = r() * 6.28, p2 = r() * 6.28;
  const out = [0];
  let c = 0;
  for (let i = 1; i <= maxT / DT; i++) {
    const t = i * DT;
    let f = 1;
    if (bot.style === 'steady') f = 1 + 0.05 * Math.sin(t * 1.1 + p1);
    else if (bot.style === 'erratic') f = 1 + 0.28 * Math.sin(t * 1.9 + p1) + 0.18 * Math.sin(t * 4.7 + p2);
    else if (bot.style === 'sprinter') f = t < 12 ? 1.3 : Math.max(0.75, 1.3 - (t - 12) * 0.03);
    else if (bot.style === 'slowstart') f = t < 8 ? 0.7 : 1.15;
    c += ((bot.wpm * 5) / 60) * f * (bot.acc / 100) * DT;
    out.push(c);
  }
  return out;
}
export function trackAt(track, t) {
  const x = t / DT, i = Math.floor(x);
  if (i >= track.length - 1) return track[track.length - 1];
  return track[i] + (track[i + 1] - track[i]) * (x - i);
}
