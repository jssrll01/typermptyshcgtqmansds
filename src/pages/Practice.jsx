import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Target } from 'lucide-react';
import Page from '../components/Page';
import TypingArena from '../components/TypingArena';
import Keyboard from '../components/Keyboard';
import Select from '../components/ui/Select';
import Toggle from '../components/ui/Toggle';
import { PracticeSkeleton } from '../components/skeletons';
import { useStore, addResult } from '../lib/store';
import { useFocus } from '../lib/uiState';
import { weakLetters, heatMap } from '../lib/keys';
import { cx } from '../lib/utils';

const DIFFS = ['easy', 'medium', 'hard', 'expert'].map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }));
const WCS = [15, 25, 50, 100];

export default function Practice() {
  const nav = useNavigate();
  const settings = useStore((s) => s.settings);
  const keyStats = useStore((s) => s.keyStats);
  const focus = useFocus();
  const weak = useMemo(() => weakLetters(keyStats, 5), [keyStats]);
  const heat = useMemo(() => heatMap(keyStats), [keyStats]);
  const [diff, setDiff] = useState(settings.defaultDifficulty);
  const [wc, setWc] = useState(25);
  const [weakOn, setWeakOn] = useState(true);
  const useWeak = weakOn && weak.length > 0;
  const wk = weak.map((w) => w.k).join('');

  const config = useMemo(() => ({
    mode: 'practice', wordCount: wc, duration: 0, difficulty: diff, language: settings.language,
    punctuation: settings.punctuation, numbers: settings.numbers, weakKeys: useWeak ? wk.split('') : undefined
  }), [wc, diff, settings.language, settings.punctuation, settings.numbers, useWeak, wk]);

  const finish = useCallback((res) => { const out = addResult(res); nav('/results/' + out.result.id); }, [nav]);

  const header = (
    <div className={cx('stack', 'fade-off', focus && 'off')}>
      <div className="test-head">
        <Select label="Difficulty" value={diff} onChange={setDiff} options={DIFFS} />
        <Select label="Word count" icon={Layers} value={wc} onChange={setWc} options={WCS.map((v) => ({ value: v, label: v + ' words' }))} />
        <label className="ctl"><Target size={16} /><span>Weak keys</span><Toggle label="Focus on weak keys" checked={useWeak} disabled={!weak.length} onChange={setWeakOn} /></label>
      </div>
      <section className="card">
        <h2 className="h3">Key heat</h2>
        {weak.length > 0
          ? <div className="chips">{weak.map((w) => <span key={w.k} className="chip"><b className="mono">{w.k}</b>{Math.round(w.rate * 100)}% missed</span>)}</div>
          : <p className="muted" style={{ marginTop: 'var(--s-2)' }}>Finish a few tests and your trouble keys will show up here. No timer, no pressure.</p>}
        <div style={{ marginTop: 'var(--s-4)' }}><Keyboard next="" heat={heat} /></div>
      </section>
    </div>
  );

  return (
    <Page skeleton={<PracticeSkeleton />}>
      <TypingArena key={[diff, wc, useWeak, wk, settings.language].join('|')} config={config} header={header} allowPause onFinish={finish} />
    </Page>
  );
}
