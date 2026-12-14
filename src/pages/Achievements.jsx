import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import Page from '../components/Page';
import Icon from '../components/Icon';
import Ring from '../components/ui/Ring';
import Segmented from '../components/ui/Segmented';
import { Bar } from '../components/ui/Misc';
import { AchievementsSkeleton } from '../components/skeletons';
import { ACHIEVEMENTS, CATS, progressOf } from '../data/achievements';
import { useStore } from '../lib/store';
import { cx, fmtDate, fmtDuration } from '../lib/utils';

const TC = { bronze: 'var(--bronze)', silver: 'var(--silver)', gold: 'var(--gold)', blue: 'var(--tier-blue)', purple: 'var(--tier-purple)' };
const TIME_IDS = ['ten_minutes', 'one_hour', 'ten_hours'];
const fmtVal = (a, v) => (TIME_IDS.includes(a.id) ? fmtDuration(v) : String(Math.floor(v)));

export default function Achievements() {
  const s = useStore();
  const [cat, setCat] = useState('All');
  const [view, setView] = useState('all');

  const rows = useMemo(() => ACHIEVEMENTS.map((a) => ({ a, v: progressOf(a, s), at: s.achievements[a.id] })), [s]);
  const unlocked = rows.filter((r) => r.at).length;
  const shown = useMemo(() => rows
    .filter((r) => (cat === 'All' || r.a.cat === cat) && (view === 'all' || (view === 'unlocked' ? !!r.at : !r.at)))
    .sort((x, y) => (x.at ? 0 : 1) - (y.at ? 0 : 1) || (y.v / y.a.target) - (x.v / x.a.target)), [rows, cat, view]);

  return (
    <Page skeleton={<AchievementsSkeleton />}>
      <header className="anim-in"><p className="eyebrow">Achievements</p><h1 className="h1">Badges</h1></header>
      <section className="card row anim-in" style={{ '--i': 1 }}>
        <Ring value={unlocked / ACHIEVEMENTS.length} size={72} stroke={7}><b className="mono">{unlocked}</b></Ring>
        <div className="grow"><p className="h2 mono">{unlocked} / {ACHIEVEMENTS.length}</p><p className="muted">Each badge grants 40 XP. {unlocked * 40} XP earned so far.</p></div>
      </section>
      <div className="filters" role="tablist" aria-label="Category">
        {['All', ...CATS].map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} className={cx('pill', cat === c && 'on')} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <Segmented label="Status" value={view} onChange={setView} options={[{ value: 'all', label: 'All' }, { value: 'unlocked', label: 'Unlocked' }, { value: 'locked', label: 'Locked' }]} />
      <ul className="stack">
        {shown.map(({ a, v, at }, i) => (
          <li key={a.id} className={cx('ach', at ? 'on' : 'lock')} style={{ '--c': TC[a.tier] || 'var(--accent)', '--i': Math.min(i, 12) }}>
            <span className="ach-ic">{at ? <Icon name={a.icon} size={22} /> : <Lock size={20} aria-hidden="true" />}</span>
            <div className="ach-main">
              <div className="sec-head"><b>{a.name}</b><span className="dim mono">{at ? fmtDate(at) : fmtVal(a, v) + ' / ' + fmtVal(a, a.target)}</span></div>
              <span className="muted ach-desc">{a.desc}</span>
              <Bar value={v / a.target} color={at ? 'var(--c)' : undefined} />
            </div>
          </li>
        ))}
      </ul>
    </Page>
  );
}
