import React from 'react';

export interface RangeItem {
  economy: string;
  min: number;
  max: number;
  current: number;
  color: string;
}

export interface Props {
  title: string;
  subtitle: string;
  data: RangeItem[];
  unit: string;
}

export const RangeBarCard: React.FC<Props> = ({ title, subtitle, data, unit }) => {
  const absMin = Math.min(...data.map((d) => d.min)) * 0.9;
  const absMax = Math.max(...data.map((d) => d.max)) * 1.1;

  const pct = (v: number) => ((v - absMin) / (absMax - absMin)) * 100;

  return (
    <div
      style={{
        backgroundColor: '#0f1629',
        borderRadius: 12,
        padding: 16,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: '#f1f5f9',
            marginBottom: 2,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 13, color: '#94a3b8' }}>{subtitle}</div>
      </div>

      <div>
        {data.map((item) => {
          const left = pct(item.current);
          const rangeLeft = pct(item.min);
          const rangeWidth = pct(item.max) - pct(item.min);

          return (
            <div
              key={item.economy}
              style={{ marginBottom: 16 }}
              data-testid={`range-item-${item.economy}`}
            >
              <div style={{ marginBottom: 4, display: 'flex' }}>
                <span
                  style={{
                    color: item.color,
                    fontWeight: 600,
                    fontSize: 13,
                    marginRight: 8,
                  }}
                >
                  {item.economy}
                </span>
                <span style={{ fontSize: 13, color: '#64748b' }}>
                  {item.min.toFixed(1)} – {item.max.toFixed(1)} Now:
                </span>
                <span
                  style={{
                    color: item.color,
                    fontWeight: 600,
                    fontSize: 13,
                    marginLeft: 4,
                  }}
                >
                  {item.current.toFixed(1)}{unit}
                </span>
              </div>

              <div
                style={{
                  position: 'relative',
                  height: 12,
                  backgroundColor: '#141d35',
                  borderRadius: 6,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    left: `${rangeLeft}%`,
                    width: `${rangeWidth}%`,
                    top: 0,
                    height: '100%',
                    backgroundColor: item.color,
                    opacity: 0.25,
                    borderRadius: 6,
                  }}
                />

                <div
                  style={{
                    position: 'absolute',
                    left: `${left}%`,
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    border: '2px solid #0f1629',
                  }}
                />
              </div>
            </div>
          );
        })}

        <div
          style={{
            display: 'flex',
            fontSize: 10,
            color: '#475569',
            gap: 16,
            marginTop: 4,
          }}
        >
          <div>░ = historical range (2026-2075)</div>
          <div>● = current value</div>
        </div>
      </div>
    </div>
  );
}