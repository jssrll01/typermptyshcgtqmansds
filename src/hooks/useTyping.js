import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/audio';
import { computeStats, consistency, downsample } from '../lib/engine';

// Word-based typing engine. The hidden textarea always holds a leading sentinel
// space so Backspace at the start of a word is detectable on mobile keyboards.
const SENT = ' ';
const r1 = (n) => Math.round(n * 10) / 10;
const fresh = () => ({
  idx: 0, inputs: [], current: '', credit: 0, typed: 0,
  keys: { total: 0, wrong: 0, back: 0, map: {} },
  start: 0, pausedAt: 0, pausedTotal: 0, status: 'idle',
  series: [], inst: [], lastSec: 0, lastTyped: 0, raf: 0, lastUi: 0
});

export default function useTyping({ words, limit = 0, onFinish, onRestart }) {
  const E = useRef(fresh());
  const W = useRef(words); W.current = words;
  const cb = useRef(onFinish); cb.current = onFinish;
  const rs = useRef(onRestart); rs.current = onRestart;
  const inputRef = useRef(null);
  const [ui, setUi] = useState({ idx: 0, inputs: [], current: '', status: 'idle' });
  const [live, setLive] = useState({ elapsed: 0, wpm: 0, acc: 100, correct: 0 });

  const elapsed = () => {
    const e = E.current;
    if (!e.start) return 0;
    const end = e.status === 'paused' ? e.pausedAt : performance.now();
    return (end - e.start - e.pausedTotal) / 1000;
  };
  const snap = () => {
    const e = E.current, w = W.current[e.idx] || '', c = e.current;
    let pre = 0;
    while (pre < c.length && pre < w.length && c[pre] === w[pre]) pre++;
    return { correct: e.credit + pre, typedChars: e.typed + c.length };
  };
  const sync = () => { const e = E.current; setUi({ idx: e.idx, inputs: e.inputs, current: e.current, status: e.status }); };

  const finish = useCallback(() => {
    const e = E.current;
    if (e.status === 'finished' || e.status === 'idle') return;
    cancelAnimationFrame(e.raf);
    const el = limit ? Math.min(elapsed(), limit) : elapsed();
    const { correct, typedChars } = snap();
    const s = computeStats({ correct, typed: typedChars, total: e.keys.total, wrong: e.keys.wrong, seconds: el });
    if (e.series.length === 0 || el - e.lastSec > 0.5) {
      e.series.push(s.wpm);
      e.inst.push(((typedChars - e.lastTyped) / 5) * 60 / Math.max(el - e.lastSec, 0.25));
    }
    e.status = 'finished';
    sync();
    setLive({ elapsed: el, wpm: s.wpm, acc: s.acc, correct });
    if (cb.current) {
      cb.current({
        wpm: r1(s.wpm), rawWpm: r1(s.raw), cpm: Math.round(s.cpm), acc: r1(s.acc), errors: e.keys.wrong,
        time: r1(el), chars: typedChars, correctChars: correct, words: e.idx,
        series: downsample(e.series.map((v) => Math.round(v)), 150),
        inst: downsample(e.inst.map((v) => Math.round(v)), 150),
        consistency: consistency(e.inst), keys: e.keys.map, backspaces: e.keys.back, completed: true
      });
    }
  }, [limit]);

  const loop = useCallback(() => {
    const e = E.current;
    if (e.status !== 'running') return;
    const el = elapsed(), now = performance.now();
    const sn = snap();
    while (e.lastSec < Math.floor(el)) {
      e.lastSec++;
      e.series.push(sn.correct / 5 / (e.lastSec / 60));
      e.inst.push((sn.typedChars - e.lastTyped) * 12);
      e.lastTyped = sn.typedChars;
    }
    if (now - e.lastUi > 120) {
      e.lastUi = now;
      const s = computeStats({ correct: sn.correct, typed: sn.typedChars, total: e.keys.total, wrong: e.keys.wrong, seconds: Math.max(el, 1.5) });
      setLive({ elapsed: el, wpm: s.wpm, acc: s.acc, correct: sn.correct });
    }
    if (limit && el >= limit) { finish(); return; }
    e.raf = requestAnimationFrame(loop);
  }, [limit, finish]);

  const begin = useCallback(() => {
    const e = E.current;
    if (e.status !== 'idle' && e.status !== 'countdown') return;
    e.start = performance.now(); e.status = 'running'; e.lastUi = 0;
    sync();
    e.raf = requestAnimationFrame(loop);
  }, [loop]);

  const setCountdown = useCallback(() => { const e = E.current; if (e.status === 'idle') { e.status = 'countdown'; sync(); } }, []);

  const restart = useCallback(() => {
    cancelAnimationFrame(E.current.raf);
    E.current = fresh();
    setUi({ idx: 0, inputs: [], current: '', status: 'idle' });
    setLive({ elapsed: 0, wpm: 0, acc: 100, correct: 0 });
    if (inputRef.current) inputRef.current.value = SENT;
  }, []);

  const pause = useCallback(() => {
    const e = E.current;
    if (e.status !== 'running') return;
    e.pausedAt = performance.now(); e.status = 'paused'; cancelAnimationFrame(e.raf); sync();
  }, []);
  const resume = useCallback(() => {
    const e = E.current;
    if (e.status !== 'paused') return;
    e.pausedTotal += performance.now() - e.pausedAt; e.status = 'running'; sync();
    e.raf = requestAnimationFrame(loop);
    if (inputRef.current) inputRef.current.focus({ preventScroll: true });
  }, [loop]);

  useEffect(() => () => cancelAnimationFrame(E.current.raf), []);

  const typeDiff = (val) => {
    const e = E.current, cur = e.current, target = W.current[e.idx] || '';
    if (val.length > cur.length) {
      let okLast = true;
      for (let k = cur.length; k < val.length; k++) {
        const exp = target[k], ok = val[k] === exp;
        e.keys.total++;
        if (exp !== undefined) {
          const ek = exp.toLowerCase();
          const m = e.keys.map[ek] || (e.keys.map[ek] = { h: 0, m: 0 });
          if (ok) m.h++; else m.m++;
        }
        if (!ok) e.keys.wrong++;
        okLast = ok;
      }
      if (okLast) sfx.key(); else sfx.error();
    } else if (val.length < cur.length) e.keys.back += cur.length - val.length;
  };
  const commit = (word) => {
    const e = E.current, target = W.current[e.idx] || '';
    e.keys.total++;
    if (word.length < target.length) e.keys.wrong++;
    e.inputs[e.idx] = word;
    e.typed += word.length + 1;
    if (word === target) e.credit += target.length + 1;
    e.idx++; e.current = '';
  };
  const goBack = () => {
    const e = E.current;
    e.idx--;
    const prev = e.inputs[e.idx] || '', target = W.current[e.idx] || '';
    if (prev === target) e.credit -= target.length + 1;
    e.typed -= prev.length + 1;
    e.inputs[e.idx] = undefined;
    e.current = prev; e.keys.back++;
  };

  const onInput = (ev) => {
    const el = ev.target, e = E.current;
    if (e.status === 'finished' || e.status === 'paused' || e.status === 'countdown') { el.value = SENT + e.current; return; }
    const v = el.value;
    if (v.length === 0) {
      if (e.status === 'running' && e.idx > 0 && (e.inputs[e.idx - 1] || '') !== (W.current[e.idx - 1] || '')) { goBack(); sync(); }
      el.value = SENT + E.current.current;
      return;
    }
    let w = v[0] === SENT ? v.slice(1) : v;
    if (e.status === 'idle') begin();
    const cap = (W.current[e.idx] || '').length + 8;
    const sp = w.indexOf(' ');
    if (sp !== -1) {
      const word = w.slice(0, sp).slice(0, cap);
      const rest = w.slice(sp + 1).split(' ').join('');
      if (word.length === 0) { el.value = SENT + e.current; return; }
      typeDiff(word); commit(word);
      if (e.idx >= W.current.length) { el.value = SENT; finish(); return; }
      const r2 = rest.slice(0, (W.current[e.idx] || '').length + 8);
      if (r2) { typeDiff(r2); e.current = r2; }
      el.value = SENT + e.current; sync();
      return;
    }
    w = w.slice(0, cap);
    typeDiff(w); e.current = w;
    if (!limit && e.idx === W.current.length - 1 && w === W.current[e.idx]) {
      e.inputs[e.idx] = w; e.typed += w.length; e.credit += w.length; e.idx++; e.current = '';
      el.value = SENT; finish();
      return;
    }
    el.value = SENT + w; sync();
  };

  const onKeyDown = (ev) => {
    const k = ev.key;
    if (k === 'Tab') { ev.preventDefault(); if (rs.current) rs.current(); return; }
    if (k === 'Enter' || k.startsWith('Arrow') || k === 'Home' || k === 'End') ev.preventDefault();
  };
  const block = (ev) => ev.preventDefault();

  const inputProps = {
    ref: inputRef, defaultValue: SENT, rows: 1, className: 'ta-input',
    onInput, onKeyDown, onPaste: block, onCut: block, onDrop: block,
    autoComplete: 'off', autoCorrect: 'off', autoCapitalize: 'off', spellCheck: false,
    'aria-label': 'Typing input', inputMode: 'text', enterKeyHint: 'done'
  };

  return { ui, live, inputRef, inputProps, begin, restart, pause, resume, finish, setCountdown };
}
