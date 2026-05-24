import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { useTimeRange } from '../../context/TimeRangeContext';
import { filterDataByTimeRange } from './EconomyLineChart';

interface EconomyBarChartProps {
  title: string;
  subtitle: string;
  data: Array<Record<string, any>>;
  yAxisFormatter?: (value: number) => string;
  yAxisDomain?: [number | string, number | string];
  referenceLines?: Array<{ y: number; label: string }>;
  height?: number;
  colors?: Record<string, string>;
  scale?: 'linear' | 'log' | 'pow' | 'sqrt';
  showDataButton?: boolean;
}

const countryColors: Record<string, string> = {
  India: '#06b6d4',
  USA: '#a855f7',
  China: '#ef4444',
  Germany: '#f59e0b',
  Japan: '#10b981',
  UK: '#8b5cf6',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div
      style={{
        background: 'rgba(15, 22, 41, 0.95)',
        border: '1px solid #1e2d4a',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={index} style={{ color: entry.color, fontSize: '12px', fontWeight: 600 }}>
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(2) : entry.value}
        </p>
      ))}
    </div>
  );
};

const EconomyBarChart: React.FC<EconomyBarChartProps> = ({
  title,
  subtitle,
  data,
  yAxisFormatter,
  yAxisDomain,
  referenceLines,
  height = 380,
  colors = countryColors,
  scale,
  showDataButton = false,
}) => {
  const { timeRange } = useTimeRange();
  const filteredData = filterDataByTimeRange(data, timeRange);

  return (
    <div
      style={{
        background: 'rgba(13,13,20,0.9)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '24px',
      }}
    >
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              {title}
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0', letterSpacing: '0.02em' }}>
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
      <BarChart
        width={800}
        height={height}
        data={filteredData}
        margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
        barSize={30}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
        <XAxis
          dataKey="year"
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval={4}
        />
        <YAxis
          tick={{ fill: '#64748b', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={yAxisFormatter}
          domain={yAxisDomain}
          scale={scale}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          height={36}
          iconType="square"
          wrapperStyle={{ paddingTop: '16px', fontSize: '12px', color: '#94a3b8' }}
        />
        {referenceLines &&
          referenceLines.map((line, index) => (
            <ReferenceLine
              key={index}
              y={line.y}
              stroke="rgba(255,255,255,0.3)"
              strokeDasharray="5 5"
              label={{ value: line.label, position: 'right', fill: '#64748b', fontSize: 11 }}
            />
          ))}
        {(Object.keys(colors) as Array<keyof typeof colors>).map((countryCode) => (
          <Bar
            key={countryCode}
            dataKey={countryCode}
            fill={colors[countryCode]}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </BarChart>
    </div>
  );
};

export { EconomyBarChart };
export default EconomyBarChart;
