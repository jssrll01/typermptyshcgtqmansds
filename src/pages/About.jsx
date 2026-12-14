import { Download, Smartphone, Wifi, WifiOff, RefreshCw, ShieldCheck, Check } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/ui/Button';
import { AboutSkeleton } from '../components/skeletons';
import useOnline from '../hooks/useOnline';
import { usePwa, promptInstall, applyUpdate } from '../lib/pwa';
import { TIPS } from '../data/tips';

const FEATURES = ['Timed and word-count tests', 'Practice mode with weak-key focus', 'Daily challenge with streaks', 'Battles against simulated rivals', 'Personal bests, stats and history', 'Achievements, XP and ranks', 'Works fully offline'];

export default function About() {
  const online = useOnline();
  const pwa = usePwa();
  let kb = 0;
  try { const raw = localStorage.getItem('typer:data'); kb = raw ? Math.max(1, Math.round(raw.length / 1024)) : 0; } catch (e) { kb = 0; }

  return (
    <Page skeleton={<AboutSkeleton />}>
      <section className="about-hero anim-in">
        <img src="/favicon.svg" width="88" height="88" alt="" className="ob-logo" />
        <h1 className="h1">Typer</h1>
        <p className="muted">Typing speed battles, daily challenges and progress tracking.</p>
        <span className="chip mono">Version 1.0.0</span>
      </section>

      <section className="card stack anim-in" style={{ '--i': 1 }}>
        <h2 className="h3">Install</h2>
        {pwa.standalone ? <p className="row"><Check size={18} className="pos" /><span>Typer is installed on this device.</span></p>
          : pwa.canInstall ? <><p className="muted">Add Typer to your home screen for instant, offline access.</p><Button icon={Download} onClick={promptInstall}>Install app</Button></>
          : <p className="muted"><Smartphone size={16} style={{ display: 'inline', verticalAlign: '-3px' }} /> On Android Chrome open the menu and choose Install app. On iPhone use Share, then Add to Home Screen.</p>}
        {pwa.updateReady && <Button variant="subtle" icon={RefreshCw} onClick={applyUpdate}>Update to the latest version</Button>}
        <div className="chips">
          <span className="chip">{online ? <Wifi size={14} /> : <WifiOff size={14} />}{online ? 'Online' : 'Offline'}</span>
          <span className="chip">{'serviceWorker' in navigator ? 'Offline ready' : 'No offline support'}</span>
          <span className="chip">Local data {kb} KB</span>
        </div>
      </section>

      <section className="card anim-in" style={{ '--i': 2 }}>
        <h2 className="h3">What is inside</h2>
        <ul className="stack" style={{ marginTop: 'var(--s-3)', gap: 'var(--s-2)' }}>
          {FEATURES.map((f) => <li key={f} className="row muted"><Check size={16} className="pos" aria-hidden="true" /><span>{f}</span></li>)}
        </ul>
      </section>

      <section className="card anim-in" style={{ '--i': 3 }}>
        <h2 className="h3">Typing lessons</h2>
        <ol className="stack" style={{ marginTop: 'var(--s-3)' }}>
          {TIPS.map((t, i) => <li key={t} className="lesson"><i>{i + 1}</i><span className="muted">{t}</span></li>)}
        </ol>
      </section>

      <section className="tip anim-in" style={{ '--i': 4 }}><ShieldCheck size={18} /><p className="muted">No account, no tracking. Your results and settings never leave this device.</p></section>
    </Page>
  );
}
