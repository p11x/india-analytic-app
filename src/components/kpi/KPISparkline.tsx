import React from 'react';

// Define the props interface
interface KPISparklineProps {
  data: number[]; // array of numbers for the sparkline
  width?: number; // optional width, default to 60
  height?: number; // optional height, default to 20
  color?: string; // optional color, default to 'blue-500'
}

const KPISparkline: React.FC<KPISparklineProps> = ({
  data,
  width = 60,
  height = 20,
  color = 'blue-500',
}) => {
  if (!data || data.length === 0) {
    return null; // or render a placeholder
  }

  // Normalize data to fit within the height
  const minVal = Math.min(...data);
  const maxVal = Math.max(...data);
  const range = maxVal - minVal;
  const normalized = data.map(
    (val) => ((val - minVal) / (range || 1)) * (height - 4) + 2
  ); // +2 and -4 for padding

  // Create points for the line
  const pointSpacing = width / (data.length - 1 || 1);
  const points = normalized
    .map((y, i) => `${i * pointSpacing},${height - y}`)
    .join(' ');

  return (
    <svg width={width} height={height} className="block">
      <path
        d={`M${points}`}
        fill="none"
        stroke={`var(--color-${color})`}
        strokeWidth="2"
        className="opacity-75"
      />
      {/* Optional: add a dot at the last point */}
      {data.length > 0 && (
        <circle
          cx={width - pointSpacing}
          cy={height - normalized[normalized.length - 1]}
          r={2}
          fill={`var(--color-${color})`}
        />
      )}
    </svg>
  );
};

export default KPISparkline;
export type { KPISparklineProps };