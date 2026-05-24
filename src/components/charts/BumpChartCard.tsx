import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ECONOMY_COLORS } from '@/lib/designSystem';

interface Props {
  title: string;
  subtitle: string;
  data: Array<Record<string, any>>;
  metric: string;
}

const economies = ['India', 'USA', 'China', 'Germany', 'Japan', 'UK'];

export const BumpChartCard = ({ title, subtitle, data, metric }: Props) => {
  return (
    <div
      style={{
        background: '#0f1629',
        border: '1px solid #1e2d4a',
        borderRadius: 14,
        padding: 20,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 16 }}>{subtitle}</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis
            dataKey="year"
            ticks={[2026, 2036, 2046, 2056, 2066, 2075]}
            tick={{ fill: '#64748b', fontSize: 10 }}
            tickLine={false}
            axisLine={{ stroke: '#1e2d4a' }}
          />
          <YAxis
            reversed
            domain={[1, 6]}
            ticks={[1, 2, 3, 4, 5, 6]}
            tickFormatter={(v) => `#${v}`}
            tick={{ fill: '#64748b', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: '#0a0e1a',
              border: '1px solid #1e2d4a',
              borderRadius: 8,
            }}
            labelStyle={{ fontWeight: 700, color: '#f1f5f9' }}
            formatter={(value: any, name: any, props: any) => [`Rank #${value}`, props.payload.year]}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
          />
          {economies.map((economy) => (
            <Line
              key={economy}
              type="monotone"
              dataKey={economy}
              stroke={ECONOMY_COLORS[economy as keyof typeof ECONOMY_COLORS]}
              strokeWidth={economy === 'India' ? 3 : 1.5}
              dot={{ r: 3, fill: ECONOMY_COLORS[economy as keyof typeof ECONOMY_COLORS], stroke: 'none' }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <div style={{ fontSize: 10, color: '#475569', textAlign: 'center', marginTop: 4 }}>
        Rank 1 (top) = best performer &middot; {metric}
      </div>
    </div>
  );
};
