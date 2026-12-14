import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer, Layers, Ghost } from 'lucide-react';
import Page from '../components/Page';
import TypingArena from '../components/TypingArena';
import Select from '../components/ui/Select';
import Segmented from '../components/ui/Segmented';
import Toggle from '../components/ui/Toggle';
import Slider from '../components/ui/Slider';
import Tooltip from '../components/ui/Tooltip';
import { TestSkeleton } from '../components/skeletons';
import { useStore, addResult } from '../lib/store';
import { useFocus } from '../lib/uiState';
import { cx } from '../lib/utils';

const DURS = [15, 30, 60, 120];
const WCS = [10, 25, 50, 100];
const DIFFS = ['easy', 'medium', 'hard', 'expert'].map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }));

export default function Test() {
  const nav = useNavigate();
  const settings = useStore((s) => s.settings);
  const records = useStore((s) => s.records);
  const focus = useFocus();
  const [mode, setMode] = useState('timed');
  const [dur, setDur] = useState(DURS.includes(settings.defaultDuration) ? settings.defaultDuration : 'custom');
  const [custom, setCustom] = useState(settings.defaultDuration || 45);
  const [wc, setWc] = useState(25);
  const [diff, setDiff] = useState(settings.defaultDifficulty);
  const [punct, setPunct] = useState(settings.punctuation);
  const [nums, setNums] = useState(settings.numbers);
  const [ghost, setGhost] = useState(false);

  const seconds = dur === 'custom' ? custom : dur;
  const amount = mode === 'timed' ? seconds : wc;
  const recKey = mode + ':' + amount + ':' + diff;
  const pb = records[recKey];
  const config = useMemo(() => ({
    mode, duration: mode === 'timed' ? seconds : 0, wordCount: mode === 'words' ? wc : 0, difficulty: diff,
    language: settings.language, punctuation: punct, numbers: nums, recKey
  }), [mode, seconds, wc, diff, settings.language, punct, nums, recKey]);

  const finish = useCallback((res) => { const out = addResult(res); nav('/results/' + out.result.id); }, [nav]);
  const durOpts = [...DURS.map((v) => ({ value: v, label: v + ' s' })), { value: 'custom', label: 'Custom' }];
  const amountSel = mode === 'timed'
    ? <Select label="Duration" icon={Timer} value={dur} onChange={setDur} options={durOpts} />
    : <Select label="Word count" icon={Layers} value={wc} onChange={setWc} options={WCS.map((v) => ({ value: v, label: v + ' words' }))} />;

  const header = (
    <div className={cx('test-head', focus && 'off')}>
      <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: 'timed', label: 'Timed' }, { value: 'words', label: 'Words' }]} />
      {amountSel}
      <Select label="Difficulty" value={diff} onChange={setDiff} options={DIFFS} />
      <label className="ctl"><span>Punctuation</span><Toggle label="Punctuation" checked={punct} onChange={setPunct} /></label>
      <label className="ctl"><span>Numbers</span><Toggle label="Numbers" checked={nums} onChange={setNums} /></label>
      <Tooltip text={pb ? 'Race your best of ' + Math.round(pb.wpm) + ' WPM' : 'Set a personal best first'}>
        <label className="ctl"><Ghost size={16} /><span>Ghost</span><Toggle label="Ghost race" checked={ghost && !!pb} disabled={!pb} onChange={setGhost} /></label>
      </Tooltip>
      {mode === 'timed' && dur === 'custom' && (
        <div className="ctl wide"><span>{custom}s</span><Slider label="Custom duration" value={custom} min={10} max={300} step={5} onChange={setCustom} /></div>
      )}
    </div>
  );

  return (
    <Page skeleton={<TestSkeleton />}>
      <TypingArena key={[recKey, punct, nums, ghost, settings.language].join('|')} config={config} ghostWpm={ghost && pb ? pb.wpm : 0} onFinish={finish} header={header} />
    </Page>
  );
}
