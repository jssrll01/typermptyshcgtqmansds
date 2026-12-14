export default function LineChart({ data, height = 170 }) {
  if (!data || data.length < 2) return <div className="chart-empty dim">Not enough data for a chart</div>;
  const W = 320, H = height, pl = 30, pr = 8, pt = 8, pb = 20;
  const max = Math.max(10, ...data.map((d) => Math.max(d.wpm || 0, d.raw || 0)));
  const top = Math.ceil(max / 20) * 20;
  const x = (i) => pl + (i / (data.length - 1)) * (W - pl - pr);
  const y = (v) => pt + (1 - v / top) * (H - pt - pb);
  const line = (k) => data.map((d, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d[k] || 0).toFixed(1)).join(' ');
  const area = line('wpm') + ' L' + x(data.length - 1).toFixed(1) + ' ' + (H - pb) + ' L' + x(0) + ' ' + (H - pb) + ' Z';
  const grid = [0, 1, 2, 3, 4].map((k) => (top * k) / 4);
  return (
    <svg viewBox={'0 0 ' + W + ' ' + H} className="chart" role="img" aria-label="Words per minute over time">
      {grid.map((g) => (
        <g key={g}>
          <line x1={pl} x2={W - pr} y1={y(g)} y2={y(g)} className="ch-grid" />
          <text x={pl - 6} y={y(g) + 3} className="ch-lbl" textAnchor="end">{Math.round(g)}</text>
        </g>
      ))}
      <path d={area} className="ch-area" />
      <path d={line('raw')} className="ch-raw" />
      <path d={line('wpm')} className="ch-line" pathLength="1" />
      <text x={pl} y={H - 4} className="ch-lbl">{data[0].t}s</text>
      <text x={W - pr} y={H - 4} className="ch-lbl" textAnchor="end">{data[data.length - 1].t}s</text>
    </svg>
  );
}
