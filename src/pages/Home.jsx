import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Play, Flame, Trophy, Gauge, Lightbulb } from 'lucide-react';
import Page from '../components/Page';
import Ring from '../components/ui/Ring';
import { Bar, TierBadge } from '../components/ui/Misc';
import { Avatar } from '../components/Icon';
import { HomeSkeleton } from '../components/skeletons';
import { ROUTES } from '../routes';
import { TIPS } from '../data/tips';
import { useStore, streakNow } from '../lib/store';
import { levelInfo, tierOf, dateKey, fmtDate } from '../lib/utils';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Home() {
  const profile = useStore((s) => s.profile);
  const results = useStore((s) => s.results);
  const records = useStore((s) => s.records);
  const goals = useStore((s) => s.goals);
  const today = useStore((s) => s.today);
  const daily = useStore((s) => s.daily);
  const lv = levelInfo(profile.xp);
  const tests = today.date === dateKey() ? today.tests : 0;
  const best = useMemo(() => Math.round(Math.max(0, ...Object.values(records).map((r) => r.wpm))), [records]);
  const avg = useMemo(() => { const r = results.slice(0, 10); return r.length ? Math.round(r.reduce((a, b) => a + b.wpm, 0) / r.length) : 0; }, [results]);
  const cards = ROUTES.filter((r) => r.home);
  const tip = TIPS[new Date().getDate() % TIPS.length];

  return (
    <Page skeleton={<HomeSkeleton />}>
      <header className="home-head anim-in">
        <Avatar name={profile.avatar} size={52} />
        <div className="grow"><p className="eyebrow">{greet()}</p><h1 className="h1">{profile.name}</h1></div>
        <div className="lvl"><span className="mono">Lv {lv.level}</span><Bar value={lv.pct} /></div>
      </header>

      <section className="card hero anim-in" style={{ '--i': 1 }}>
        <div className="hero-top">
          <div>
            <p className="eyebrow">Daily goal</p>
            <p className="h2 mono">{Math.min(tests, goals.dailyTests)}/{goals.dailyTests} tests</p>
            <p className="muted">{tests >= goals.dailyTests ? 'Goal complete. Keep going.' : 'Finish tests to fill the ring.'}</p>
          </div>
          <Ring value={tests / goals.dailyTests} size={76} stroke={7}><span className="mono">{Math.round(Math.min(1, tests / goals.dailyTests) * 100)}%</span></Ring>
        </div>
        <div className="hero-stats">
          <div className="hstat"><Trophy size={16} /><b className="mono">{best || '--'}</b><span>Best WPM</span></div>
          <div className="hstat"><Gauge size={16} /><b className="mono">{avg || '--'}</b><span>Avg last 10</span></div>
          <div className="hstat"><Flame size={16} /><b className="mono">{streakNow(daily)}</b><span>Day streak</span></div>
        </div>
        <div className="hero-cta">
          <Link to="/test" className="btn btn-primary btn-lg grow"><Play size={18} />Start typing</Link>
          {best > 0 && <TierBadge tier={tierOf(best)} />}
        </div>
      </section>

      {cards.length > 0 && (
        <section className="mode-grid">
          {cards.map((c, i) => {
            const Ic = c.home.icon;
            return (
              <Link key={c.path} to={c.path} className="mode anim-in" style={{ '--i': i + 2 }}>
                <span className="mode-ic"><Ic size={22} /></span>
                <b>{c.home.title}</b><span className="muted">{c.home.desc}</span>
              </Link>
            );
          })}
        </section>
      )}

      {results.length > 0 && (
        <section className="card anim-in" style={{ '--i': 6 }}>
          <h2 className="h3">Recent runs</h2>
          <ul className="list">
            {results.slice(0, 3).map((r) => (
              <li key={r.id}>
                <Link to={'/results/' + r.id} className="row-item">
                  <span className="mono big">{Math.round(r.wpm)}</span>
                  <span className="grow muted">{r.mode} - {Math.round(r.acc)}% accuracy</span>
                  <span className="dim">{fmtDate(r.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tip anim-in" style={{ '--i': 7 }}><Lightbulb size={18} /><p className="muted">{tip}</p></section>
    </Page>
  );
}
