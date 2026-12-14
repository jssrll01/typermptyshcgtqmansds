import { rng } from '../lib/engine';
import { dateKey } from '../lib/utils';

const NAMES = ['Nyx', 'Kairo', 'Mavis', 'Orion', 'Juno', 'Piper', 'Rex', 'Sable', 'Tango', 'Vesper', 'Wren', 'Zephyr', 'Atlas', 'Blaze', 'Cleo', 'Dash', 'Echo', 'Fable', 'Gale', 'Haze', 'Indy', 'Jett', 'Kite', 'Luna'];
const ICONS = ['zap', 'flame', 'rocket', 'crown', 'ghost', 'bot', 'cat', 'dog', 'skull', 'gem', 'swords', 'bird', 'rabbit', 'turtle'];

export function weekKey(d = new Date()) {
  const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return dateKey(t);
}

export function simPlayers(week) {
  const wr = rng('lb-week-' + week);
  return NAMES.map((name, i) => {
    const b = rng('lb-player-' + name);
    const wpm = 30 + Math.round(b() * 85);
    const rating = 800 + Math.round(wpm * 5 + b() * 180);
    const level = 2 + Math.floor(b() * 18);
    const acc = Math.round(90 + b() * 8);
    return { id: 'sim-' + i, name, icon: ICONS[i % ICONS.length], wpm, weekWpm: Math.round(wpm * (0.82 + wr() * 0.16)), rating, level, acc, you: false };
  });
}
