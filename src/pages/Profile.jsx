import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Medal, History as HistoryIcon, Settings as SettingsIcon, Info, Pencil } from 'lucide-react';
import Page from '../components/Page';
import Icon from '../components/Icon';
import Slider from '../components/ui/Slider';
import { Bar, TierBadge } from '../components/ui/Misc';
import { ProfileSkeleton } from '../components/skeletons';
import { AVATARS } from '../data/avatars';
import { ACHIEVEMENTS } from '../data/achievements';
import { useStore, setProfile, setGoals } from '../lib/store';
import { toast } from '../lib/toast';
import { cx, fmtDate, fmtDuration, levelInfo, tierOf } from '../lib/utils';

export default function Profile() {
  const profile = useStore((s) => s.profile);
  const goals = useStore((s) => s.goals);
  const totals = useStore((s) => s.totals);
  const battle = useStore((s) => s.battle);
  const daily = useStore((s) => s.daily);
  const records = useStore((s) => s.records);
  const achievements = useStore((s) => s.achievements);
  const [name, setName] = useState(profile.name);
  const [pick, setPick] = useState(false);

  const lv = levelInfo(profile.xp);
  const best = Math.round(Math.max(0, ...Object.values(records).map((r) => r.wpm)));
  const commit = () => {
    const n = name.trim().slice(0, 16);
    if (!n) { setName(profile.name); return; }
    if (n !== profile.name) { setProfile({ name: n }); toast({ type: 'success', title: 'Name updated' }); }
    setName(n);
  };

  return (
    <Page skeleton={<ProfileSkeleton />}>
      <header className="prof-head anim-in">
        <button type="button" className="avatar prof-av" style={{ width: 72, height: 72 }} aria-label="Change avatar" aria-expanded={pick} onClick={() => setPick(!pick)}>
          <Icon name={profile.avatar} size={34} /><span className="prof-edit"><Pencil size={12} /></span>
        </button>
        <div className="grow stack" style={{ gap: 'var(--s-2)' }}>
          <input className="input" value={name} maxLength={16} aria-label="Username" onChange={(e) => setName(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          <TierBadge tier={tierOf(best)} />
        </div>
      </header>
      {pick && (
        <div className="av-grid" role="radiogroup" aria-label="Avatar">
          {AVATARS.map((a) => (
            <button key={a} type="button" role="radio" aria-checked={a === profile.avatar} aria-label={a} className={cx('av-opt', a === profile.avatar && 'on')} onClick={() => { setProfile({ avatar: a }); setPick(false); }}><Icon name={a} size={24} /></button>
          ))}
        </div>
      )}
      <section className="card anim-in" style={{ '--i': 1 }}>
        <div className="sec-head"><h2 className="h3">Level {lv.level}</h2><span className="mono dim">{lv.xp - lv.start} / {lv.next - lv.start} XP</span></div>
        <div style={{ marginTop: 'var(--s-3)' }}><Bar value={lv.pct} /></div>
      </section>
      <section className="stat-grid anim-in" style={{ '--i': 2 }}>
        <div className="stat"><span className="eyebrow">Tests</span><b className="mono big">{totals.tests}</b></div>
        <div className="stat"><span className="eyebrow">Time typed</span><b className="mono big">{fmtDuration(totals.seconds)}</b></div>
        <div className="stat"><span className="eyebrow">Battles won</span><b className="mono big">{battle.won}/{battle.played}</b></div>
        <div className="stat"><span className="eyebrow">Best streak</span><b className="mono big">{daily.best}</b></div>
        <div className="stat"><span className="eyebrow">Badges</span><b className="mono big">{Object.keys(achievements).length}/{ACHIEVEMENTS.length}</b></div>
        <div className="stat"><span className="eyebrow">Member since</span><b className="mono big" style={{ fontSize: 16 }}>{fmtDate(profile.createdAt)}</b></div>
      </section>
      <section className="card stack anim-in" style={{ '--i': 3 }}>
        <h2 className="h3">Goals</h2>
        <div><div className="sec-head"><span className="muted">Daily tests</span><b className="mono">{goals.dailyTests}</b></div>
          <Slider label="Daily test goal" value={goals.dailyTests} min={1} max={20} onChange={(v) => setGoals({ dailyTests: v })} /></div>
        <div><div className="sec-head"><span className="muted">Target speed</span><b className="mono">{goals.targetWpm} WPM</b></div>
          <Slider label="Target WPM" value={goals.targetWpm} min={10} max={200} step={5} onChange={(v) => setGoals({ targetWpm: v })} />
          <Bar value={best / goals.targetWpm} /><p className="dim" style={{ marginTop: 'var(--s-2)', fontSize: 12 }}>Best so far: {best || '--'} WPM</p></div>
      </section>
      <section className="card anim-in" style={{ '--i': 4 }}>
        {[['/achievements', Medal, 'Achievements'], ['/history', HistoryIcon, 'History'], ['/settings', SettingsIcon, 'Settings'], ['/about', Info, 'About and install']].map(([to, Ic, label]) => (
          <Link key={to} to={to} className="link-row"><Ic size={18} aria-hidden="true" /><span className="grow">{label}</span><ChevronRight size={16} className="dim" aria-hidden="true" /></Link>
        ))}
      </section>
    </Page>
  );
}
