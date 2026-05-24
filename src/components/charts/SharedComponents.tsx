import React from 'react';

// Shared formatter for dark tooltips
export const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 22, 41, 0.95)',
        border: '1px solid #1e2d4a',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}>
        <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>
          {label}
        </p>
        {payload.map((entry: any, idx: number) => (
          <p key={idx} style={{ color: entry.color, fontSize: '12px', fontWeight: 600 }}>
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// Card wrapper with default dark style
export interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  borderTopColor?: string;
  title?: string;
}

export const Card = ({ children, className, style, borderTopColor }: CardProps) => {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      className={className}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: '#0f1629',
        borderRadius: '14px',
        padding: '20px',
        overflow: 'hidden',
        border: `${hover ? '1px solid' : '1px solid'} ${hover ? '#2d4a6e' : '#1e2d4a'}${borderTopColor ? `, 3px solid ${borderTopColor}` : ''}`,
        transition: 'border-color 0.2s, box-shadow 0.2s',
        boxShadow: hover ? '0 8px 32px rgba(0,0,0,0.4)' : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Sparkline component for KPI sparklines
import { ResponsiveContainer, LineChart, Line } from 'recharts';

interface SparklineProps {
  data: { value: number }[];
  color: string;
}

export const Sparkline = ({ data, color }: SparklineProps) => (
  <ResponsiveContainer width="100%" height={48}>
    <LineChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
      <Line
        type="monotone"
        dataKey="value"
        stroke={color}
        strokeWidth={1.5}
        dot={false}
      />
    </LineChart>
  </ResponsiveContainer>
);

// KPI Sparkline Card component
interface KPICardProps {
  label: string;
  value: string | number;
  delta?: number;
  isUp?: boolean;
  color: string;
  sparklineData?: { value: number }[];
  subtitle?: string;
}

export const KPICard = ({
  label,
  value,
  delta,
  isUp = true,
  color,
  sparklineData,
  subtitle,
}: KPICardProps) => (
  <Card borderTopColor={color}>
    <div style={{
      fontSize: '10px',
      color: '#64748b',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      marginBottom: '8px',
    }}>
      {label}
    </div>
    <div style={{
      fontSize: '32px',
      fontWeight: 800,
      color: '#f1f5f9',
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1,
      marginBottom: '4px',
    }}>
      {value}
    </div>
    {subtitle && (
      <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: delta ? '4px' : '0' }}>
        {subtitle}
      </div>
    )}
    {delta !== undefined && (
      <div style={{
        color: isUp ? '#10b981' : '#ef4444',
        fontSize: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        marginBottom: sparklineData ? '8px' : '0',
      }}>
        <span>{isUp ? '▲' : '▼'}</span>
        <span>{Math.abs(delta).toFixed(1)}% YoY</span>
      </div>
    )}
    {sparklineData && <Sparkline data={sparklineData} color={color} />}
  </Card>
);

// Stat Card with icon/flag
interface StatCardProps {
  label: string;
  value: string;
  growth?: string;
  color: string;
  icon?: React.ReactNode;
}

export const StatCard = ({ label, value, growth, color, icon }: StatCardProps) => (
  <Card borderTopColor={color}>
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '12px',
    }}>
      <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </div>
      {icon}
    </div>
    <div style={{
      fontSize: '28px',
      fontWeight: 800,
      color: '#f1f5f9',
      fontVariantNumeric: 'tabular-nums',
      marginBottom: growth ? '4px' : '0',
    }}>
      {value}
    </div>
    {growth && (
      <div style={{
        color: growth.startsWith('+') ? '#10b981' : '#ef4444',
        fontSize: '11px',
      }}>
        {growth}
      </div>
    )}
  </Card>
);

// Rank Badge Card
interface RankBadgeProps {
  label: string;
  rank: number;
  color: string;
  value: string;
  showIndicator?: boolean;
}

export const RankBadge = ({ label, rank, color, value, showIndicator = true }: RankBadgeProps) => (
  <Card borderTopColor={color} style={{ textAlign: 'center' }}>
    <div style={{
      fontSize: '11px',
      color: '#64748b',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      marginBottom: '8px',
    }}>
      {label}
    </div>
    <div style={{
      fontSize: '48px',
      fontWeight: 900,
      color,
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1,
      marginBottom: '4px',
    }}>
      #{rank}
    </div>
    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
      India among G6
    </div>
    <div style={{ fontSize: '11px', color: '#475569' }}>
      {value}
    </div>
    {showIndicator && rank === 1 && (
      <div style={{
        marginTop: '8px',
        fontSize: '10px',
        color: '#10b981',
        fontWeight: 600,
      }}>
        🏆 Leading position
      </div>
    )}
  </Card>
);

// Gauge Card - Semi-circle radial gauge
import { RadialBarChart, RadialBar } from 'recharts';

interface GaugeCardProps {
  value: number;
  max?: number;
  label: string;
  color: string;
  unit?: string;
}

export const GaugeCard = ({ value, max = 100, label, color, unit = '' }: GaugeCardProps) => {
  const percentage = Math.min((value / max) * 100, 100);
  return (
    <Card borderTopColor={color}>
      <ResponsiveContainer width="100%" height={140}>
        <RadialBarChart
          cx="50%"
          cy="70%"
          innerRadius="60%"
          outerRadius="90%"
          startAngle={180}
          endAngle={0}
          data={[{ value: percentage, fill: color }]}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={6}
            background={{ fill: '#1e2d4a', radius: 90 }}
          />
          <text
            x="50%"
            y="65%"
            textAnchor="middle"
            fill="#f1f5f9"
            fontSize="24"
            fontWeight={800}
          >
            {value.toFixed(1)}
            {unit}
          </text>
          <text
            x="50%"
            y="80%"
            textAnchor="middle"
            fill="#64748b"
            fontSize="11"
          >
            {label}
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
    </Card>
  );
};

