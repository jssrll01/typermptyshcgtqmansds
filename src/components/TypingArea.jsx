import { memo, useCallback, useEffect, useLayoutEffect, useRef } from 'react';

const Word = memo(function Word({ i, word, input, state }) {
  const inp = input || '';
  const n = Math.max(word.length, inp.length);
  const letters = [];
  for (let k = 0; k < n; k++) {
    const ch = k < word.length ? word[k] : inp[k];
    let cls = 'l';
    if (k >= word.length) cls += ' ex';
    else if (k < inp.length) cls += inp[k] === word[k] ? ' ok' : ' bad';
    else if (state === 2) cls += ' miss';
    letters.push(<span key={k} className={cls}>{ch}</span>);
  }
  return <span className={'w' + (state === 1 ? ' act' : '') + (state === 2 && inp !== word ? ' wrong' : '')} data-w={i}>{letters}</span>;
});

export default function TypingArea({ words, inputs, idx, current, ghost, inputProps, focused, status, caretStyle }) {
  const inner = useRef(null), caret = useRef(null), gh = useRef(null);

  const place = useCallback(() => {
    const root = inner.current, c = caret.current;
    if (!root || !c) return;
    const w = root.querySelector('[data-w="' + idx + '"]');
    if (!w || !w.children.length) return;
    const ls = w.children, p = current.length;
    let x, y, h;
    if (p < ls.length) { const l = ls[p]; x = l.offsetLeft; y = l.offsetTop; h = l.offsetHeight; }
    else { const l = ls[ls.length - 1]; x = l.offsetLeft + l.offsetWidth; y = l.offsetTop; h = l.offsetHeight; }
    c.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    c.style.height = h + 'px';
    root.style.transform = 'translateY(' + -Math.max(0, y - h) + 'px)';
  }, [idx, current]);

  useLayoutEffect(place, [place, words.length]);
  useEffect(() => {
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [place]);

  const gw = ghost ? ghost.w : -1, go = ghost ? ghost.off : 0;
  useLayoutEffect(() => {
    const g = gh.current, root = inner.current;
    if (!g || !root) return;
    const w = gw >= 0 ? root.querySelector('[data-w="' + gw + '"]') : null;
    if (!w || !w.children.length) { g.style.opacity = 0; return; }
    const ls = w.children, l = ls[Math.min(go, ls.length - 1)];
    g.style.opacity = 0.6;
    g.style.transform = 'translate(' + (l.offsetLeft + (go >= ls.length ? l.offsetWidth : 0)) + 'px,' + l.offsetTop + 'px)';
    g.style.height = l.offsetHeight + 'px';
  }, [gw, go, words.length]);

  return (
    <div className={'ta' + (focused ? ' foc' : '') + (status === 'running' ? ' run' : '')} data-caret={caretStyle} onClick={() => { if (inputProps.ref.current) inputProps.ref.current.focus({ preventScroll: true }); }}>
      <div className="ta-view">
        <div className="ta-inner" ref={inner}>
          {words.map((w, i) => <Word key={i} i={i} word={w} input={i === idx ? current : inputs[i]} state={i < idx ? 2 : i === idx ? 1 : 0} />)}
          <span ref={gh} className="caret ghost" aria-hidden="true" />
          <span ref={caret} className="caret" aria-hidden="true" />
        </div>
      </div>
      <textarea {...inputProps} />
      {!focused && status !== 'finished' && status !== 'countdown' && status !== 'paused' && <div className="ta-hint">Tap here and start typing</div>}
    </div>
  );
}
