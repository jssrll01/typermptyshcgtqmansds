export default function BarChart({ data, height = 140, label = 'Activity' }) {
  const W = 320, H = height, pl = 8, pr = 8, pt = 18, pb = 20, gap = 10;
  const max = Math.max(1, ...data.map((d) => d.value));
  const n = data.length, bw = (W - pl - pr - gap * (n - 1)) / n;
  return (
    <svg viewBox={'0 0 ' + W + ' ' + H} className="chart" role="img" aria-label={label}>
      <line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} className="ch-grid" />
      {data.map((d, i) => {
        const h = (d.value / max) * (H - pt - pb), x = pl + i * (bw + gap);
        return (
          <g key={i}>
            {d.value > 0 && <rect x={x} y={H - pb - h} width={bw} height={Math.max(h, 2)} rx="4" className="bc-bar" style={{ '--i': i }} />}
            {d.value > 0 && <text x={x + bw / 2} y={H - pb - h - 5} textAnchor="middle" className="ch-lbl">{d.value}</text>}
            <text x={x + bw / 2} y={H - 5} textAnchor="middle" className="ch-lbl">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
