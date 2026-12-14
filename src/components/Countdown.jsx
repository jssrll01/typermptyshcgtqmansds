import { useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/audio';

export default function Countdown({ onDone }) {
  const [n, setN] = useState(3);
  const done = useRef(onDone); done.current = onDone;
  useEffect(() => {
    if (n > 0) sfx.tick(); else sfx.go();
    const t = setTimeout(() => { if (n > 0) setN(n - 1); else done.current(); }, n > 0 ? 800 : 600);
    return () => clearTimeout(t);
  }, [n]);
  return (
    <div className="cd" role="status" aria-live="assertive">
      <span key={n} className={'cd-n' + (n === 0 ? ' go' : '')}>{n > 0 ? n : 'GO'}</span>
    </div>
  );
}
