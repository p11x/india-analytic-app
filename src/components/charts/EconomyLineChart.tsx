import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { useTimeRange } from '../../context/TimeRangeContext';

// Economy colors using FULL names (not codes)
export const ECONOMIES = ['India', 'USA', 'China', 'Germany', 'Japan', 'UK'] as const;
export type Economy = typeof ECONOMIES[number];

export const ECONOMY_COLORS: Record<Economy, string> = {
  India: '#00d4ff',
  USA: '#a78bfa',
  China: '#f87171',
  Germany: '#fbbf24',
  Japan: '#34d399',
  UK: '#60a5fa',
};

interface EconomyLineChartProps {
  title: string;
  subtitle: string;
  data: any;
  yAxisFormatter?: (value: number) => string;
  yAxisDomain?: [number | string, number | string];
  referenceLines?: Array<{ y: number; label: string }>;
  height?: number;
  fullWidth?: boolean;
  scale?: 'linear' | 'log' | 'pow' | 'sqrt';
  showDataButton?: boolean;
}

export function getTicksForRange([start, end]: [number, number]): number[] {
  const range = end - start;
  const step = range <= 10 ? 1 : range <= 25 ? 5 : 10;
  const ticks: number[] = [];
  const first = Math.ceil(start / step) * step;
  for (let y = first; y <= end; y += step) ticks.push(y);
  return ticks;
}

export function filterDataByTimeRange(data: any, timeRange: [number, number]): any {
  const [minYear, maxYear] = timeRange;
  
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const result: Record<string, any[]> = {};
    Object.entries(data).forEach(([code, points]) => {
      result[code] = (points as any[]).filter((p: any) => p?.year >= minYear && p?.year <= maxYear);
    });
    return result;
  }
  
  if (Array.isArray(data)) {
    return data.filter((d: any) => {
      const year = d?.year != null ? Number(d.year) : NaN;
      return !isNaN(year) && year >= minYear && year <= maxYear;
    });
  }
  
  return data;
}

const EconomyLineChart: React.FC<EconomyLineChartProps> = ({
  title,
  subtitle,
  data,
  yAxisFormatter,
  yAxisDomain,
  referenceLines = [],
  height = 300,
  fullWidth = true,
  scale,
  showDataButton = true,
}) => {
  const { timeRange } = useTimeRange();
  const filteredData = filterDataByTimeRange(data, timeRange);
  const chartHeight = fullWidth ? height : 260;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload) return null;
    return (
      <div style={{
        background: 'rgba(15, 22, 41, 0.95)',
        border: '1px solid #1e2d4a',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}>
        <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} style={{ color: entry.color, fontSize: '12px', fontWeight: 600 }}>
            {entry.name}: {yAxisFormatter ? yAxisFormatter(entry.value) : entry.value?.toFixed(2)}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div style={{
      background: '#0f1629',
      border: '1px solid #1e2d4a',
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '20px',
    }}>
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              {title}
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0', letterSpacing: '0.02em' }}>
              {subtitle}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {showDataButton && (
              <button
                onClick={() => {}}
                style={{
                  fontSize: '10px',
                  color: '#475569',
                  background: 'transparent',
                  border: '1px solid #1e2d4a',
                  borderRadius: '4px',
                  padding: '3px 8px',
                  cursor: 'pointer',
                }}
              >
                View Full Data
              </button>
            )}
            <span style={{ fontSize: '10px', color: '#475569', background: '#141d35', padding: '3px 8px', borderRadius: '4px', border: '1px solid #1e2d4a' }}>
              {timeRange[0]}–{timeRange[1]}
            </span>
          </div>
        </div>
       </div>

       <div style={{ height: `${chartHeight}px`, width: '100%' }}>
        <ResponsiveContainer width="100%" height={chartHeight}>
<LineChart data={filteredData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis
                dataKey="year"
                ticks={getTicksForRange(timeRange)}
                tick={{ fill: '#64748b', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => String(v)}
              />
               <YAxis
                 tick={{ fill: '#64748b', fontSize: 11 }}
                 axisLine={false}
                 tickLine={false}
                 tickFormatter={yAxisFormatter}
                 width={52}
                 domain={yAxisDomain || ['auto', 'auto']}
                 scale={scale}
                 type="number"
               />
              <Tooltip
                cursor={{ stroke: 'rgba(0,212,255,0.15)', strokeWidth: 1, strokeDasharray: '3 3' }}
                content={<CustomTooltip />}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: '#94a3b8' }}
                formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{value}</span>}
              />
             {referenceLines.map((line, idx) => (
               <ReferenceLine
                 key={idx}
                 y={line.y}
                 stroke="rgba(255,255,255,0.2)"
                 strokeDasharray="6 3"
                 label={{ value: line.label, position: 'left', fill: '#475569', fontSize: 10 }}
               />
             ))}
             {ECONOMIES.map((economy) => (
               <Line
                 key={economy}
                 type="monotone"
                 dataKey={economy}
                 stroke={ECONOMY_COLORS[economy]}
                 strokeWidth={economy === 'India' ? 3 : 2}
                 dot={false}
                 isAnimationActive={false}
                 activeDot={{ r: 5, strokeWidth: 0, fill: ECONOMY_COLORS[economy] }}
                 opacity={economy === 'India' ? 1 : 0.85}
                 connectNulls={true}
               />
             ))}
           </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export { EconomyLineChart };
export default EconomyLineChart;
