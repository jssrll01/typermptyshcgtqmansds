export default function TrendChart({ values, height = 150, domain, label = 'Trend' }) {
  if (!values || values.length < 2) return <div className="chart-empty dim">Not enough data for a chart</div>;
  const W = 320, H = height, pl = 30, pr = 8, pt = 10, pb = 14;
  const lo = domain ? domain[0] : 0;
  const hi = domain ? domain[1] : Math.ceil(Math.max(10, ...values) / 20) * 20;
  const x = (i) => pl + (i / (values.length - 1)) * (W - pl - pr);
  const y = (v) => pt + (1 - (v - lo) / (hi - lo || 1)) * (H - pt - pb);
  const d = values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const area = d + ' L' + x(values.length - 1).toFixed(1) + ' ' + (H - pb) + ' L' + x(0).toFixed(1) + ' ' + (H - pb) + ' Z';
  const grid = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const last = values[values.length - 1];
  return (
    <svg viewBox={'0 0 ' + W + ' ' + H} className="chart" role="img" aria-label={label}>
      {grid.map((g) => (
        <g key={g}>
          <line x1={pl} x2={W - pr} y1={y(g)} y2={y(g)} className="ch-grid" />
          <text x={pl - 6} y={y(g) + 3} className="ch-lbl" textAnchor="end">{Math.round(g)}</text>
        </g>
      ))}
      <path d={area} className="ch-area" />
      <path d={d} className="ch-line" pathLength="1" />
      <circle cx={x(values.length - 1)} cy={y(last)} r="3.5" className="ch-dot" />
    </svg>
  );
}
