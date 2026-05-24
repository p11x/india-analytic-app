// Design system tokens and formatting utilities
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

export const formatNumber = (value: number, unit?: string): string => {
  if (unit === '$') {
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}T`;
    return `$${value.toFixed(1)}B`;
  }
  if (unit === '%') return `${value.toFixed(1)}%`;
  if (unit === 'M' || unit === ' million') {
    if (value >= 1000) return `${(value / 1000).toFixed(2)}B`;
    return `${value.toFixed(0)}M`;
  }
  return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
};

export const formatPercent = (value: number): string => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
};

export const formatCompact = (value: number): string => {
  if (value >= 1e12) return `${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toFixed(1);
};

export const formatRank = (rank: number): string => `#${rank}`;

export const formatYearRange = (start: number, end: number): string =>
  `${start}–${end}`;

export const getHeatmapColor = (rank: number): string => {
  const colors = ['#10b981', '#34d399', '#fbbf24', '#f97316', '#ef4444', '#dc2626'];
  return colors[Math.min(rank - 1, colors.length - 1)];
};

export const getRankBg = (rank: number): string => {
  const colors = [
    'linear-gradient(135deg, #10b981, #059669)',
    'linear-gradient(135deg, #34d399, #10b981)',
    'linear-gradient(135deg, #fbbf24, #f59e0b)',
    'linear-gradient(135deg, #f97316, #ea580c)',
    'linear-gradient(135deg, #ef4444, #dc2626)',
    'linear-gradient(135deg, #b91c1c, #991b1b)',
  ];
  return colors[Math.min(rank - 1, colors.length - 1)];
};

export type TimeRange = Array<[number, number]> | [number, number][];
export type TimeRangeRecord = Record<string, TimeRange>;
export type SharedChartData = {
  years: number[];
  values: Record<string, number[]>;
};
export type ChartConfig = Record<string, any>;
