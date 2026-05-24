import React, { useState } from 'react';

interface DataPoint { year: number; value: number; }
interface Props {
  title: string;
  subtitle: string;
  data: DataPoint[];
  colorScale?: [string, string];
  unit: string;
}

function lerpColor(c1: string, c2: string, t: number): string {
  const hex = (c: string) => parseInt(c.replace('#', ''), 16);
  const r = (n: number) => n >> 16;
  const g = (n: number) => (n >> 8) & 255;
  const b = (n: number) => n & 255;
  const [h1, h2] = [hex(c1), hex(c2)];
  return `rgb(${Math.round(r(h1)+(r(h2)-r(h1))*t)},${Math.round(g(h1)+(g(h2)-g(h1))*t)},${Math.round(b(h1)+(b(h2)-b(h1))*t)})`;
}

export const CalendarHeatmapCard: React.FC<Props> = ({
  title, subtitle, data,
  colorScale = ['#1a2540', '#00d4ff'],
  unit
}) => {
  const [hovered, setHovered] = useState<DataPoint | null>(null);
  const validData = data.filter((d): d is DataPoint => d != null && typeof d.value === 'number' && !isNaN(d.value));
  const values = validData.map(d => d.value);
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 1;
  const norm = (v: number) => max === min ? 0.5 : (v - min) / (max - min);

  // Split into rows of 10
  const rows: DataPoint[][] = [];
  for (let i = 0; i < validData.length; i += 10) rows.push(validData.slice(i, i + 10));

  return (
    <div style={{
      background: '#0f1629', border: '1px solid #1e2d4a',
      borderRadius: 14, padding: 24,
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: 16
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', marginBottom: 3 }}>{title}</div>
          <div style={{ fontSize: 11, color: '#64748b' }}>{subtitle}</div>
        </div>
        {hovered && (
          <div style={{
            background: '#141d35', border: '1px solid #1e2d4a',
            borderRadius: 8, padding: '6px 12px', textAlign: 'right',
          }}>
            <div style={{ fontSize: 10, color: '#64748b' }}>{hovered.year}</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#00d4ff' }}>
              {hovered.value.toFixed(2)}{unit}
            </div>
          </div>
        )}
      </div>

      {/* Year range labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 10, color: '#475569' }}>{validData[0]?.year ?? ''}</span>
        <span style={{ fontSize: 10, color: '#475569' }}>{validData[validData.length - 1]?.year ?? ''}</span>
      </div>

      {/* Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {rows.map((row, ri) => (
          <div key={ri} style={{ display: 'flex', gap: 3 }}>
            {row.map((d, ci) => (
              <div
                key={ci}
                onMouseEnter={() => setHovered(d)}
                onMouseLeave={() => setHovered(null)}
                title={`${d.year}: ${(d.value ?? 0).toFixed(2)}${unit}`}
                style={{
                  flex: 1,
                  aspectRatio: '1.2',
                  borderRadius: 4,
                  background: lerpColor(colorScale[0], colorScale[1], norm(d.value)),
                  cursor: 'default',
                  transition: 'transform 0.1s, box-shadow 0.1s',
                  border: hovered?.year === d.year
                    ? '1px solid rgba(255,255,255,0.4)'
                    : '1px solid transparent',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'scale(1.15)';
                  e.currentTarget.style.zIndex = '10';
                  e.currentTarget.style.position = 'relative';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.zIndex = '0';
                }}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Color scale legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 10, color: '#475569' }}>
          Low {min.toFixed(1)}{unit}
        </span>
        <div style={{
          flex: 1, height: 4, borderRadius: 2,
          background: `linear-gradient(to right, ${colorScale[0]}, ${colorScale[1]})`,
        }} />
        <span style={{ fontSize: 10, color: '#475569' }}>
          High {max.toFixed(1)}{unit}
        </span>
      </div>
    </div>
  );
};
