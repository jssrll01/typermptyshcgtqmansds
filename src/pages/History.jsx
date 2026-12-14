import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Trophy, History as HistoryIcon } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Segmented from '../components/ui/Segmented';
import { ConfirmDialog } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/Misc';
import { HistorySkeleton } from '../components/skeletons';
import { useStore, deleteResult, clearResults } from '../lib/store';
import { toast } from '../lib/toast';
import { cap, describeRun, ordinal } from '../lib/labels';
import { cx, fmtDate } from '../lib/utils';

const MODES = [{ value: 'all', label: 'All modes' }, { value: 'timed', label: 'Timed' }, { value: 'words', label: 'Words' }, { value: 'practice', label: 'Practice' }, { value: 'daily', label: 'Daily' }, { value: 'battle', label: 'Battle' }];
const SORTS = [{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }, { value: 'wpm', label: 'Top WPM' }, { value: 'acc', label: 'Top accuracy' }];
const SORT_FN = { new: (a, b) => b.at - a.at, old: (a, b) => a.at - b.at, wpm: (a, b) => b.wpm - a.wpm, acc: (a, b) => b.acc - a.acc };

export default function History() {
  const results = useStore((s) => s.results);
  const matches = useStore((s) => s.matches);
  const [tab, setTab] = useState('runs');
  const [q, setQ] = useState('');
  const [mode, setMode] = useState('all');
  const [sort, setSort] = useState('new');
  const [shown, setShown] = useState(50);
  const [delId, setDelId] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return results
      .filter((r) => (mode === 'all' || r.mode === mode) && (!t || (describeRun(r) + ' ' + (r.difficulty || '') + ' ' + (r.language || '') + ' ' + Math.round(r.wpm) + ' wpm').toLowerCase().includes(t)))
      .slice().sort(SORT_FN[sort]);
  }, [results, q, mode, sort]);

  return (
    <Page skeleton={<HistorySkeleton />}>
      <header className="sec-head anim-in">
        <div><p className="eyebrow">History</p><h1 className="h1">Past runs</h1></div>
        {(results.length > 0 || matches.length > 0) && <Button variant="danger" size="sm" icon={Trash2} onClick={() => setClearOpen(true)}>Clear</Button>}
      </header>
      <Segmented label="History type" value={tab} onChange={setTab} options={[{ value: 'runs', label: 'Runs (' + results.length + ')' }, { value: 'matches', label: 'Matches (' + matches.length + ')' }]} />

      {tab === 'runs' ? (
        <>
          <div className="search"><Search size={18} aria-hidden="true" /><input className="input" placeholder="Search runs" aria-label="Search runs" value={q} onChange={(e) => { setQ(e.target.value); setShown(50); }} /></div>
          <div className="row wrap">
            <Select label="Mode filter" value={mode} onChange={(v) => { setMode(v); setShown(50); }} options={MODES} />
            <Select label="Sort" value={sort} onChange={setSort} options={SORTS} />
          </div>
          {list.length === 0 ? (
            <EmptyState icon={HistoryIcon} title={results.length ? 'No matches' : 'No runs yet'} text={results.length ? 'Try a different search or filter.' : 'Your finished tests will be listed here.'}
              action={!results.length && <Link to="/test" className="btn btn-primary">Take a test</Link>} />
          ) : (
            <>
              <ul className="stack">
                {list.slice(0, shown).map((r) => (
                  <li key={r.id} className="h-item">
                    <Link to={'/results/' + r.id} className="h-link">
                      <span className="mono big">{Math.round(r.wpm)}</span>
                      <span className="h-main"><b>{describeRun(r)}</b><span className="dim">{cap(r.difficulty)} - {Math.round(r.acc)}% - {fmtDate(r.at)}</span></span>
                      {r.pb && <Trophy size={16} className="gold" aria-label="Personal best" />}
                    </Link>
                    <button type="button" className="icon-btn" aria-label="Delete run" onClick={() => setDelId(r.id)}><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
              {list.length > shown && <Button variant="subtle" block onClick={() => setShown(shown + 50)}>Show more</Button>}
            </>
          )}
        </>
      ) : matches.length === 0 ? (
        <EmptyState icon={HistoryIcon} title="No matches yet" text="Play a battle and the scoreboard history lands here."
          action={<Link to="/battle" className="btn btn-primary">Start a battle</Link>} />
      ) : (
        <ul className="stack">
          {matches.map((m) => (
            <li key={m.id} className="h-item">
              <Link to={m.resultId ? '/results/' + m.resultId : '/battle'} className="h-link">
                <span className={cx('place-chip', 'p' + m.place)}>{ordinal(m.place)}</span>
                <span className="h-main"><b>vs {(m.participants || []).filter((p) => !p.you).map((p) => p.name).join(', ') || 'bots'}</b><span className="dim">{m.wpm} WPM - {fmtDate(m.at)}</span></span>
                <span className={cx('mono', m.ratingDelta >= 0 ? 'pos' : 'neg')}>{m.ratingDelta >= 0 ? '+' : ''}{m.ratingDelta}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog open={!!delId} title="Delete this run?" message="It disappears from your history. Totals and personal records stay." confirmLabel="Delete" danger
        onConfirm={() => { deleteResult(delId); setDelId(null); toast({ type: 'success', title: 'Run deleted' }); }} onCancel={() => setDelId(null)} />
      <ConfirmDialog open={clearOpen} title="Clear all history?" message="All runs and matches are removed. Records, XP and achievements are kept." confirmLabel="Clear history" danger
        onConfirm={() => { clearResults(); setClearOpen(false); toast({ type: 'success', title: 'History cleared' }); }} onCancel={() => setClearOpen(false)} />
    </Page>
  );
}
