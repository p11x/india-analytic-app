import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { useTimeRange } from '../../context/TimeRangeContext';
import { filterDataByTimeRange } from './EconomyLineChart';

interface EconomyAreaChartProps {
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

const EconomyAreaChart: React.FC<EconomyAreaChartProps> = ({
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

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload) return null;
    return (
      <div
        style={{
          backgroundColor: 'rgba(13,13,20,0.95)',
          border: '1px solid rgba(168,85,247,0.3)',
          borderRadius: '8px',
          padding: '12px',
          color: '#e2e8f0',
          fontSize: '12px',
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: '8px' }}>{label}</div>
        {payload.map((entry: any, index: number) => (
          <div
            key={index}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}
          >
            <span
              style={{
                width: '10px',
                height: '10px',
                backgroundColor: entry.color,
                borderRadius: '50%',
                display: 'inline-block',
              }}
            ></span>
            <span>{entry.name}:</span>
            <span style={{ fontWeight: 600 }}>
              {yAxisFormatter ? yAxisFormatter(entry.value) : entry.value.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    );
  };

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
      <AreaChart
        width={800}
        height={height}
        data={filteredData}
        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="year"
          stroke="#64748b"
          fontSize={11}
          tick={{ fill: '#64748b' }}
          interval={4}
        />
        <YAxis
          stroke="#64748b"
          fontSize={11}
          tick={{ fill: '#64748b' }}
          tickFormatter={yAxisFormatter}
          domain={yAxisDomain}
          scale={scale}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="top"
          height={36}
          iconType="circle"
          wrapperStyle={{ paddingTop: '20px', color: '#94a3b8', fontSize: '12px' }}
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
          <Area
            key={countryCode}
            type="monotone"
            dataKey={countryCode}
            stroke={colors[countryCode]}
            fill={colors[countryCode]}
            fillOpacity={0.3}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 6, fill: colors[countryCode] }}
          />
        ))}
      </AreaChart>
    </div>
  );
};

export { EconomyAreaChart };
export default EconomyAreaChart;
