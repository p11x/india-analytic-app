export { default as V1GrowthLineChart } from './V1GrowthLineChart';
export { default as V2GDPCompositionChart } from './V2GDPCompositionChart';
export { default as V3FDIBarChart } from './V3FDIBarChart';
export { default as V4TradeWaterfallChart } from './V4TradeWaterfallChart';
export { default as V5GDPHeatmapChart } from './V5GDPHeatmapChart';
export { default as V6GapminderScatterChart } from './V6GapminderScatterChart';
export { default as V7RadarChart } from './V7RadarChart';
export { default as V8GDPShareDonutChart } from './V8GDPShareDonutChart';
export { default as V9TradeSankeyChart } from './V9TradeSankeyChart';
export { default as V10ExchangeRateChart } from './V10ExchangeRateChart';
export { default as V11TradeMapChart } from './V11TradeMapChart';
export { default as V12ExportTreemapChart } from './V12ExportTreemapChart';
export { default as V13GaugeChart } from './V13GaugeChart';
export { default as V14BulletChart } from './V14BulletChart';
export { default as V15MonteCarloFanChart } from './V15MonteCarloFanChart';
export { default as V16FDIVsGrowthChart } from './V16FDIVsGrowthChart';
export { default as V17TimelineChart } from './V17TimelineChart';
export { TreemapCard } from './TreemapCard';
export { BulletChartCard } from './BulletChartCard';
export { SlopeChartCard } from './SlopeChartCard';
export { CalendarHeatmapCard } from './CalendarHeatmapCard';
export { BumpChartCard } from './BumpChartCard';
export { AnimatedCounterCard } from './AnimatedCounterCard';
export { WaterfallChartCard } from './WaterfallChartCard';
export { FunnelChartCard } from './FunnelChartCard';
export { RangeBarCard } from './RangeBarCard';
export { SankeyFlowCard } from './SankeyFlowCard';
export * from './../ui/ChartEmpty';

// Maps chart type strings to components for runtime lookup
import V1GrowthLineChart from './V1GrowthLineChart';
import V2GDPCompositionChart from './V2GDPCompositionChart';
import V3FDIBarChart from './V3FDIBarChart';
import V4TradeWaterfallChart from './V4TradeWaterfallChart';
import V5GDPHeatmapChart from './V5GDPHeatmapChart';
import V6GapminderScatterChart from './V6GapminderScatterChart';
import V7RadarChart from './V7RadarChart';
import V8GDPShareDonutChart from './V8GDPShareDonutChart';
import V9TradeSankeyChart from './V9TradeSankeyChart';
import V10ExchangeRateChart from './V10ExchangeRateChart';
import V11TradeMapChart from './V11TradeMapChart';
import V12ExportTreemapChart from './V12ExportTreemapChart';
import V13GaugeChart from './V13GaugeChart';
import V14BulletChart from './V14BulletChart';
import V15MonteCarloFanChart from './V15MonteCarloFanChart';
import V16FDIVsGrowthChart from './V16FDIVsGrowthChart';
import V17TimelineChart from './V17TimelineChart';

export const Charts: Record<string, React.ComponentType<any>> = {
  V1GrowthLineChart, V2GDPCompositionChart, V3FDIBarChart,
  V4TradeWaterfallChart, V5GDPHeatmapChart, V6GapminderScatterChart,
  V7RadarChart, V8GDPShareDonutChart, V9TradeSankeyChart, V10ExchangeRateChart,
  V11TradeMapChart, V12ExportTreemapChart, V13GaugeChart, V14BulletChart,
  V15MonteCarloFanChart, V16FDIVsGrowthChart, V17TimelineChart,
};
