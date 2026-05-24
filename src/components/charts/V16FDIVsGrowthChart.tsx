import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { BarChart, LineChart } from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  GridComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  BarChart,
  LineChart,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  GridComponent,
  CanvasRenderer,
]);

// Props interface for V16FDIVsGrowthChart component
export interface V16FDIVsGrowthChartProps {
  /**
   * Data points with year, FDI inflow, and GDP growth rate
   */
  data: Array<{
    year: number;
    fdi: number; // in Billion USD
    gdpGrowth: number; // in percentage
  }>;
  /**
   * Title to display above the chart
   */
  title?: string;
  /**
   * Height of the chart container in pixels
   */
  height?: number;
  /**
   * Whether to show animated transitions on data update
   */
  animated?: boolean;
  /**
   * Additional CSS class name
   */
  className?: string;
}

/**
 * V16FDIVsGrowthChart - Dual-axis combo chart for FDI vs GDP Growth Rate using ECharts
 *
 * @example
 * <V16FDIVsGrowthChart
 *   data={[
 *     { year: 2020, fdi: 64.4, gdpGrowth: -5.8 },
 *     { year: 2021, fdi: 82.0, gdpGrowth: 9.1 },
 *     { year: 2022, fdi: 84.8, gdpGrowth: 7.2 },
 *     { year: 2023, fdi: 70.5, gdpGrowth: 6.5 },
 *   ]}
 *   title="FDI Inflows vs GDP Growth Rate"
 * />
 */
const V16FDIVsGrowthChart: React.FC<V16FDIVsGrowthChartProps> = ({
  data,
  title = 'FDI Inflows vs GDP Growth Rate',
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  if (!data?.length) {
    return <ChartEmpty message="No data available" />;
  }

  // Memoize derived arrays
  const years = useMemo(() => data.map((item) => item.year.toString()), [data]);
  const fdiValues = useMemo(() => data.map((item) => item.fdi), [data]);
  const gdpValues = useMemo(() => data.map((item) => item.gdpGrowth), [data]);

  // Memoize max FDI
  const maxFDI = useMemo(() => Math.max(...fdiValues) * 1.1, [fdiValues]);

  // Memoize series
  const series = useMemo(() => [
    {
      name: 'FDI Inflow',
      type: 'bar' as const,
      data: fdiValues,
      barWidth: '40%',
      itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
    },
    {
      name: 'GDP Growth',
      type: 'line' as const,
      yAxisIndex: 1,
      data: gdpValues,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3, color: '#10b981' },
      itemStyle: { color: '#10b981', borderWidth: 2, borderColor: '#fff' },
    },
  ], [fdiValues, gdpValues]);

  // Memoize chart options
  const chartOption = useMemo(() => {
    return {
      title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' },
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: { color: 'var(--text-primary)' },
        axisPointer: { type: 'cross', crossStyle: { color: 'var(--border-color, #e2e8f0)' } },
        formatter: (params: unknown) => {
          if (!params || !Array.isArray(params)) return '';
          const p = params as { seriesName: string; value: number; dataIndex: number }[];
          const year = years[p[0]?.dataIndex || 0];
          const fdiData = p.find((s) => s.seriesName === 'FDI Inflow');
          const gdpData = p.find((s) => s.seriesName === 'GDP Growth');

          return `
            <div style="font-weight: 600; margin-bottom: 4px;">Year: ${year}</div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: #3b82f6;"></span>
              <span>FDI Inflow: <strong>${fdiData?.value.toFixed(1) || 'N/A'} B USD</strong></span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: #10b981;"></span>
              <span>GDP Growth: <strong>${gdpData?.value.toFixed(2) || 'N/A'}%</strong></span>
            </div>
          `;
        },
      },
      legend: { data: ['FDI Inflow', 'GDP Growth'], bottom: 0, textStyle: { color: 'var(--text-secondary)' } },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: years,
        axisLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
        axisLabel: { color: 'var(--text-secondary)' },
      },
      yAxis: [
        {
          type: 'value',
          name: 'FDI (B USD)',
          position: 'left',
          min: 0,
          max: maxFDI,
          nameTextStyle: { color: '#3b82f6', padding: [0, 0, 0, 20] },
          axisLine: { show: true, lineStyle: { color: '#3b82f6' } },
          axisLabel: { color: '#3b82f6', formatter: '{value}' },
          splitLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)', type: 'dashed', opacity: 0.5 } },
        },
        {
          type: 'value',
          name: 'Growth Rate (%)',
          position: 'right',
          min: -10,
          max: 15,
          nameTextStyle: { color: '#10b981', padding: [0, 20, 0, 0] },
          axisLine: { show: true, lineStyle: { color: '#10b981' } },
          axisLabel: { color: '#10b981', formatter: '{value}%' },
          splitLine: { show: false },
        },
      ],
      series,
      animationDuration: animated ? 1000 : 0,
      animationEasing: 'cubicOut' as any,
    };
  }, [title, animated, years, maxFDI, series]);

   // Initialize chart, set up ResizeObserver, and handle updates in a single effect
   useEffect(() => {
    if (!chartRef.current) return undefined;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }
    chartInstance.current.setOption(chartOption, { notMerge: false, lazyUpdate: true, silent: true });
    chartInstance.current.resize();

    const resizeObserver = new ResizeObserver(() => {
      chartInstance.current?.resize();
    });

    if (chartRef.current) {
      resizeObserver.observe(chartRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [chartOption]);

  // Dispose instance on unmount
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, []);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    return 'Scatter chart showing relationship between FDI inflow and GDP Growth Rate';
  }, []);

   return (
     <div>
       <div
         ref={chartRef}
         className={`v16-fdi-growth-chart ${className}`}
         style={{ width: '100%', height: `${height}px` }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>FDI inflow vs GDP Growth Rate by year</caption>
           <thead>
             <tr>
               <th>Year</th>
               <th>FDI Inflow (B USD)</th>
               <th>GDP Growth Rate (%)</th>
             </tr>
           </thead>
           <tbody>
             {data.map(item => (
               <tr key={item.year}>
                 <td>{item.year}</td>
                 <td>{item.fdi.toFixed(1)}</td>
                 <td>{item.gdpGrowth.toFixed(2)}%</td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default React.memo(V16FDIVsGrowthChart);