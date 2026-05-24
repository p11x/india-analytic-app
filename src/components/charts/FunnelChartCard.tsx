import React from 'react';

interface FunnelStage {
  label: string;
  value: number;
  color: string;
  sublabel?: string;
  unit?: string;
}

interface Props {
  title: string;
  subtitle: string;
  stages: FunnelStage[];
  unit?: string;
}

export const FunnelChartCard: React.FC<Props> = ({ title, subtitle, stages, unit }) => {
  const max = stages[0]?.value || 1;
  return (
    <div style={{
      background: '#0f1629', border: '1px solid #1e2d4a',
      borderRadius: 14, padding: 24, height: '100%',
    }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 24 }}>{subtitle}</div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        {stages.map((s, i) => {
          const widthPct = 30 + ((s.value / max) * 70);
          const isLast = i === stages.length - 1;
          return (
            <React.Fragment key={i}>
              <div style={{
                width: `${widthPct}%`,
                background: s.color,
                borderRadius: 8,
                padding: '10px 16px',
                textAlign: 'center',
                opacity: 1 - (i * 0.08),
                transition: 'all 0.3s',
                minHeight: 44,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                  {s.label}
                </div>
                {s.sublabel && (
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
                    {s.sublabel}
                  </div>
                )}
              </div>
              {!isLast && (
                <div style={{
                  width: 0, height: 0,
                  borderLeft: '8px solid transparent',
                  borderRight: '8px solid transparent',
                  borderTop: `8px solid ${s.color}`,
                  opacity: 0.5,
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>
      {unit && (
        <div style={{ textAlign: 'center', marginTop: 12, fontSize: 10, color: '#64748b' }}>
          Values shown in {unit}
        </div>
      )}
      <div style={{
        marginTop: 16, display: 'flex', justifyContent: 'center', gap: 24,
        flexWrap: 'wrap',
      }}>
        {stages.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color }} />
            <span style={{ fontSize: 10, color: '#64748b' }}>{s.label.split(' ')[0]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};