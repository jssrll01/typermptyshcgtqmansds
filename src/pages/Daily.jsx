import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Play, Check, ArrowLeft } from 'lucide-react';
import Page from '../components/Page';
import TypingArena from '../components/TypingArena';
import Button from '../components/ui/Button';
import { DailySkeleton } from '../components/skeletons';
import { generateWords } from '../lib/engine';
import { useStore, addResult, streakNow } from '../lib/store';
import { cap, dayLetter } from '../lib/labels';
import { addDays, cx, dateKey } from '../lib/utils';

const DOW_DIFF = ['medium', 'easy', 'medium', 'hard', 'medium', 'hard', 'expert'];

export default function Daily() {
  const nav = useNavigate();
  const daily = useStore((s) => s.daily);
  const [play, setPlay] = useState(false);
  const today = dateKey();
  const dow = new Date().getDay();
  const diff = DOW_DIFF[dow];
  const punct = dow === 4 || dow === 5, nums = dow === 6;
  const words = useMemo(() => generateWords({ difficulty: diff, language: 'english', count: 40, seed: 'daily-' + today, punctuation: punct, numbers: nums }), [diff, today, punct, nums]);
  const config = useMemo(() => ({
    mode: 'daily', words, wordCount: 40, duration: 0, difficulty: diff, language: 'english',
    punctuation: punct, numbers: nums, recKey: 'daily', date: today
  }), [words, diff, punct, nums, today]);
  const finish = useCallback((res) => { const out = addResult(res); nav('/results/' + out.result.id); }, [nav]);

  const done = daily.done[today];
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));

  let body;
  if (play) {
    const header = (
      <div className="row">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => setPlay(false)}>Back</Button>
        <span className="chip">Daily - {cap(diff)}</span>
      </div>
    );
    body = <TypingArena key={today} config={config} header={header} countdown onFinish={finish} />;
  } else {
    body = (
      <>
        <header className="anim-in"><p className="eyebrow">Daily challenge</p><h1 className="h1">Today's text</h1>
          <p className="muted">{cap(diff)} difficulty - 40 words - the same text for everyone today.</p></header>
        <section className="stat-grid anim-in" style={{ '--i': 1 }}>
          <div className="stat"><span className="eyebrow">Streak</span><b className="mono big"><Flame size={16} style={{ display: 'inline', verticalAlign: '-2px' }} /> {streakNow(daily)}</b></div>
          <div className="stat"><span className="eyebrow">Best streak</span><b className="mono big">{daily.best}</b></div>
          <div className="stat"><span className="eyebrow">Completed</span><b className="mono big">{Object.keys(daily.done).length}</b></div>
        </section>
        <section className="card anim-in" style={{ '--i': 2 }}>
          <h2 className="h3">Last 14 days</h2>
          <div className="cal" style={{ marginTop: 'var(--s-4)' }}>
            {days.map((k) => (
              <div key={k} className="cal-d">
                <span>{dayLetter(k)}</span>
                <span className={cx('cal-b', daily.done[k] && 'done', k === today && 'today')}>{daily.done[k] && <Check size={14} />}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card anim-in" style={{ '--i': 3 }}>
          <p className="eyebrow">Status</p>
          <p className="h2" style={{ margin: 'var(--s-2) 0 var(--s-4)' }}>{done ? 'Completed: ' + Math.round(done.wpm) + ' WPM, ' + Math.round(done.acc) + '%' : 'Not completed yet'}</p>
          <Button size="lg" block icon={Play} onClick={() => setPlay(true)}>{done ? 'Try for a better score' : 'Start challenge'}</Button>
        </section>
      </>
    );
  }
  return <Page skeleton={<DailySkeleton />}>{body}</Page>;
}
