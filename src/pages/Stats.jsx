import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import Page from '../components/Page';
import TrendChart from '../components/charts/TrendChart';
import BarChart from '../components/charts/BarChart';
import Keyboard from '../components/Keyboard';
import { EmptyState, TierBadge } from '../components/ui/Misc';
import { StatsSkeleton } from '../components/skeletons';
import { useStore } from '../lib/store';
import { keyRates, heatMap } from '../lib/keys';
import { cap, dayLetter } from '../lib/labels';
import { addDays, dateKey, fmtDuration, tierOf } from '../lib/utils';

export default function Stats() {
  const results = useStore((s) => s.results);
  const records = useStore((s) => s.records);
  const totals = useStore((s) => s.totals);
  const battle = useStore((s) => s.battle);
  const keyStats = useStore((s) => s.keyStats);

  const d = useMemo(() => {
    const n = results.length, recent = results.slice(0, 50);
    const best = Math.round(Math.max(0, ...results.map((r) => r.wpm), ...Object.values(records).map((r) => r.wpm)));
    const avg = n ? Math.round(recent.reduce((a, b) => a + b.wpm, 0) / recent.length) : 0;
    const acc = n ? Math.round(recent.reduce((a, b) => a + b.acc, 0) / recent.length) : 0;
    const cs = recent.filter((r) => r.consistency > 0);
    const cons = cs.length ? Math.round(cs.reduce((a, b) => a + b.consistency, 0) / cs.length) : 0;
    const last = results.slice(0, 20).reverse();
    const trend = last.map((r) => Math.round(r.wpm));
    const accTrend = last.map((r) => Math.round(r.acc * 10) / 10);
    const accLo = accTrend.length ? Math.max(0, Math.floor((Math.min(...accTrend) - 5) / 10) * 10) : 0;
    const per = {};
    results.forEach((r) => { const k = dateKey(new Date(r.at)); per[k] = (per[k] || 0) + 1; });
    const today = dateKey();
    const week = Array.from({ length: 7 }, (_, i) => { const k = addDays(today, i - 6); return { label: dayLetter(k), value: per[k] || 0 }; });
    const recs = Object.entries(records).map(([k, v]) => {
      const [m, a, df] = k.split(':');
      const label = m === 'timed' ? a + 's - ' + cap(df) : m === 'words' ? a + ' words - ' + cap(df) : m === 'daily' ? 'Daily Challenge' : k;
      return { k, wpm: v.wpm, acc: v.acc, label };
    }).sort((a, b) => b.wpm - a.wpm).slice(0, 6);
    return { n, best, avg, acc, cons, trend, accTrend, accLo, week, recs };
  }, [results, records]);

  const heat = useMemo(() => heatMap(keyStats), [keyStats]);
  const weak = useMemo(() => keyRates(keyStats).filter((x) => x.rate > 0).slice(0, 6), [keyStats]);

  return (
    <Page skeleton={<StatsSkeleton />}>
      <header className="anim-in"><p className="eyebrow">Statistics</p><h1 className="h1">Your performance</h1></header>
      {!d.n ? (
        <EmptyState icon={BarChart3} title="No data yet" text="Finish a test and your trends, records and heatmap will show up here."
          action={<Link to="/test" className="btn btn-primary">Take a test</Link>} />
      ) : (
        <>
          <section className="stat-grid anim-in" style={{ '--i': 1 }}>
            <div className="stat"><span className="eyebrow">Best WPM</span><b className="mono big">{d.best}</b></div>
            <div className="stat"><span className="eyebrow">Average</span><b className="mono big">{d.avg}</b></div>
            <div className="stat"><span className="eyebrow">Accuracy</span><b className="mono big">{d.acc}%</b></div>
            <div className="stat"><span className="eyebrow">Consistency</span><b className="mono big">{d.cons}%</b></div>
            <div className="stat"><span className="eyebrow">Tests</span><b className="mono big">{totals.tests}</b></div>
            <div className="stat"><span className="eyebrow">Time typed</span><b className="mono big">{fmtDuration(totals.seconds)}</b></div>
          </section>
          <section className="card anim-in" style={{ '--i': 2 }}>
            <div className="sec-head"><h2 className="h3">WPM trend</h2><TierBadge tier={tierOf(d.best)} /></div>
            <TrendChart values={d.trend} label="WPM trend over recent runs" />
          </section>
          <section className="card anim-in" style={{ '--i': 3 }}>
            <div className="sec-head"><h2 className="h3">Accuracy trend</h2><span className="dim">percent</span></div>
            <TrendChart values={d.accTrend} domain={[d.accLo, 100]} label="Accuracy trend over recent runs" />
          </section>
          <section className="card anim-in" style={{ '--i': 4 }}>
            <div className="sec-head"><h2 className="h3">Tests this week</h2><span className="dim">{totals.words} words typed</span></div>
            <BarChart data={d.week} label="Tests per day this week" />
          </section>
          <section className="card anim-in" style={{ '--i': 5 }}>
            <h2 className="h3">Weak-key heatmap</h2>
            <div style={{ margin: 'var(--s-4) 0' }}><Keyboard next="" heat={heat} /></div>
            {weak.length > 0
              ? <div className="chips">{weak.map((w) => <span key={w.k} className="chip"><b className="mono">{w.k}</b>{Math.round(w.rate * 100)}% missed</span>)}</div>
              : <p className="muted">Not enough key data yet.</p>}
          </section>
          {d.recs.length > 0 && (
            <section className="card anim-in" style={{ '--i': 6 }}>
              <h2 className="h3">Personal bests</h2>
              {d.recs.map((r) => (
                <div key={r.k} className="rec"><span>{r.label}</span><span className="mono"><b>{Math.round(r.wpm)}</b> <span className="dim">WPM - {Math.round(r.acc)}%</span></span></div>
              ))}
            </section>
          )}
          <section className="card anim-in" style={{ '--i': 7 }}>
            <h2 className="h3">Battle record</h2>
            <div className="rec"><span>Rating</span><b className="mono">{battle.rating}</b></div>
            <div className="rec"><span>Wins / played</span><b className="mono">{battle.won} / {battle.played}</b></div>
            <div className="rec"><span>Best win streak</span><b className="mono">{battle.best}</b></div>
          </section>
        </>
      )}
    </Page>
  );
}