// Histogram / Heatmap Table component
interface HeatmapTableProps {
  headers: string[];
  rows: { metric: string; values: { economy: string; value: number }[]; indiaRank: number }[];
}

export const HeatmapTable = ({ headers, rows }: HeatmapTableProps) => (
  <Card>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
        Metric Comparison
      </h3>
    </div>
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #1e2d4a' }}>
            {headers.map(h => (
              <th key={h} style={{
                color: '#64748b',
                textAlign: 'left',
                padding: '8px 12px',
                fontWeight: 600,
                fontSize: '11px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #0a0e1a' }}>
              <td style={{ color: '#94a3b8', padding: '12px 12px', fontWeight: 500 }}>
                {row.metric}
              </td>
              {row.values.map(({ economy, value }) => (
                <td
                  key={economy}
                  style={{
                    color: economy === 'India' ? '#00d4ff' : '#f1f5f9',
                    fontWeight: economy === 'India' ? 700 : 400,
                    padding: '12px',
                    textAlign: 'center',
                    background: economy === 'India' ? 'rgba(0,212,255,0.08)' : 'transparent',
                    borderRadius: '4px',
                  }}
                >
                  {value.toFixed(1)}
                </td>
              ))}
              <td style={{ textAlign: 'center', padding: '12px' }}>
                <span style={{
                  background: row.indiaRank <= 2 ? 'linear-gradient(135deg, #10b981, #059669)' :
                             row.indiaRank === 3 ? 'linear-gradient(135deg, #fbbf24, #f59e0b)' :
                             'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#fff',
                  borderRadius: '4px',
                  padding: '2px 8px',
                  fontSize: '11px',
                  fontWeight: 700,
                }}>
                  #{row.indiaRank}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </Card>
);

// Progress Bar Card for urbanization etc.
interface ProgressCardProps {
  items: { label: string; value: number; color: string }[];
}

export const ProgressCard = ({ items }: ProgressCardProps) => (
  <Card>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
        Urban Population %
      </h3>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {items.map(item => (
        <div key={item.label}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: '#94a3b8',
            marginBottom: '4px',
          }}>
            <span>{item.label}</span>
            <span style={{ fontWeight: 600, color: item.color }}>{item.value}%</span>
          </div>
          <div style={{
            height: '8px',
            background: 'rgba(30, 41, 59, 0.5)',
            borderRadius: '4px',
            overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${item.value}%`,
              background: item.color,
              borderRadius: '4px',
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      ))}
    </div>
  </Card>
);

// Projection Card
interface ProjectionCardProps {
  label: string;
  value: string;
  rank: string;
  growth: string;
  color: string;
}

export const ProjectionCard = ({ label, value, rank, growth, color }: ProjectionCardProps) => (
  <Card borderTopColor={color}>
    <div style={{
      fontSize: '10px',
      color: '#64748b',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      marginBottom: '8px',
    }}>
      {label}
    </div>
    <div style={{
      fontSize: '36px',
      fontWeight: 800,
      color: '#f1f5f9',
      fontVariantNumeric: 'tabular-nums',
      marginBottom: '4px',
    }}>
      {value}
    </div>
    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
      Rank: {rank}
    </div>
    <div style={{ color, fontSize: '11px', fontWeight: 600 }}>
      CAGR: {growth}
    </div>
  </Card>
);

// Head-to-Head Card
interface HeadToHeadCardProps {
  country: string;
  color: string;
  data: { year: number; India: number; [key: string]: number }[];
  countryFlag?: string;
}

export const HeadToHeadCard = ({ country, color, data, countryFlag = '🇺🇸' }: HeadToHeadCardProps) => (
  <Card borderTopColor="#00d4ff">
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px',
    }}>
      <span style={{ color: '#00d4ff', fontWeight: 700, fontSize: '13px' }}>
        🇮🇳 India
      </span>
      <span style={{ color: '#475569', fontSize: '11px', fontWeight: 500 }}>vs</span>
      <span style={{ color, fontWeight: 700, fontSize: '13px' }}>
        {countryFlag} {country}
      </span>
    </div>
    <ResponsiveContainer width="100%" height={120}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="India"
          stroke="#00d4ff"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey={country}
          stroke={color}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
    <div style={{
      marginTop: '8px',
      fontSize: '11px',
      color: '#64748b',
      textAlign: 'center',
    }}>
      India leads in growth rate through 2075
    </div>
  </Card>
);

// Correlation Card for regression models
interface CorrelationCardProps {
  x: string;
  y: string;
  r2: number;
  direction: 'positive' | 'negative';
  color: string;
  description: string;
}

export const CorrelationCard = ({
  x,
  y,
  r2,
  color,
  description,
}: CorrelationCardProps) => (
  <Card borderTopColor={color}>
    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px' }}>
      {x} → {y}
    </div>
    <div style={{
      fontSize: '36px',
      fontWeight: 800,
      color,
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1,
      marginBottom: '4px',
    }}>
      {r2.toFixed(2)}
    </div>
    <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>
      <span style={{ color }}>R²</span> = {r2.toFixed(2)}
    </div>
    <div style={{ fontSize: '11px', color: '#64748b' }}>
      {description}
    </div>
  </Card>
);
