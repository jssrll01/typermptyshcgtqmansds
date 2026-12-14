import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swords, Shuffle, RotateCcw } from 'lucide-react';
import Page from '../components/Page';
import TypingArena from '../components/TypingArena';
import Button from '../components/ui/Button';
import Segmented from '../components/ui/Segmented';
import Select from '../components/ui/Select';
import { Avatar } from '../components/Icon';
import { BattleSkeleton } from '../components/skeletons';
import { BOTS, buildTrack, trackAt } from '../lib/bots';
import { generateWords } from '../lib/engine';
import { useStore, addResult, addMatch } from '../lib/store';
import { ordinal } from '../lib/labels';
import { clamp, cx } from '../lib/utils';

const STEP = 0.1;
const WCS = [25, 40, 60];
const DIFFS = ['easy', 'medium', 'hard', 'expert'].map((d) => ({ value: d, label: d[0].toUpperCase() + d.slice(1) }));
const botRating = (b) => 600 + b.wpm * 7;
const finishTime = (track, total) => { for (let i = 0; i < track.length; i++) if (track[i] >= total) return i * STEP; return Infinity; };
const cmp = (a, b) => (a.time !== b.time ? (a.time < b.time ? -1 : 1) : a.you ? -1 : b.you ? 1 : 0);

function pickQuick(rating) {
  const near = BOTS.slice().sort((a, b) => Math.abs(botRating(a) - rating) - Math.abs(botRating(b) - rating)).slice(0, 4);
  return near.sort(() => Math.random() - 0.5).slice(0, 3);
}

function Lane({ icon, name, pct, you }) {
  return (
    <div className={cx('lane', you && 'you')}>
      <Avatar name={icon} size={30} />
      <div className="lane-main">
        <div className="lane-top"><b>{name}</b><span className="mono dim">{Math.round(pct * 100)}%</span></div>
        <div className="bar"><i style={{ transform: 'scaleX(' + pct + ')' }} /></div>
      </div>
    </div>
  );
}

