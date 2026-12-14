import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Pause, Play } from 'lucide-react';
import TypingArea from './TypingArea';
import Keyboard from './Keyboard';
import Countdown from './Countdown';
import Button from './ui/Button';
import useTyping from '../hooks/useTyping';
import { useStore } from '../lib/store';
import { generateWords, posFromChars } from '../lib/engine';
import { setFocus } from '../lib/uiState';
import { accColor } from '../lib/utils';
import { sfx } from '../lib/audio';

function makeWords(c) {
  if (c.words) return c.words;
  return generateWords({
    difficulty: c.difficulty, language: c.language, punctuation: c.punctuation, numbers: c.numbers,
    count: c.duration ? 120 : c.wordCount || 25, seed: c.seed, weakKeys: c.weakKeys
  });
}

export default function TypingArena({ config, onFinish, header, ghostWpm = 0, countdown = false, allowPause = false, onProgress }) {
  const settings = useStore((s) => s.settings);
  const limit = config.duration || 0;
  const [words, setWords] = useState(() => makeWords(config));
  const [focused, setFocused] = useState(false);
  const [cd, setCd] = useState(countdown);
  const restartRef = useRef(null);
  const finishRef = useRef(onFinish); finishRef.current = onFinish;

  const handleFinish = useCallback((res) => {
    sfx.finish();
    finishRef.current({
      ...res, mode: config.mode, duration: config.duration || 0, wordCount: config.wordCount || 0, difficulty: config.difficulty,
      language: config.language, punctuation: !!config.punctuation, numbers: !!config.numbers, recKey: config.recKey,
      ghost: ghostWpm > 0, date: config.date
    });
  }, [config, ghostWpm]);

  const T = useTyping({ words, limit, onFinish: handleFinish, onRestart: () => { if (restartRef.current) restartRef.current(); } });
  const { ui, live, inputRef, restart, setCountdown, begin } = T;
  const running = ui.status === 'running';

  const doRestart = useCallback(() => {
    setWords(makeWords(config));
    restart();
    setCd(countdown);
    if (!countdown && inputRef.current) inputRef.current.focus({ preventScroll: true });
  }, [config, countdown, restart, inputRef]);
  restartRef.current = doRestart;

  useEffect(() => { if (cd) setCountdown(); else if (inputRef.current) inputRef.current.focus({ preventScroll: true }); }, [cd, setCountdown, inputRef]);
  useEffect(() => { setFocus(running); return () => setFocus(false); }, [running]);
  useEffect(() => {
    if (limit && ui.idx > words.length - 30) {
      setWords((w) => w.concat(generateWords({ difficulty: config.difficulty, language: config.language, punctuation: config.punctuation, numbers: config.numbers, count: 60, weakKeys: config.weakKeys })));
    }
  }, [ui.idx, words.length, limit, config]);
  useEffect(() => { if (onProgress && running) onProgress(live); }, [live, running, onProgress]);

  const ghost = useMemo(() => (ghostWpm && running ? posFromChars(words, Math.floor((live.elapsed * ghostWpm * 5) / 60)) : null), [ghostWpm, running, live.elapsed, words]);
  const nextCh = (words[ui.idx] || '')[ui.current.length] ?? ' ';
  const progress = limit ? Math.min(1, live.elapsed / limit) : words.length ? ui.idx / words.length : 0;
  const inputProps = { ...T.inputProps, onFocus: () => setFocused(true), onBlur: () => setFocused(false) };

  return (
    <div className={'arena' + (running ? ' running' : '')}>
      {header}
      <div className="live">
        <div className="live-item"><span className="eyebrow">WPM</span><b className="mono">{settings.showLiveWpm ? Math.round(live.wpm) : '--'}</b></div>
        <div className="live-item"><span className="eyebrow">Accuracy</span><b className="mono" style={{ color: accColor(live.acc) }}>{Math.round(live.acc)}%</b></div>
        <div className="live-item"><span className="eyebrow">{limit ? 'Time' : 'Words'}</span><b className="mono">{limit ? Math.max(0, Math.ceil(limit - live.elapsed)) : ui.idx + '/' + words.length}</b></div>
      </div>
      <div className="prog"><i style={{ transform: 'scaleX(' + progress + ')', background: accColor(live.acc) }} /></div>
      <div className="ta-wrap">
        <TypingArea words={words} inputs={ui.inputs} idx={ui.idx} current={ui.current} ghost={ghost} inputProps={inputProps} focused={focused} status={ui.status} caretStyle={settings.caretStyle} />
        {cd && <Countdown onDone={() => { setCd(false); begin(); }} />}
        {ui.status === 'paused' && <div className="ta-over"><Button icon={Play} onClick={T.resume}>Resume</Button></div>}
      </div>
      {settings.showKeyboard && <Keyboard next={nextCh} />}
      <div className="arena-actions">
        <Button variant="subtle" size="sm" icon={RotateCcw} onClick={doRestart}>Restart</Button>
        {allowPause && running && <Button variant="subtle" size="sm" icon={Pause} onClick={T.pause}>Pause</Button>}
        <span className="dim hint-key">Tab to restart</span>
      </div>
    </div>
  );
}
