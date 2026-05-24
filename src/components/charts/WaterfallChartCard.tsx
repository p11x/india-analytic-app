import React from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';

interface WaterfallItem {
  name: string;
  value: number;
  cumulative: number;
  type: 'positive' | 'negative' | 'total';
}

interface Props {
  title: string;
  subtitle: string;
  data: WaterfallItem[];
  unit: string;
}

export const WaterfallChartCard: React.FC<Props> = ({ title, subtitle, data, unit }) => {
  const chartData = data.map((d) => {
    let base = 0;
    let value = 0;

    if (d.type === 'total') {
      base = 0;
      value = d.cumulative;
    } else if (d.value >= 0) {
      base = d.cumulative - d.value;
      value = d.value;
    } else {
      base = d.cumulative;
      value = Math.abs(d.value);
    }

    const fill =
      d.type === 'total'
        ? '#00d4ff'
        : d.value >= 0
        ? '#10b981'
        : '#ef4444';

    return {
      name: d.name,
      base,
      value,
      fill,
      actual: d.value,
    };
  });

  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: any[];
  }) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 shadow-lg">
          <p className="text-sm font-medium text-slate-100">{p.name}</p>
          <p className="text-sm" style={{ color: p.fill }}>
            {p.actual >= 0 ? '+' : ''}
            {p.actual}
            {unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, bottom: 10, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={{ stroke: '#1e2d4a' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}${unit}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.15)" />
            <Bar dataKey="base" stackId="w" fill="transparent" isAnimationActive={false} />
            <Bar dataKey="value" stackId="w" radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {chartData.map((_, i) => (
                <Cell key={`cell-${i}`} fill={chartData[i].fill} />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
