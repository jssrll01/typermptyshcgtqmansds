import { useEffect, useRef, useState } from 'react';

export default function CountUp({ value, duration = 900, decimals = 0, suffix = '' }) {
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (document.documentElement.dataset.motion === 'off') { setV(value); from.current = value; return undefined; }
    let raf = 0;
    const s = performance.now(), a = from.current;
    const tick = (n) => {
      const p = Math.min(1, (n - s) / duration), e = 1 - Math.pow(1 - p, 3);
      const cur = a + (value - a) * e;
      setV(cur); from.current = cur;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className="mono num">{v.toFixed(decimals)}{suffix}</span>;
}
