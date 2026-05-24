import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { BarChart } from 'echarts/charts';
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
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  GridComponent,
  CanvasRenderer,
]);

// Props interface for V14BulletChart component
export interface V14BulletChartProps {
  /**
   * Data for bullet charts containing categories and their actual, target, and ranges
   */
  data: Array<{
    name: string;
    actual: number;
    target: number;
    ranges: [number, number, number]; // [worst, average, best] or [min, median, max]
    unit?: string;
  }>;
  /**
   * Title to display above the chart
   */
  title?: string;
  /**
   * Height of the chart container in pixels (each category gets ~80px)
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
 * V14BulletChart - Bullet charts for actual vs target vs historical range using ECharts
 *
 * @example
 * <V14BulletChart
 *   data={[
 *     { name: 'GDP Growth', actual: 6.5, target: 7.0, ranges: [4.0, 6.0, 8.5], unit: '%' },
 *     { name: 'FDI Inflow', actual: 84.8, target: 100, ranges: [50, 75, 120], unit: 'B USD' },
 *     { name: 'Exports', actual: 450, target: 500, ranges: [300, 400, 600], unit: 'B USD' },
 *   ]}
 *   title="India Economic Targets vs Actuals"
 * />
 */
const V14BulletChart: React.FC<V14BulletChartProps> = ({
  data = [],
  title = 'Target vs Actual Performance',
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

if (!data?.length) {
     return <ChartEmpty message="No data available" />;
   }

   // Memoize series data
    const series = useMemo(() => {
      return data.map((item) => ({
       type: 'bar' as const,
       name: item.name,
       barGap: '-100%',
       barCategoryGap: '50%',
       data: [
         { value: item.ranges[2], itemStyle: { color: 'rgba(34, 197, 94, 0.1)' } },
         { value: item.ranges[1], itemStyle: { color: 'rgba(34, 197, 94, 0.3)' } },
         { value: item.ranges[0], itemStyle: { color: 'rgba(34, 197, 94, 0.5)' } },
         { value: item.target, itemStyle: { color: 'transparent' } },
         { value: item.actual, itemStyle: { color: item.actual >= item.target ? '#22c55e' : '#ef4444' } },
       ],
     }));
   }, [data]);

  // Memoize chart options
  const chartOption = useMemo(() => {
    const categories = data.map((item) => item.name);
    const maxValue = Math.max(...data.map((item) => Math.max(item.target, item.ranges[2])));
    const unit = data[0]?.unit || '';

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
         formatter: (params: any[]) => {
           if (!params || params.length === 0) return '';
          const axisValue = params[0]?.axisValue;
          if (axisValue === undefined) return '';
          const item = data.find((d) => d.name === String(axisValue));
          if (!item) return '';

          return `
            <div style="font-weight: 600; margin-bottom: 4px;">${axisValue}</div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: #ef4444;"></span>
              <span>Actual: <strong>${item.actual}${unit}</strong></span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: #3b82f6;"></span>
              <span>Target: <strong>${item.target}${unit}</strong></span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: #22c55e;"></span>
              <span>Range: ${item.ranges[0]} - ${item.ranges[2]}${unit}</span>
            </div>
          `;
        },
      },
      legend: { data: ['Actual', 'Target', 'Range'], bottom: 0, textStyle: { color: 'var(--text-secondary)' } },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
        axisLabel: { color: 'var(--text-secondary)', rotate: 30, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        max: maxValue * 1.1,
        axisLine: { show: true, lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
        axisLabel: { color: 'var(--text-secondary)', formatter: (value: number) => `${value}${unit}` },
        splitLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)', type: 'dashed', opacity: 0.5 } },
      },
      series,
      animationDuration: animated ? 1000 : 0,
      animationEasing: 'cubicOut' as any,
    };
  }, [data, title, animated, series]);

   // Initialize and update chart in a single effect, then handle resize
   useEffect(() => {
    if (!chartRef.current) return undefined;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }
    chartInstance.current.setOption(chartOption, { notMerge: false, lazyUpdate: true, silent: true });
    chartInstance.current.resize();
    return () => {
      // Instance disposed separately on unmount
    };
  }, [chartOption]);

  // ResizeObserver for responsive resizing
  useEffect(() => {
    if (!chartRef.current) return undefined;

    const resizeObserver = new ResizeObserver(() => {
      chartInstance.current?.resize();
    });

    resizeObserver.observe(chartRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Dispose instance on unmount
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, []);

   // Compute aria-label for accessibility (describe first bullet)
   const firstMetric = data[0];
   const ariaLabel = useMemo(() => {
     const actual = firstMetric.actual;
     const target = firstMetric.target;
     const unit = firstMetric.unit || '';
     return `Bullet chart showing ${title || 'performance metric'}: actual ${actual}${unit} vs target ${target}${unit}`;
   }, [firstMetric, title]);

   return (
     <div>
       <div
         ref={chartRef}
         className={`v14-bullet-chart ${className}`}
         style={{ width: '100%', height: `${height}px` }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>Performance metrics: actual vs target</caption>
           <thead>
             <tr>
               <th>Metric</th>
               <th>Actual</th>
               <th>Target</th>
               <th>Range (worst – best)</th>
               <th>Status</th>
             </tr>
           </thead>
           <tbody>
             {data.map(item => {
               const unit = item.unit || '';
               const status = item.actual >= item.target ? '✓ meets/exceeds' : '✗ below';
               return (
                 <tr key={item.name}>
                   <td>{item.name}</td>
                   <td>{item.actual.toLocaleString()}{unit}</td>
                   <td>{item.target.toLocaleString()}{unit}</td>
                   <td>{item.ranges[0].toLocaleString()}{unit} – {item.ranges[2].toLocaleString()}{unit}</td>
                   <td>{status}</td>
                 </tr>
               );
             })}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default V14BulletChart;
