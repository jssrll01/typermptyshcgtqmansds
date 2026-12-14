import { useRef } from 'react';
import { clamp } from '../../lib/utils';

export default function Slider({ value, min = 0, max = 100, step = 1, onChange, label, format }) {
  const ref = useRef(null);
  const pct = ((value - min) / (max - min)) * 100;
  const setFrom = (x) => {
    const r = ref.current.getBoundingClientRect();
    let v = min + clamp((x - r.left) / r.width, 0, 1) * (max - min);
    v = clamp(+(Math.round(v / step) * step).toFixed(4), min, max);
    if (v !== value) onChange(v);
  };
  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); setFrom(e.clientX); };
  const move = (e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX); };
  const key = (e) => {
    let d = 0;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = step;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -step;
    else if (e.key === 'Home') { e.preventDefault(); onChange(min); return; }
    else if (e.key === 'End') { e.preventDefault(); onChange(max); return; }
    if (d) { e.preventDefault(); onChange(clamp(value + d, min, max)); }
  };
  return (
    <div className="sl" ref={ref} role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={format ? format(value) : String(value)} onPointerDown={down} onPointerMove={move} onKeyDown={key}>
      <div className="sl-track"><div className="sl-fill" style={{ transform: 'scaleX(' + pct / 100 + ')' }} /></div>
      <div className="sl-thumb" style={{ left: pct + '%' }} />
    </div>
  );
}