export default function Battle() {
  const settings = useStore((s) => s.settings);
  const battle = useStore((s) => s.battle);
  const profile = useStore((s) => s.profile);
  const [mode, setMode] = useState('duel');
  const [botId, setBotId] = useState('volt');
  const [diff, setDiff] = useState(settings.defaultDifficulty);
  const [wc, setWc] = useState(25);
  const [phase, setPhase] = useState('pick');
  const [match, setMatch] = useState(null);
  const [prog, setProg] = useState({ elapsed: 0, correct: 0 });
  const [done, setDone] = useState(null);

  const start = (bots) => {
    const seed = 'battle-' + Date.now();
    const words = generateWords({ difficulty: diff, language: settings.language, count: wc, seed, punctuation: settings.punctuation, numbers: settings.numbers });
    setMatch({ seed, words, bots, total: words.join(' ').length, tracks: bots.map((b) => buildTrack(b, seed, 600)), rating: battle.rating, diff, kind: mode });
    setProg({ elapsed: 0, correct: 0 });
    setDone(null);
    setPhase('play');
  };
  const begin = () => start(mode === 'quick' ? pickQuick(battle.rating) : [BOTS.find((b) => b.id === botId) || BOTS[0]]);

  const config = useMemo(() => (match ? {
    mode: 'battle', words: match.words, wordCount: match.words.length, duration: 0, difficulty: match.diff,
    language: settings.language, punctuation: settings.punctuation, numbers: settings.numbers
  } : null), [match, settings.language, settings.punctuation, settings.numbers]);
  const onProgress = useCallback((l) => setProg({ elapsed: l.elapsed, correct: l.correct }), []);

  const finish = (res) => {
    const m = match;
    const parts = [{ id: 'you', name: profile.name, icon: profile.avatar, time: res.time, wpm: Math.round(res.wpm), you: true }];
    m.bots.forEach((b, i) => parts.push({ id: b.id, name: b.name, icon: b.icon, time: finishTime(m.tracks[i], m.total), wpm: b.wpm, you: false }));
    parts.sort(cmp);
    const place = parts.findIndex((p) => p.you) + 1;
    let d = 0;
    m.bots.forEach((b, i) => {
      const K = Math.round(clamp(16 * (1 + (botRating(b) - m.rating) / 400), 4, 32));
      d += res.time <= finishTime(m.tracks[i], m.total) ? K : -K;
    });
    const delta = Math.round(d / m.bots.length);
    const xp = place === 1 ? 50 + m.bots.length * 10 : Math.max(10, 36 - place * 8);
    const out = addResult(res);
    addMatch({
      place, kind: m.kind, difficulty: m.diff, wpm: Math.round(res.wpm), acc: Math.round(res.acc), time: res.time,
      ratingDelta: delta, xp, resultId: out.result.id,
      participants: parts.map((p) => ({ id: p.id, name: p.name, icon: p.icon, wpm: p.wpm, you: p.you, time: Number.isFinite(p.time) ? Math.round(p.time * 10) / 10 : null }))
    });
    setDone({ place, delta, xp, parts, rid: out.result.id, rating: Math.max(100, m.rating + delta) });
    setPhase('done');
  };

  let body = null;
  if (phase === 'play' && match) {
    const lanes = (
      <div className="lanes">
        <Lane you icon={profile.avatar} name="You" pct={clamp(prog.correct / match.total, 0, 1)} />
        {match.bots.map((b, i) => <Lane key={b.id} icon={b.icon} name={b.name} pct={clamp(trackAt(match.tracks[i], prog.elapsed) / match.total, 0, 1)} />)}
      </div>
    );
    body = (
      <>
        <TypingArena key={match.seed} config={config} header={lanes} countdown onFinish={finish} onProgress={onProgress} />
        <Button variant="ghost" size="sm" onClick={() => setPhase('pick')}>Leave match</Button>
      </>
    );
  } else if (phase === 'done' && done) {
    body = (
      <>
        <section className="place anim-in">
          <p className="eyebrow">Match result</p>
          <b className={'place-n mono p' + done.place}>{ordinal(done.place)}</b>
          <p className="muted">{done.place === 1 ? 'Victory. You led the pack.' : 'Close race. Run it back.'}</p>
          <span className={'chip ' + (done.delta >= 0 ? 'pos' : 'neg')}>{done.delta >= 0 ? '+' : ''}{done.delta} rating - now {done.rating} - +{done.xp} XP</span>
        </section>
        <section className="card anim-in" style={{ '--i': 1 }}>
          <h2 className="h3">Scoreboard</h2>
          {done.parts.map((p, i) => (
            <div key={p.id} className={cx('score-row', p.you && 'you')}>
              <span className="score-rank mono">{i + 1}</span>
              <Avatar name={p.icon} size={32} />
              <b className="grow">{p.you ? 'You' : p.name}</b>
              <span className="mono muted">{p.wpm} WPM</span>
              <span className="mono">{Number.isFinite(p.time) ? p.time.toFixed(1) + 's' : 'DNF'}</span>
            </div>
          ))}
        </section>
        <div className="res-actions">
          <Button icon={RotateCcw} onClick={() => start(match.bots)}>Rematch</Button>
          <Link to={'/results/' + done.rid} className="btn btn-subtle">Breakdown</Link>
          <Button variant="ghost" onClick={() => setPhase('pick')}>New match</Button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        <header className="anim-in"><p className="eyebrow">Battle</p><h1 className="h1">Pick your rival</h1><p className="muted">Race simulated opponents on the same text. First to finish wins.</p></header>
        <section className="stat-grid">
          <div className="stat"><span className="eyebrow">Rating</span><b className="mono big">{battle.rating}</b></div>
          <div className="stat"><span className="eyebrow">Wins</span><b className="mono big">{battle.won}/{battle.played}</b></div>
          <div className="stat"><span className="eyebrow">Streak</span><b className="mono big">{battle.streak}</b></div>
        </section>
        <Segmented label="Match type" value={mode} onChange={setMode} options={[{ value: 'duel', label: 'Duel' }, { value: 'quick', label: 'Quick match' }]} />
        {mode === 'duel' ? (
          <section className="pick-grid">
            {BOTS.map((b) => (
              <button key={b.id} type="button" aria-pressed={botId === b.id} className={cx('bot', botId === b.id && 'on')} onClick={() => setBotId(b.id)}>
                <Avatar name={b.icon} size={44} />
                <span className="bot-info"><b>{b.name}</b><span>{b.blurb}</span></span>
                <span className="bot-wpm"><b className="mono">{b.wpm}</b>WPM</span>
              </button>
            ))}
          </section>
        ) : (
          <section className="card"><div className="row"><Shuffle size={20} /><h2 className="h3">Quick match</h2></div>
            <p className="muted" style={{ marginTop: 'var(--s-2)' }}>Three rivals close to your rating are picked at random. Beat more of them to climb faster.</p></section>
        )}
        <div className="row wrap">
          <Select label="Difficulty" value={diff} onChange={setDiff} options={DIFFS} />
          <Select label="Length" value={wc} onChange={setWc} options={WCS.map((v) => ({ value: v, label: v + ' words' }))} />
        </div>
        <Button size="lg" block icon={Swords} onClick={begin}>Start battle</Button>
      </>
    );
  }
  return <Page skeleton={<BattleSkeleton />}>{body}</Page>;
}
