import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { GaugeChart } from 'echarts/charts';
import {
  LegendComponent,
  TitleComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  GaugeChart,
  LegendComponent,
  TitleComponent,
  CanvasRenderer,
]);

// Props interface for V13GaugeChart component
export interface V13GaugeChartProps {
  /**
   * Data for the gauges with name, value, and optional color
   */
  data: Array<{
    name: string;
    value: number;
    color?: string;
    min?: number;
    max?: number;
    unit?: string;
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
 * V13GaugeChart - Gauge charts for live KPI dials (Fiscal Deficit, Inflation, Unemployment) using ECharts
 *
 * @example
 * <V13GaugeChart
 *   data={[
 *     { name: 'Fiscal Deficit', value: 6.5, min: 0, max: 10, unit: '%', color: '#3b82f6' },
 *     { name: 'Inflation', value: 4.2, min: 0, max: 10, unit: '%', color: '#f59e0b' },
 *     { name: 'Unemployment', value: 7.1, min: 0, max: 15, unit: '%', color: '#ef4444' },
 *   ]}
 *   title="Key Economic Indicators"
 * />
 */
const V13GaugeChart: React.FC<V13GaugeChartProps> = React.memo(({
  data,
  title = 'Key Economic Indicators',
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
    return data.map((item, index) => ({
      type: 'gauge' as const,
      name: item.name,
      startAngle: 180,
      endAngle: 0,
      min: item.min ?? 0,
      max: item.max ?? 100,
      radius: `${85 - index * 25}%`,
      center: ['50%', '55%'],
      progress: {
        show: true,
        color: item.color || ['#3b82f6', '#06b6d4'][index % 2],
      },
      pointer: { show: false },
      axisLine: {
        lineStyle: {
          width: 15,
          color: [[1, 'rgba(200, 200, 200, 0.2)']],
        },
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      title: {
        show: true,
        offsetCenter: ['0', `${-20 - index * 5}%`],
        fontSize: 11,
        color: 'var(--text-secondary)',
      },
      detail: {
        valueAnimation: animated,
        formatter: `{value}${item.unit || '%'}`,
        offsetCenter: ['0', `${5 - index * 5}%`],
        fontSize: 18,
        fontWeight: 'bold',
        color: item.color || ['#1d4ed8', '#0891b2'][index % 2],
      },
      data: [{ value: item.value, name: item.name }],
    }));
  }, [data, animated]);

  // Memoize chart options
  const chartOption = useMemo(() => {
    return {
      title: {
        text: title,
        left: 'center',
        textStyle: {
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--text-primary)',
        },
      },
      series,
      animationDuration: animated ? 1500 : 0,
      animationEasing: 'cubicOut' as any,
    };
  }, [title, animated, series]);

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

    const chartEl = chartRef.current;
    const resizeObserver = new ResizeObserver(() => {
      chartInstance.current?.resize();
    });

    resizeObserver.observe(chartEl);

    return () => {
      resizeObserver.unobserve(chartEl);
    };
  }, []);

  // Dispose instance on unmount
  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
      chartInstance.current = null;
    };
  }, []);

  // Compute aria-label for accessibility (describe first gauge)
  const firstGauge = data[0];
  const ariaLabel = useMemo(() => {
    const value = firstGauge.value;
    const min = firstGauge.min ?? 0;
    const max = firstGauge.max ?? 100;
    return `Gauge chart showing ${title || 'value'} at ${value}% (range ${min}–${max}%)`;
  }, [firstGauge, title]);

   return (
     <div>
       <div
         ref={chartRef}
         className={`v13-gauge-chart ${className}`}
         style={{ width: '100%', height: `${height}px` }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>Key economic indicators gauge values</caption>
           <thead>
             <tr>
               <th>Indicator</th>
               <th>Value</th>
               <th>Unit</th>
               <th>Range</th>
             </tr>
           </thead>
           <tbody>
             {data.map(item => (
               <tr key={item.name}>
                 <td>{item.name}</td>
                 <td>{item.value.toFixed(1)}</td>
                 <td>{item.unit || '%'}</td>
                 <td>{item.min ?? 0} – {item.max ?? 100}{item.unit || '%'}</td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
    );
  });

export default V13GaugeChart;
