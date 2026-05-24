import { Treemap, ResponsiveContainer, Tooltip } from 'recharts';

export interface TreemapItem {
  name: string;
  value: number;
  color: string;
}

export interface Props {
  title: string;
  subtitle: string;
  data: TreemapItem[];
}

export const TreemapCard = ({ title, subtitle, data }: Props) => {
  const renderCustomContent = (props: any) => {
    const { x, y, width, height, value, name, color } = props;

    if (width < 30 || height < 20) {
      return null;
    }

    return (
      <g>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={6}
          fill={color}
          fillOpacity={0.85}
        />
        <text
          x={x + 6}
          y={y + 18}
          fill="white"
          fontSize={12}
          fontWeight="bold"
        >
          {name}
        </text>
        <text
          x={x + 6}
          y={y + 34}
          fill="rgba(255,255,255,0.7)"
          fontSize={11}
        >
          {value}
        </text>
      </g>
    );
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0]?.payload;
      return (
        <div
          style={{
            background: '#0f1629',
            border: '1px solid #1e2d4a',
            borderRadius: 6,
            padding: '8px 12px',
            color: '#f1f5f9',
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 600 }}>{data.name}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)' }}>{data.value}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      style={{
        background: '#0f1629',
        border: '1px solid #1e2d4a',
        borderRadius: 14,
        padding: 20,
      }}
    >
      <div style={{ marginBottom: 4 }}>
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: '#f1f5f9',
          }}
        >
          {title}
        </span>
      </div>
      <div style={{ marginBottom: 12 }}>
        <span
          style={{
            fontSize: 11,
            color: '#64748b',
          }}
        >
          {subtitle}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <Treemap
          data={data}
          dataKey="value"
          content={renderCustomContent as any}
        >
          <Tooltip content={<CustomTooltip />} />
        </Treemap>
      </ResponsiveContainer>
    </div>
  );
};
