import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  GridComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ECBasicOption } from 'echarts/types/dist/shared';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  LineChart,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  GridComponent,
  CanvasRenderer,
]);

export interface FanChartData {
  year: number;
  p10: number;
  p50: number;
  p90: number;
}

export interface FanChartProps {
  years: number[];
  median: number[];
  p10: number[];
  p50: number[];
  p90: number[];
  title?: string;
  yAxisUnit?: string;
  height?: number;
  animated?: boolean;
  className?: string;
  colorScheme?: 'primary' | 'comparison';
}

const V15MonteCarloFanChart: React.FC<FanChartProps> = ({
  years,
  median,
  p10,
  p50,
  p90,
  title = 'GDP Growth Forecast - Monte Carlo Simulation',
  yAxisUnit = '%',
  height = 500,
  animated = true,
  className = '',
  colorScheme = 'primary',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

if (!years?.length || !median?.length || !p10?.length || !p50?.length || !p90?.length) {
     return <ChartEmpty message="No data available" />;
   }

  const yearLabels = useMemo(() => years.map(y => y.toString()), [years]);

  const series = useMemo((): echarts.SeriesOption[] => {
    const isComparison = colorScheme === 'comparison';
    const color = isComparison ? '#ef4444' : '#a855f7';
    const rgba = isComparison ? '239, 68, 68' : '168, 85, 247';
    return [
      // P10 -> P90 area (widest band, light shading)
      {
        type: 'line',
        name: '0-10% Range',
        data: p10,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 0, opacity: 0 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: `rgba(${rgba}, 0.08)` },
              { offset: 1, color: `rgba(${rgba}, 0.02)` }
            ]
          }
        },
        stack: 'confidence',
      },
      // P50 -> P10 area (darker lower half)
      {
        type: 'line',
        name: '10-50% Range',
        data: p50,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, color: `rgba(${rgba}, 0.2)` },
        areaStyle: { color: `rgba(${rgba}, 0.12)` },
        stack: 'confidence',
      },
      // P50 boundary line
      {
        type: 'line',
        name: 'P50 Boundary',
        data: p50,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, color: `rgba(${rgba}, 0.3)`, type: 'dashed' },
        silent: true,
      },
      // P50 -> P90 area (darker upper half)
      {
        type: 'line',
        name: '50-90% Range',
        data: p90,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, color: `rgba(${rgba}, 0.2)` },
        areaStyle: { color: `rgba(${rgba}, 0.12)` },
        stack: 'confidence',
      },
      // P90 top boundary
      {
        type: 'line',
        name: '90th Percentile',
        data: p90,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, color: `rgba(${rgba}, 0.4)` },
        silent: true,
      },
      // Median (P50 central line) - thick accent line
      {
        type: 'line',
        name: 'Median Forecast (P50)',
        data: median,
        smooth: true,
        symbol: 'none',
        lineStyle: {
          width: 3,
          color: color,
          shadowColor: `rgba(${rgba}, 0.5)`,
          shadowBlur: 10,
          shadowOffsetY: 0
        },
        emphasis: { lineStyle: { width: 4 } }
      },
      // P10 bottom boundary
      {
        type: 'line',
        name: '10th Percentile',
        data: p10,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, color: `rgba(${rgba}, 0.4)` },
        silent: true,
      },
    ];
  }, [p10, p50, p90, median, colorScheme]);

   const chartOption = useMemo((): ECBasicOption => {
    const isComparison = colorScheme === 'comparison';
    const rgba = isComparison ? '239, 68, 68' : '168, 85, 247';
    const color = isComparison ? '#ef4444' : '#a855f7';
    return {
      title: {
        text: title,
        left: 'center',
        textStyle: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' } as any,
      } as any,
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: { color: 'var(--text-primary)' },
        formatter: (params: any) => {
          const p = params as { seriesName: string; value: number; dataIndex: number }[];
          const year = yearLabels[p[0]?.dataIndex || 0];
          const p10Data = p.find((s: any) => s.seriesName === '10th Percentile');
          const p50Data = p.find((s: any) => s.seriesName === 'Median Forecast (P50)');
          const p90Data = p.find((s: any) => s.seriesName === '90th Percentile');
          return `
            <div style="font-weight:600;margin-bottom:4px">Year: ${year}</div>
            <div style="display:flex;align-items:center;gap:8px;margin:3px 0">
              <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background-color:${color}"></span>
              <span>Median Forecast: <strong>${p50Data?.value.toFixed(2) || 'N/A'}${yAxisUnit}</strong></span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;margin:3px 0">
              <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background-color:rgba(${rgba},0.3)"></span>
              <span>10th-90th Range: ${p10Data?.value.toFixed(2) || 'N/A'} - ${p90Data?.value.toFixed(2) || 'N/A'}${yAxisUnit}</span>
            </div>
          `;
        },
      },
      legend: {
        data: ['Median (P50)', '10th-90th Range'],
        bottom: 0,
        textStyle: { color: 'var(--text-secondary)' },
      },
      grid: { left: '3%', right: '4%', bottom: '12%', top: '15%', containLabel: true },
      xAxis: {
        type: 'category',
        data: yearLabels,
        axisLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
        axisLabel: { color: 'var(--text-secondary)' },
      },
      yAxis: {
        type: 'value',
        name: yAxisUnit,
        nameTextStyle: { color: 'var(--text-secondary)', padding: [0, 0, 0, 20] },
        axisLine: { show: true, lineStyle: { color: 'var(--border-color, #e2e8f0)' } },
        axisLabel: { color: 'var(--text-secondary)', formatter: `{value}${yAxisUnit}` },
        splitLine: { lineStyle: { color: 'var(--border-color, #e2e8f0)', type: 'dashed', opacity: 0.5 } },
      },
      series,
      animationDuration: animated ? 1500 : 0,
      animationEasing: 'cubicOut' as any as any,
    };
  }, [title, yAxisUnit, animated, yearLabels, series, colorScheme]);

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

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    return `Fan chart showing Monte Carlo simulation projections with 90% confidence interval for ${title || 'economic indicator'}`;
  }, [title]);

   return (
     <div>
       <div
         ref={chartRef}
         className={`v15-monte-carlo-chart ${className}`}
         style={{ width: '100%', height: `${height}px` }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>Monte Carlo forecast projections (percentiles)</caption>
           <thead>
             <tr>
               <th>Year</th>
               <th>10th Percentile</th>
               <th>50th Percentile (Median)</th>
               <th>90th Percentile</th>
               <th>Range (10th – 90th)</th>
             </tr>
           </thead>
           <tbody>
             {years.map((year, idx) => (
               <tr key={year}>
                 <td>{year}</td>
                 <td>{p10[idx]?.toFixed(2) ?? '—'}{yAxisUnit}</td>
                 <td>{p50[idx]?.toFixed(2) ?? '—'}{yAxisUnit}</td>
                 <td>{p90[idx]?.toFixed(2) ?? '—'}{yAxisUnit}</td>
                 <td>{p10[idx]?.toFixed(2) ?? '—'} – {p90[idx]?.toFixed(2) ?? '—'}{yAxisUnit}</td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default React.memo(V15MonteCarloFanChart);