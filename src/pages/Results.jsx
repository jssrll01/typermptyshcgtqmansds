import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { RotateCcw, Share2, Home as HomeIcon, Trophy, Keyboard } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/ui/Button';
import Ring from '../components/ui/Ring';
import CountUp from '../components/ui/CountUp';
import LineChart from '../components/charts/LineChart';
import Icon from '../components/Icon';
import { Bar, EmptyState, TierBadge } from '../components/ui/Misc';
import { ResultsSkeleton } from '../components/skeletons';
import { ACHIEVEMENTS } from '../data/achievements';
import { useStore } from '../lib/store';
import { toast } from '../lib/toast';
import { sfx } from '../lib/audio';
import { accColor, copyText, dateKey, fmtDateTime, fmtDuration, levelInfo, tierOf } from '../lib/utils';

const LABEL = { timed: 'Timed test', words: 'Word count', practice: 'Practice', daily: 'Daily challenge', battle: 'Battle' };
const RETRY = { practice: '/practice', daily: '/daily', battle: '/battle' };

function Burst() {
  return (
    <div className="burst" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ '--a': i * 20 + 'deg', '--r': 90 + (i % 3) * 30 + 'px', '--c': i % 2 ? 'var(--accent)' : 'var(--gold)' }} />
      ))}
    </div>
  );
}

export default function Results() {
  const { id } = useParams();
  const nav = useNavigate();
  const results = useStore((s) => s.results);
  const xp = useStore((s) => s.profile.xp);
  const r = useMemo(() => (id ? results.find((x) => x.id === id) : results[0]), [id, results]);
  const [fresh] = useState(() => (r ? Date.now() - r.at < 8000 : false));
  const data = useMemo(() => (r ? (r.series || []).map((v, i) => ({ t: i + 1, wpm: v, raw: (r.inst || [])[i] })) : []), [r]);
  const day = useMemo(() => { const k = dateKey(); return results.filter((x) => dateKey(new Date(x.at)) === k); }, [results]);
  useEffect(() => { if (fresh && r && r.unlocked && r.unlocked.length) sfx.unlock(); }, [fresh, r]);

  if (!r) {
    return (
      <Page skeleton={<ResultsSkeleton />}>
        <EmptyState icon={Keyboard} title="No results yet" text="Finish a test and your breakdown will appear here."
          action={<Link to="/test" className="btn btn-primary">Take a test</Link>} />
      </Page>
    );
  }

  const L = levelInfo(xp);
  const tier = tierOf(r.wpm);
  const unlocked = (r.unlocked || []).map((a) => ACHIEVEMENTS.find((x) => x.id === a)).filter(Boolean);
  const share = async () => {
    const text = 'I just typed ' + Math.round(r.wpm) + ' WPM with ' + Math.round(r.acc) + '% accuracy on Typer.';
    try {
      if (navigator.share) { await navigator.share({ title: 'Typer', text, url: window.location.origin }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const ok = await copyText(text + ' ' + window.location.origin);
    toast({ type: ok ? 'success' : 'error', title: ok ? 'Copied to clipboard' : 'Could not copy' });
  };
  const dayAvg = day.length ? Math.round(day.reduce((a, b) => a + b.wpm, 0) / day.length) : 0;
  const dayBest = day.length ? Math.round(Math.max(...day.map((x) => x.wpm))) : 0;

  return (
    <Page skeleton={<ResultsSkeleton />}>
      <section className="res-hero">
        {fresh && (r.pb || unlocked.length > 0) && <Burst />}
        <p className="eyebrow">{LABEL[r.mode] || 'Test'} - {fmtDateTime(r.at)}</p>
        <div className="res-wpm"><CountUp value={r.wpm} decimals={0} /><span className="muted">WPM</span></div>
        <div className="res-tags"><TierBadge tier={tier} />{r.ghost && <span className="chip">Ghost race</span>}</div>
        {r.pb && <div className="pb-banner"><Trophy size={16} />New personal best</div>}
      </section>

      <section className="stat-grid">
        <div className="stat anim-in"><span className="eyebrow">Accuracy</span>
          <Ring value={r.acc / 100} size={64} stroke={6} color={accColor(r.acc)}><b className="mono">{Math.round(r.acc)}%</b></Ring></div>
        <div className="stat anim-in" style={{ '--i': 1 }}><span className="eyebrow">CPM</span><b className="mono big">{r.cpm}</b></div>
        <div className="stat anim-in" style={{ '--i': 2 }}><span className="eyebrow">Errors</span><b className="mono big">{r.errors}</b></div>
        <div className="stat anim-in" style={{ '--i': 3 }}><span className="eyebrow">Time</span><b className="mono big">{fmtDuration(r.time)}</b></div>
        <div className="stat anim-in" style={{ '--i': 4 }}><span className="eyebrow">Raw WPM</span><b className="mono big">{Math.round(r.rawWpm)}</b></div>
        <div className="stat anim-in" style={{ '--i': 5 }}><span className="eyebrow">Consistency</span><b className="mono big">{r.consistency}%</b></div>
      </section>

      <section className="card"><h2 className="h3">Speed over time</h2><LineChart data={data} /></section>

      {r.weak && r.weak.length > 0 && (
        <section className="card"><h2 className="h3">Keys to practice</h2>
          <div className="chips">{r.weak.map(([k, n]) => <span key={k} className="chip"><b className="mono">{k}</b> {n} missed</span>)}</div></section>
      )}

      <section className="card">
        <div className="xp-row"><span className="h3">+{r.xp} XP</span><span className="mono muted">Lv {L.level}</span></div>
        <Bar value={L.pct} />
        {unlocked.length > 0 && (
          <div className="chips" style={{ marginTop: 'var(--s-4)' }}>
            {unlocked.map((a) => <span key={a.id} className="chip"><Icon name={a.icon} size={14} />{a.name}</span>)}
          </div>
        )}
      </section>

      {day.length > 1 && (
        <section className="card"><h2 className="h3">Session summary</h2>
          <p className="muted">{day.length} runs today - average {dayAvg} WPM - best {dayBest} WPM</p></section>
      )}

      <div className="res-actions">
        <Button icon={RotateCcw} onClick={() => nav(RETRY[r.mode] || '/test')}>Try again</Button>
        <Button variant="subtle" icon={Share2} onClick={share}>Share</Button>
        <Link to="/" className="btn btn-ghost"><HomeIcon size={18} />Home</Link>
      </div>
    </Page>
  );
}
