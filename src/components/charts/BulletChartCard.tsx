import React from 'react';

export interface BulletItem {
  label: string;
  actual: number;
  target: number;
  max: number;
  color: string;
  unit: string;
}

export interface Props {
  title: string;
  subtitle: string;
  data: BulletItem[];
}

export const BulletChartCard: React.FC<Props> = ({ title, subtitle, data }) => {
  return (
    <div
      style={{
        backgroundColor: '#0f1629',
        border: '1px solid #1e2d4a',
        borderRadius: 14,
        padding: 20,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <div
        style={{
          fontSize: 14,
          fontWeight: 'bold',
          color: '#f1f5f9',
          marginBottom: 2,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 11,
          color: '#64748b',
          marginBottom: 20,
        }}
      >
        {subtitle}
      </div>

      {data.map((item, index) => {
        const actualPct = (item.actual / item.max) * 100;
        const targetPct = (item.target / item.max) * 100;

        return (
          <div
            key={index}
            style={{ marginBottom: 14 }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 6,
              }}
            >
              <span style={{ fontSize: 12, color: '#f1f5f9' }}>{item.label}</span>
              <span>
                <span style={{ 
                  fontWeight: 'bold', 
                  color: item.color, 
                  fontSize: 12 
                }}>
                  {item.actual}{item.unit}
                </span>
                <span style={{ 
                  color: '#64748b', 
                  fontSize: 11, 
                  marginLeft: 4 
                }}>
                  / {item.target}{item.unit}
                </span>
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 16,
                backgroundColor: '#141d35',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${targetPct}%`,
                  height: '100%',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  borderRadius: 4,
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  width: `${actualPct}%`,
                  top: '25%',
                  height: '50%',
                  backgroundColor: item.color,
                  borderRadius: 4,
                  transition: 'width 0.8s ease',
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  left: `${targetPct}%`,
                  top: 0,
                  width: 2,
                  height: '100%',
                  backgroundColor: '#f1f5f9',
                  opacity: 0.8,
                }}
              />
            </div>
          </div>
        );
      })}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          marginTop: 8,
          fontSize: 10,
          color: '#64748b',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 16,
              height: 6,
              backgroundColor: '#22c55e',
              borderRadius: 2,
            }}
          />
          <span>Actual</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              width: 2,
              height: 12,
              backgroundColor: '#f1f5f9',
              opacity: 0.8,
            }}
          />
          <span>Target</span>
        </div>
      </div>
    </div>
  );
}
