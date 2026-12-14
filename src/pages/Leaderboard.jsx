import { useMemo, useState } from 'react';
import Page from '../components/Page';
import Segmented from '../components/ui/Segmented';
import { Avatar } from '../components/Icon';
import { LeaderboardSkeleton } from '../components/skeletons';
import { simPlayers, weekKey } from '../data/players';
import { useStore } from '../lib/store';
import { cx, levelInfo } from '../lib/utils';

export default function Leaderboard() {
  const profile = useStore((s) => s.profile);
  const results = useStore((s) => s.results);
  const records = useStore((s) => s.records);
  const battle = useStore((s) => s.battle);
  const [metric, setMetric] = useState('wpm');
  const [scope, setScope] = useState('all');

  const rows = useMemo(() => {
    const weekAgo = Date.now() - 7 * 864e5;
    const bestAll = Math.round(Math.max(0, ...Object.values(records).map((r) => r.wpm), ...results.map((r) => r.wpm)));
    const bestWeek = Math.round(Math.max(0, ...results.filter((r) => r.at >= weekAgo).map((r) => r.wpm)));
    const me = { id: 'you', name: profile.name, icon: profile.avatar, wpm: bestAll, weekWpm: bestWeek, rating: battle.rating, level: levelInfo(profile.xp).level, you: true };
    const val = (p) => (metric === 'wpm' ? (scope === 'week' ? p.weekWpm : p.wpm) : metric === 'rating' ? p.rating : p.level);
    return [...simPlayers(weekKey()), me].map((p) => ({ ...p, value: val(p) }))
      .sort((a, b) => b.value - a.value || (a.you ? -1 : b.you ? 1 : 0))
      .map((p, i) => ({ ...p, rank: i + 1 }));
  }, [profile, results, records, battle, metric, scope]);

  const me = rows.find((r) => r.you);
  const above = me.rank > 1 ? rows[me.rank - 2] : null;
  const fmt = (p) => (metric === 'wpm' ? (p.value > 0 ? p.value + ' WPM' : '--') : metric === 'rating' ? String(p.value) : 'Lv ' + p.value);
  const pod = [rows[1], rows[0], rows[2]];

  return (
    <Page skeleton={<LeaderboardSkeleton />}>
      <header className="anim-in"><p className="eyebrow">Leaderboard</p><h1 className="h1">Local ranks</h1><p className="muted">You against simulated players. They refresh every week.</p></header>
      <Segmented label="Metric" value={metric} onChange={setMetric} options={[{ value: 'wpm', label: 'Speed' }, { value: 'rating', label: 'Rating' }, { value: 'level', label: 'Level' }]} />
      {metric === 'wpm' && <Segmented label="Scope" value={scope} onChange={setScope} options={[{ value: 'all', label: 'All time' }, { value: 'week', label: 'This week' }]} />}
      <section className="card anim-in">
        <p className="eyebrow">Your rank</p>
        <p className="h2 mono">#{me.rank} <span className="dim">of {rows.length}</span></p>
        <p className="muted">{above ? (me.value > 0 || metric !== 'wpm' ? (above.value - me.value) + ' to pass ' + above.name : 'Finish a test to enter the ranking.') : 'You are leading the board.'}</p>
      </section>
      <section className="podium anim-in" style={{ '--i': 1 }}>
        {pod.map((p) => (
          <div key={p.id} className={cx('pod', 'p' + p.rank, p.you && 'you')}>
            <span className="pod-n mono">{p.rank}</span>
            <Avatar name={p.icon} size={p.rank === 1 ? 52 : 42} />
            <b>{p.you ? 'You' : p.name}</b>
            <span className="mono">{fmt(p)}</span>
          </div>
        ))}
      </section>
      <ul className="stack">
        {rows.slice(3).map((p, i) => (
          <li key={p.id} className={cx('lb-row anim-in', p.you && 'you')} style={{ '--i': Math.min(i, 10) }}>
            <span className="lb-rank mono">{p.rank}</span>
            <Avatar name={p.icon} size={36} />
            <div className="grow lb-name"><b>{p.you ? p.name + ' (you)' : p.name}</b><span className="dim">Level {p.level}</span></div>
            <b className="mono">{fmt(p)}</b>
          </li>
        ))}
      </ul>
    </Page>
  );
}
