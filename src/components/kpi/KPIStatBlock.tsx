import React from 'react';
import KPISparkline from './KPISparkline';
import type { LiveDataIndicator } from '../../store/useLiveDataStore';

// Define the props interface
interface KPIStatBlockProps {
  label: string;
  value: string | number;
  delta: number; // percentage change, e.g., 5.2 for +5.2%
  sparklineData: number[]; // data points for the mini sparkline
  lastUpdated: string; // timestamp string, e.g., "Updated 2m ago"
  indicatorId?: LiveDataIndicator;
}

const KPIStatBlock: React.FC<KPIStatBlockProps> = ({
  label,
  value,
  delta,
  sparklineData,
  lastUpdated,
  indicatorId,
}) => {
  // Determine delta color and prefix
  const isPositive = delta >= 0;

  return (
    <div
      className={`
        rounded-lg p-4 flex flex-col h-full transition-all duration-300
      `}
      style={{
        background: 'rgba(13,13,20,0.85)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '0.5rem',
      }}
    >
      <div className="flex items-baseline mb-2">
        <span className="text-xl font-semibold text-white">{typeof value === 'number' ? value.toLocaleString() : value}</span>
      </div>
      <div className="text-sm text-[#94a3b8] flex-1">{label}</div>
      <div className="flex items-center mt-2">
        <span
          className={`font-medium text-sm mr-1 ${
            isPositive ? 'text-[#10b981]' : 'text-[#ef4444]'
          }`}
        >
          {isPositive ? '+' : ''}{delta.toFixed(1)}%
        </span>
        {/* Mini sparkline component */}
        <div className="flex-1 h-4">
          <KPISparkline data={sparklineData} color="blue-500" />
        </div>
        <span className="text-xs text-[#475569] ml-2">{lastUpdated}</span>
      </div>
    </div>
  );
};

export default React.memo(KPIStatBlock);
export type { KPIStatBlockProps };
