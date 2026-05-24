import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { BarChart } from 'echarts/charts';
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { EmptyState } from '../ui/EmptyState';

// Register required ECharts components
use([
  BarChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  CanvasRenderer,
]);

// Props interface for V3FDIBarChart component
export interface V3FDIBarChartProps {
  /**
   * Years to display on X-axis
   */
  years: number[];
  /**
   * FDI inflow data for each country/region
   */
  series: {
    /** Country or region name */
    name: string;
    /** Data values for each year (in billion USD) */
    data: number[];
    /** Color for this series */
    color: string;
  }[];
  /**
   * Chart title
   */
  title?: string;
  /**
   * Y-axis unit label
   */
  yAxisUnit?: string;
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
 * V3FDIBarChart - Grouped bar chart for FDI inflow comparison using ECharts
 *
 * @example
 * <V3FDIBarChart
 *   years={[2026, 2027, 2028, 2029, 2030]}
 *   series={[
 *     { name: 'India', data: [65, 72, 80, 85, 92], color: '#f59e0b' },
 *     { name: 'China', data: [139, 142, 150, 145, 140], color: '#ef4444' },
 *     { name: 'USA', data: [274, 285, 295, 305, 315], color: '#3b82f6' },
 *   ]}
 *   title="FDI Inflow Comparison"
 *   yAxisUnit="Billion USD"
 * />
 */
const V3FDIBarChart: React.FC<V3FDIBarChartProps> = ({
  years,
  series,
  title = 'FDI Inflow Comparison',
  yAxisUnit = 'Billion USD',
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  if (!series?.length || !years?.length) {
    return <EmptyState message="No data available" />;
  }

  // Memoize series data
  const echartsSeries = useMemo(() => {
    return series.map((s) => ({
      name: s.name,
      type: 'bar' as const,
      data: s.data,
      itemStyle: {
        color: s.color,
        borderRadius: [4, 4, 0, 0],
      },
      emphasis: {
        focus: 'series',
        itemStyle: {
          borderColor: '#000',
          borderWidth: 2,
        },
      },
      barMaxWidth: 50,
      animationDuration: animated ? 800 : 0,
      animationEasing: 'cubicOut' as any,
      z: 2,
    }));
   }, [series, animated]);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    const countries = series.map(s => s.name).join(', ');
    const yr = years.length >= 2 ? `${years[0]}–${years[years.length - 1]}` : `${years[0] || ''}`;
    return `Grouped bar chart showing ${title} for ${countries} from ${yr}`;
  }, [series, years, title]);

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
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow' as const,
        },
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: {
          color: 'var(--text-primary)',
        },
        formatter: (params: unknown) => {
          const axisData = (params as { axisValue: number }[])[0]?.axisValue;
          let tooltip = `<div style="font-weight: 600; margin-bottom: 6px;">Year: ${axisData}</div>`;

          (params as { seriesName: string; value: number; color: string }[])
            .sort((a, b) => b.value - a.value)
            .forEach((param) => {
              tooltip += `
                <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background-color: ${param.color};"></span>
                  <span>${param.seriesName}: <strong>${param.value.toLocaleString()} ${yAxisUnit}</strong></span>
                </div>
              `;
            });

          const total = (params as { value: number }[]).reduce((sum, p) => sum + p.value, 0);
          tooltip += `<div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--border-color, #e2e8f0); font-size: 12px; color: var(--text-secondary);"><strong>Total: ${total.toLocaleString()} ${yAxisUnit}</strong></div>`;
          return tooltip;
        },
      },
      legend: {
        data: series.map((s) => s.name),
        bottom: 0,
        textStyle: {
          color: 'var(--text-secondary)',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '12%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: years.map(String),
        axisLine: {
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
          },
        },
        axisLabel: {
          color: 'var(--text-secondary)',
        },
      },
      yAxis: {
        type: 'value',
        name: yAxisUnit,
        nameTextStyle: {
          color: 'var(--text-secondary)',
          padding: [0, 0, 0, 20],
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
          },
        },
        axisLabel: {
          color: 'var(--text-secondary)',
          formatter: `{value}`,
        },
        splitLine: {
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
            type: 'dashed',
            opacity: 0.5,
          },
        },
      },
      series: echartsSeries as echarts.SeriesOption[],
      animationDuration: animated ? 800 : 0,
      animationEasing: 'cubicOut' as any,
    };
  }, [years, series, title, yAxisUnit, animated, echartsSeries]);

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

   return (
     <div>
       <div
         ref={chartRef}
         className={`v3-fdi-bar-chart ${className}`}
         style={{
           width: '100%',
           height: `${height}px`,
         }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>FDI inflow by country and year (Billion USD)</caption>
           <thead>
             <tr>
               <th>Year</th>
               {series.map(s => (
                 <th key={s.name}>{s.name}</th>
               ))}
               <th>Total</th>
             </tr>
           </thead>
           <tbody>
             {years.map((year, idx) => {
               const total = series.reduce((sum, s) => sum + (s.data[idx] || 0), 0);
               return (
                 <tr key={year}>
                   <td>{year}</td>
                   {series.map(s => (
                     <td key={s.name}>{s.data[idx]?.toLocaleString() ?? '0'}</td>
                   ))}
                   <td>{total.toLocaleString()}</td>
                 </tr>
               );
             })}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default V3FDIBarChart;
