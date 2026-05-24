import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { RadarChart } from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
  TitleComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ECBasicOption } from 'echarts/types/dist/shared';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  RadarChart,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer,
]);

// Props interface for V7RadarChart component
export interface V7RadarChartProps {
  /**
   * Radar data items (competitors)
   */
  data: Array<{
    /** Competitor or entity name */
    name: string;
    /** Values for each indicator */
    value: number[];
    /** Color for this item */
    color?: string;
  }>;
  /**
   * Radar indicator definitions
   */
  indicators: Array<{
    /** Indicator name */
    name: string;
    /** Maximum value for this indicator */
    max: number;
    /** Minimum value (default 0) */
    min?: number;
  }>;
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
 * V7RadarChart - Radar/spider chart for competitiveness scorecard using ECharts
 *
 * @example
 * <V7RadarChart
 *   title="Competitiveness Scorecard"
 *   indicators={[
 *     { name: 'Technology', max: 100 },
 *     { name: 'Infrastructure', max: 100 },
 *     { name: 'Innovation', max: 100 },
 *     { name: 'Talent', max: 100 },
 *     { name: 'Market Access', max: 100 },
 *     { name: 'Business Env.', max: 100 },
 *   ]}
 *   data={[
 *     { name: 'India', value: [75, 70, 78, 82, 72, 68], color: '#f59e0b' },
 *     { name: 'China', value: [85, 80, 82, 75, 88, 72], color: '#ef4444' },
 *     { name: 'USA', value: [95, 85, 92, 80, 98, 85], color: '#3b82f6' },
 *   ]}
 * />
 */
const V7RadarChart: React.FC<V7RadarChartProps> = ({
  data = [],
  indicators = [],
  title = 'Radar Chart',
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

if (!data?.length || !indicators?.length) {
     return <ChartEmpty message="No data available" />;
   }

  // Memoize series data
  const seriesData = useMemo(() => {
    return [
      {
        name: 'Score',
        type: 'radar' as const,
        data: data.map((item) => ({
          name: item.name,
          value: item.value,
          itemStyle: { color: item.color },
          lineStyle: { width: 2 },
          areaStyle: { opacity: 0.15 },
        })),
        symbol: 'circle',
        symbolSize: 6,
        emphasis: {
          focus: 'series',
          lineStyle: { width: 3 },
          areaStyle: { opacity: 0.25 },
        },
        animationDuration: animated ? 1200 : 0,
        animationEasing: 'cubicOut' as any,
      },
    ];
  }, [data, animated]);

    // Memoize chart options
  const chartOption = useMemo((): ECBasicOption => {
    return {
      title: {
        text: title,
        left: 'center',
        textStyle: {
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--text-primary)',
        } as any,
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: { color: 'var(--text-primary)' },
        formatter: (params: any) => {
          const item = params as any;
          let tooltip = `<div style="font-weight: 600; margin-bottom: 8px;">${item.seriesName}</div>`;
          indicators.forEach((ind: any, i: number) => {
            const value = item.value[i];
            tooltip += `
              <div style="display: flex; justify-content: space-between; gap: 20px; margin: 4px 0;">
                <span>${ind.name}:</span>
                <span><strong>${value.toFixed(1)}</strong> / ${ind.max}</span>
              </div>
            `;
          });
          return tooltip;
        },
      },
      legend: {
        data: data.map((d) => d.name),
        bottom: 0,
        textStyle: { color: 'var(--text-secondary)' },
      },
      radar: {
        indicator: indicators,
        center: ['50%', '45%'],
        radius: '65%',
        axisName: { color: 'var(--text-secondary)', fontSize: 13, fontWeight: 500 },
        splitLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)', width: 1 } },
        splitArea: { show: true, areaStyle: { color: ['rgba(114, 179, 255, 0.02)', 'rgba(114, 179, 255, 0.05)'] } },
        axisLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
      },
      series: seriesData as echarts.SeriesOption[],
      animationDuration: animated ? 1200 : 0,
      animationEasing: 'cubicOut' as any as any,
    };
  }, [data, indicators, title, animated, seriesData]);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    const entities = data.map(d => d.name).join(', ');
    const inds = indicators.map(i => i.name).join(', ');
    return `Radar chart comparing ${entities} on indicators: ${inds}`;
  }, [data, indicators]);

  // Initialize and update chart
  useEffect(() => {
    if (!chartRef.current) return undefined;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    chartInstance.current.setOption(chartOption);
    chartInstance.current.resize();

    return () => {
      // Keep instance for future updates
    };
  }, [chartOption]);

  // Resize observer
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

   return (
     <div>
       <div
         ref={chartRef}
         className={`v7-radar-chart ${className}`}
         style={{ width: '100%', height: `${height}px` }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>Competitiveness scorecard by entity and indicator</caption>
           <thead>
             <tr>
               <th>Entity</th>
               {indicators.map(ind => (
                 <th key={ind.name}>{ind.name} (max {ind.max})</th>
               ))}
             </tr>
           </thead>
           <tbody>
             {data.map(item => (
               <tr key={item.name}>
                 <td>{item.name}</td>
                 {indicators.map((ind, i) => (
                   <td key={ind.name}>{item.value[i]?.toFixed(1) ?? '—'}</td>
                 ))}
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default V7RadarChart;
