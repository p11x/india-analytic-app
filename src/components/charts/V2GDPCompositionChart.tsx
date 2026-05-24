import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';

// Register required ECharts components
use([
  LineChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  CanvasRenderer,
]);

// Props interface for V2GDPCompositionChart component
export interface V2GDPCompositionChartProps {
  /**
   * Years to display on X-axis
   */
  years: number[];
  /**
   * Series data for each GDP component (Agriculture, Industry, Services)
   * Values should be percentages that sum to ~100% for each year
   */
  series: {
    /** Component name (e.g., 'Agriculture', 'Industry', 'Services') */
    name: string;
    /** Data values for each year */
    data: number[];
    /** Color for this series */
    color: string;
  }[];
  /**
   * Chart title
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
 * V2GDPCompositionChart - Stacked area chart for GDP composition using ECharts
 *
 * @example
 * <V2GDPCompositionChart
 *   years={[2026, 2031, 2036, 2041, 2046, 2051, 2056, 2061, 2066, 2071]}
 *   series={[
 *     { name: 'Agriculture', data: [18, 16, 14, 12, 10, 8, 7, 6, 5, 4], color: '#16a34a' },
 *     { name: 'Industry', data: [25, 24, 23, 22, 21, 20, 19, 18, 17, 16], color: '#f97316' },
 *     { name: 'Services', data: [57, 60, 63, 66, 69, 72, 74, 76, 78, 80], color: '#3b82f6' },
 *   ]}
 *   title="GDP Composition by Sector"
 * />
 */
const V2GDPCompositionChart: React.FC<V2GDPCompositionChartProps> = ({
  years,
  series,
  title = 'GDP Composition by Sector',
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // Memoize echarts series data
    const echartsSeries = useMemo(() => {
      return (series || []).map((s) => ({
        name: s.name,
        type: 'line' as const,
        stack: 'total',
        areaStyle: {
          opacity: 0.8,
          color: s.color,
        },
        lineStyle: {
          width: 0,
        },
        showSymbol: false,
        data: s.data || [],
        emphasis: {
          focus: 'series',
        },
        animationDuration: animated ? 1000 : 0,
        animationEasing: 'cubicOut' as any,
      }));
    }, [series, animated]);

  // Memoize complete chart options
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
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: {
          color: 'var(--text-primary)',
        },
        formatter: (params: unknown) => {
          const axisData = (params as { axisValue: number }[])[0]?.axisValue;
          let tooltip = `<div style="font-weight: 600; margin-bottom: 6px;">Year: ${axisData}</div>`;

          let total = 0;
          (params as { seriesName: string; value: number; color: string }[]).forEach((param) => {
            total += param.value;
          });

          (params as { seriesName: string; value: number; color: string }[]).forEach((param) => {
            const percentage = ((param.value / total) * 100).toFixed(1);
            tooltip += `
              <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background-color: ${param.color};"></span>
                <span>${param.seriesName}: <strong>${param.value.toFixed(1)}%</strong> (${percentage}%)</span>
              </div>
            `;
          });

          tooltip += `<div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--border-color, #e2e8f0);"><strong>Total: ${total.toFixed(1)}%</strong></div>`;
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
        boundaryGap: false,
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
        name: '% of GDP',
        nameTextStyle: {
          color: 'var(--text-secondary)',
          padding: [0, 0, 0, 20],
        },
        min: 0,
        max: 100,
        axisLine: {
          show: true,
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
          },
        },
        axisLabel: {
          color: 'var(--text-secondary)',
          formatter: '{value}%',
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
      animationDuration: animated ? 1000 : 0,
      animationEasing: 'cubicOut' as any,
    };
  }, [years, series, title, animated, echartsSeries]);

  // Compute descriptive aria-label for accessibility
  const ariaLabel = useMemo(() => {
    const sectors = series.map(s => s.name).join(', ');
    const yr = years.length >= 2 ? `${years[0]}–${years[years.length - 1]}` : `${years[0] || 'selected years'}`;
    return `Stacked area chart showing GDP composition by sector: ${sectors} for ${yr}`;
  }, [series, years]);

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
         className={`v2-gdp-composition-chart ${className}`}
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
           <caption>GDP composition by sector (percentages)</caption>
           <thead>
             <tr>
               <th>Year</th>
               {series.map(s => (
                 <th key={s.name}>{s.name} (% of GDP)</th>
               ))}
               <th>Total (%)</th>
             </tr>
           </thead>
           <tbody>
             {years.map((year, idx) => {
               const total = series.reduce((sum, s) => sum + (s.data[idx] || 0), 0);
               return (
                 <tr key={year}>
                   <td>{year}</td>
                   {series.map(s => (
                     <td key={s.name}>{(s.data[idx] ?? 0).toFixed(1)}%</td>
                   ))}
                   <td>{total.toFixed(1)}%</td>
                 </tr>
               );
             })}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default V2GDPCompositionChart;
