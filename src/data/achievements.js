import { levelInfo } from '../lib/utils';

export const CATS = ['Volume', 'Speed', 'Accuracy', 'Daily', 'Battle', 'Level'];

const maxWpm = (s) => Math.max(0, ...s.results.map((r) => r.wpm || 0), ...Object.values(s.records).map((r) => r.wpm || 0));
const clean = (s, acc) => s.results.filter((r) => r.acc >= acc && r.time >= 15 && r.completed !== false).length;
const lvl = (s) => levelInfo(s.profile.xp).level;
const A = (id, cat, name, desc, icon, target, tier, value) => ({ id, cat, name, desc, icon, target, tier, value });

export const ACHIEVEMENTS = [
  A('first_steps', 'Volume', 'First Steps', 'Complete your first test', 'footprints', 1, 'bronze', (s) => s.totals.tests),
  A('warming_up', 'Volume', 'Warming Up', 'Complete 10 tests', 'flame', 10, 'bronze', (s) => s.totals.tests),
  A('regular', 'Volume', 'Regular', 'Complete 50 tests', 'layers', 50, 'silver', (s) => s.totals.tests),
  A('dedicated', 'Volume', 'Dedicated', 'Complete 250 tests', 'mountain', 250, 'gold', (s) => s.totals.tests),
  A('ten_minutes', 'Volume', 'Ten Minutes', 'Type for 10 minutes in total', 'timer', 600, 'bronze', (s) => s.totals.seconds),
  A('one_hour', 'Volume', 'One Hour', 'Type for 1 hour in total', 'clock', 3600, 'silver', (s) => s.totals.seconds),
  A('ten_hours', 'Volume', 'Ten Hours', 'Type for 10 hours in total', 'hourglass', 36000, 'gold', (s) => s.totals.seconds),
  A('wpm_30', 'Speed', 'Getting Quick', 'Reach 30 WPM', 'gauge', 30, 'bronze', maxWpm),
  A('wpm_50', 'Speed', 'Fast Fingers', 'Reach 50 WPM', 'zap', 50, 'silver', maxWpm),
  A('wpm_70', 'Speed', 'Speed Demon', 'Reach 70 WPM', 'trending', 70, 'blue', maxWpm),
  A('wpm_90', 'Speed', 'Lightning', 'Reach 90 WPM', 'rocket', 90, 'purple', maxWpm),
  A('wpm_120', 'Speed', 'Sonic', 'Reach 120 WPM', 'crown', 120, 'gold', maxWpm),
  A('clean_run', 'Accuracy', 'Clean Run', 'Finish a 15s+ test at 95% accuracy', 'target', 1, 'bronze', (s) => clean(s, 95)),
  A('flawless', 'Accuracy', 'Flawless', 'Finish a 15s+ test at 100% accuracy', 'sparkles', 1, 'gold', (s) => clean(s, 100)),
  A('precision', 'Accuracy', 'Precision', 'Finish 10 tests at 95% accuracy or better', 'shield', 10, 'silver', (s) => clean(s, 95)),
  A('daily_1', 'Daily', 'Daily Starter', 'Complete a daily challenge', 'calendar', 1, 'bronze', (s) => Object.keys(s.daily.done).length),
  A('streak_3', 'Daily', 'On a Roll', 'Reach a 3 day streak', 'flame', 3, 'silver', (s) => s.daily.best),
  A('streak_7', 'Daily', 'Weekly Warrior', 'Reach a 7 day streak', 'award', 7, 'gold', (s) => s.daily.best),
  A('streak_30', 'Daily', 'Unstoppable', 'Reach a 30 day streak', 'trophy', 30, 'purple', (s) => s.daily.best),
  A('battle_1', 'Battle', 'Challenger', 'Play your first battle', 'swords', 1, 'bronze', (s) => s.battle.played),
  A('win_1', 'Battle', 'First Blood', 'Win a battle', 'medal', 1, 'silver', (s) => s.battle.won),
  A('win_10', 'Battle', 'Veteran', 'Win 10 battles', 'trophy', 10, 'gold', (s) => s.battle.won),
  A('win_streak_3', 'Battle', 'Hot Streak', 'Win 3 battles in a row', 'flag', 3, 'blue', (s) => s.battle.best),
  A('level_5', 'Level', 'Rising Star', 'Reach level 5', 'star', 5, 'silver', lvl),
  A('level_10', 'Level', 'Elite', 'Reach level 10', 'gem', 10, 'purple', lvl)
];

export const progressOf = (a, s) => Math.min(a.target, Math.max(0, a.value(s)));
export const evaluateNew = (s) => ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.value(s) >= a.target);
