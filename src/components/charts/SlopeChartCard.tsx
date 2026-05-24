import React from 'react';

interface SlopeItem {
  economy: string;
  v2026: number;
  v2075: number;
  color: string;
}

interface Props {
  title: string;
  subtitle: string;
  data: SlopeItem[];
  unit: string;
}

export const SlopeChartCard: React.FC<Props> = ({ title, subtitle, data, unit }) => {
  const W = 500, H = 280;
  const padL = 90, padR = 110, padT = 20, padB = 30;
  const innerH = H - padT - padB;
  const x2026 = padL;
  const x2075 = W - padR;

  const allVals = data.flatMap(d => [d.v2026, d.v2075]);
  const min = Math.min(...allVals);
  const max = Math.max(...allVals);
  const pad = (max - min) * 0.15;
  const range = (max - min) + pad * 2;

  const yPos = (v: number) =>
    padT + (1 - (v - (min - pad)) / range) * innerH;

  // Sort right labels to prevent overlap
  const sorted2075 = [...data].sort((a, b) => b.v2075 - a.v2075);
  const minGap = 16;
  const adjustedY: Record<string, number> = {};
  sorted2075.forEach((d, i) => {
    const natural = yPos(d.v2075);
    const prev = i > 0 ? adjustedY[sorted2075[i-1].economy] : -Infinity;
    adjustedY[d.economy] = Math.max(natural, prev + minGap);
  });

  return (
    <div style={{
      background: '#0f1629', border: '1px solid #1e2d4a',
      borderRadius: 14, padding: 24, overflow: 'hidden',
    }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>{subtitle}</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        {/* Year labels */}
        <text x={x2026} y={H - 5} textAnchor="middle" fill="#475569" fontSize={11}>2026</text>
        <text x={x2075} y={H - 5} textAnchor="middle" fill="#475569" fontSize={11}>2075</text>

        {/* Center divider */}
        <line x1={W / 2} y1={padT} x2={W / 2} y2={H - padB}
          stroke="#1e2d4a" strokeDasharray="4 4" strokeWidth={1} />

        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map(t => {
          const y = padT + t * innerH;
          return <line key={t} x1={padL - 10} y1={y} x2={x2075 + 10} y2={y}
            stroke="#0f1629" strokeWidth={1} />;
        })}

        {data.map((d) => {
          const y1 = yPos(d.v2026);
          const y2 = yPos(d.v2075);
          const adjY2 = adjustedY[d.economy];
          const up = d.v2075 > d.v2026;
          const arrowChar = up ? '↑' : '↓';
          const arrowColor = up ? '#10b981' : '#ef4444';

          return (
            <g key={d.economy}>
              {/* Connecting line with slight curve */}
              <path
                d={`M ${x2026} ${y1} C ${W / 2} ${y1} ${W / 2} ${y2} ${x2075} ${y2}`}
                stroke={d.color} strokeWidth={d.economy === 'India' ? 2.5 : 1.5}
                fill="none" opacity={0.85}
              />
              {/* Connecting line for label offset */}
              {y2 !== adjY2 && (
                <line x1={x2075} y1={y2} x2={x2075 + 4} y2={adjY2}
                  stroke={d.color} strokeWidth={1} opacity={0.4} />
              )}
              {/* Left dot + value */}
              <circle cx={x2026} cy={y1} r={4} fill={d.color} />
              <text x={x2026 - 8} y={y1 + 4} textAnchor="end"
                fill={d.color} fontSize={10} fontWeight={600}>
                {d.v2026}{unit}
              </text>
              {/* Right dot + label */}
              <circle cx={x2075} cy={y2} r={4} fill={d.color} />
              <text x={x2075 + 8} y={adjY2 + 4} textAnchor="start"
                fill={d.color} fontSize={10} fontWeight={600}>
                {d.economy} {d.v2075}{unit}{' '}
                <tspan fill={arrowColor} fontSize={10}>{arrowChar}</tspan>
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
