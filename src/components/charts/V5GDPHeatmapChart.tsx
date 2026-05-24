import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { HeatmapChart } from 'echarts/charts';
import {
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  HeatmapChart,
  TooltipComponent,
  GridComponent,
  VisualMapComponent,
  CanvasRenderer,
]);

// Props interface for V5GDPHeatmapChart component
export interface V5GDPHeatmapChartProps {
  /**
   * Years to display
   */
  years: number[];
  /**
   * Months of the year (1-12 or month names)
   */
  months: string[];
  /**
   * Heatmap data as a 2D array: years x months
   * Values represent GDP growth rate intensity for that period
   */
  data: number[][];
  /**
   * Chart title
   */
  title?: string;
  /**
   * Min value for color scale
   */
  minValue?: number;
  /**
   * Max value for color scale
   */
  maxValue?: number;
  /**
   * Color range (low to high)
   */
  colorRange?: [string, string];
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
 * V5GDPHeatmapChart - Heatmap calendar for annual GDP growth rate intensity using ECharts
 *
 * @example
 * <V5GDPHeatmapChart
 *   years={[2026, 2027, 2028, 2029, 2030]}
 *   months={['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']}
 *   data={[
 *     [6.2, 6.5, 6.8, 7.1, 7.0, 6.9, 6.7, 6.5, 6.3, 6.4, 6.6, 6.5],
 *     [7.0, 7.2, 7.5, 7.8, 7.6, 7.4, 7.2, 7.0, 6.8, 6.9, 7.1, 7.0],
 *     [7.5, 7.7, 7.9, 8.1, 7.8, 7.7, 7.5, 7.3, 7.1, 7.2, 7.4, 7.3],
 *     [8.0, 8.1, 8.2, 8.3, 8.1, 8.0, 7.9, 7.8, 7.6, 7.7, 7.9, 7.8],
 *     [8.2, 8.3, 8.4, 8.5, 8.2, 8.1, 8.0, 7.9, 7.8, 7.9, 8.1, 8.0],
 *   ]}
 *   title="Annual GDP Growth Rate Intensity Heatmap"
 *   minValue={6}
 *   maxValue={9}
/>
*/
const V5GDPHeatmapChart: React.FC<V5GDPHeatmapChartProps> = ({
  years = [],
  months = [],
  data = [],
  title = 'Heatmap Chart',
  minValue,
  maxValue,
  colorRange = ['#1e3a8a', '#f59e0b'],
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  if (!data?.length || !years?.length || !months?.length) {
    return <ChartEmpty message="No data available" />;
  }

  // Memoize heatmap data transformation
  const heatmapData = useMemo(() => {
    const result: number[][] = [];
    const yearCount = years.length;
    const monthCount = months.length;

    for (let y = 0; y < yearCount; y++) {
      for (let m = 0; m < monthCount; m++) {
        const value = data[y]?.[m] ?? 0;
        result.push([y, m, value]);
      }
    }
    return result;
  }, [years, months, data]);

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
        position: 'top' as const,
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: {
          color: 'var(--text-primary)',
        },
        formatter: (params: unknown) => {
          const item = params as { value: number[]; name: string };
          const yearIndex = item.value[0];
          const monthIndex = item.value[1];
          const value = item.value[2];
          const year = years[yearIndex];
          const month = months[monthIndex];
          return `
            <div style="font-weight: 600; margin-bottom: 6px;">${month} ${year}</div>
            <div style="display: flex; justify-content: space-between; gap: 20px;">
              <span>Growth Rate:</span>
              <span><strong style="color: ${value >= 0 ? '#16a34a' : '#ef4444'}">${value.toFixed(2)}%</strong></span>
            </div>
          `;
        },
      },
      grid: {
        left: '0%',
        right: '3%',
        bottom: '12%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category' as const,
        data: years.map(String),
        splitArea: { show: true },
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
        type: 'category' as const,
        data: months,
        splitArea: { show: true },
        axisLine: {
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
          },
        },
        axisLabel: {
          color: 'var(--text-secondary)',
        },
      },
      visualMap: {
        min: minValue,
        max: maxValue,
        calculable: true,
        orient: 'horizontal' as const,
        left: 'center',
        bottom: 0,
        inRange: {
          color: [colorRange[0], colorRange[1]],
        },
        textStyle: {
          color: 'var(--text-secondary)',
        },
      },
      series: [
        {
          name: 'GDP Growth Rate',
          type: 'heatmap' as const,
          data: heatmapData,
          label: {
            show: false,
            fontSize: 10,
            color: 'var(--text-primary)',
          },
          itemStyle: {
            borderColor: 'rgba(255, 255, 255, 0.3)',
            borderWidth: 1,
          },
          emphasis: {
            focus: 'series',
            itemStyle: {
              borderColor: '#000',
              borderWidth: 2,
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)',
            },
          },
          animationDuration: animated ? 1000 : 0,
          animationEasing: 'cubicOut' as any,
        },
      ] as echarts.SeriesOption[],
      animationDuration: animated ? 1000 : 0,
      animationEasing: 'cubicOut' as any,
    };
   }, [years, months, title, minValue, maxValue, colorRange, animated, heatmapData]);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    const yr = years.length >= 2 ? `${years[0]}–${years[years.length - 1]}` : `${years[0] || ''}`;
    return `Heatmap calendar showing GDP Growth Rate intensity by month for ${yr}`;
  }, [years]);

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
         className={`v5-gdp-heatmap-chart ${className}`}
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
           <caption>GDP Growth Rate intensity by year and month (%)</caption>
           <thead>
             <tr>
               <th>Year</th>
               <th>Month</th>
               <th>Growth Rate (%)</th>
             </tr>
           </thead>
           <tbody>
             {years.map((year, yIdx) =>
               months.map((month, mIdx) => {
                 const value = data[yIdx]?.[mIdx] ?? 0;
                 return (
                   <tr key={`${year}-${month}`}>
                     <td>{year}</td>
                     <td>{month}</td>
                     <td>{value.toFixed(2)}%</td>
                   </tr>
                 );
               })
             )}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default React.memo(V5GDPHeatmapChart);