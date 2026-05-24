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
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  BarChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  CanvasRenderer,
]);

// Props interface for V4TradeWaterfallChart component
export interface V4TradeWaterfallChartProps {
  /**
   * Categories for the waterfall chart (e.g., export/import components)
   */
  categories: string[];
  /**
   * Values for each category (positive for increases, negative for decreases)
   */
  values: number[];
  /**
   * Chart title
   */
  title?: string;
  /**
   * Y-axis unit label
   */
  yAxisUnit?: string;
  /**
   * Colors for different types of bars
   */
  colors?: {
    /** Color for positive values (increases) */
    positive: string;
    /** Color for negative values (decreases) */
    negative: string;
    /** Color for total (final) bar */
    total: string;
  };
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
 * V4TradeWaterfallChart - Waterfall chart for trade balance decomposition using ECharts
 *
 * @example
 * <V4TradeWaterfallChart
 *   categories={['Exports', 'Import Cost', 'Subsidies', 'Trade Policy', 'Transport', 'Net Balance']}
 *   values={[450, -120, 30, -50, -80, 230]}
 *   title="Trade Balance Breakdown"
 *   yAxisUnit="Billion USD"
 * />
 */
const V4TradeWaterfallChart: React.FC<V4TradeWaterfallChartProps> = React.memo(({
  categories,
  values,
  title = 'Trade Balance Decomposition',
  yAxisUnit = 'Billion USD',
  colors = {
    positive: '#16a34a',
    negative: '#ef4444',
    total: '#3b82f6',
  },
  height = 400,
  animated = true,
  className = '',
}) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

if (!values?.length || !categories?.length) {
     return <ChartEmpty message="No data available" />;
   }

    // Memoize series data calculation
    const seriesData = useMemo(() => {
      return values.map((value, index) => {
        const isLast = index === values.length - 1;
        const isFirst = index === 0;
        if (isFirst) {
          return { value, itemStyle: { color: colors.positive } };
        } else if (isLast) {
          return { value, itemStyle: { color: colors.total } };
        } else {
          return { value, itemStyle: { color: value >= 0 ? colors.positive : colors.negative } };
        }
      });
    }, [values, colors]);

  // Memoize helper series data for waterfall effect
  const helperSeriesData = useMemo(() => {
    return seriesData.map((item, index) => {
      if (index === 0) return 0;
      const isLast = index === values.length - 1;
      if (isLast) return 'total' as const;
      const prevTotal = values.slice(0, index).reduce((sum, v) => sum + v, 0);
      return prevTotal >= 0 ? prevTotal : -prevTotal;
    });
  }, [seriesData, values]);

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
        backgroundColor: 'var(--tooltip-bg, rgba(30, 30, 30, 0.9))',
        borderColor: 'var(--border-color, #e2e8f0)',
        textStyle: {
          color: 'var(--text-primary)',
        },
          formatter: (params: any[]) => {
          const items = params as Array<{ axisValue: string; value: number; seriesName: string }>;
          const item = items[0];
          const value = item?.value || 0;
          const axisValue = item?.axisValue || '';
          const absValue = Math.abs(value);
          const direction = value >= 0 ? '+' : '-';
          const isTotal = axisValue === categories[categories.length - 1];

          let tooltipContent = `<div style="font-weight: 600; margin-bottom: 6px;">${axisValue}</div>`;
          tooltipContent += `
            <div style="display: flex; justify-content: space-between; gap: 20px; margin: 4px 0;">
              <span>Change:</span>
              <span><strong style="color: ${value >= 0 ? colors.positive : colors.negative}">${direction} ${absValue.toLocaleString()} ${yAxisUnit}</strong></span>
            </div>
          `;

          if (isTotal) {
            tooltipContent += `
              <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--border-color, #e2e8f0);">
                <strong style="color: ${colors.total}">Total: ${value.toLocaleString()} ${yAxisUnit}</strong>
              </div>
            `;
          }

          return tooltipContent;
        },
      },
      legend: {
        show: false,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLine: {
          lineStyle: {
            color: 'var(--border-color, #e2e8f0)',
          },
        },
        axisLabel: {
          color: 'var(--text-secondary)',
          interval: 0,
          rotate: 45,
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
      series: [
        {
          name: 'Trade Balance',
          type: 'bar' as const,
          stack: 'balance',
          data: seriesData,
          itemStyle: {
            borderColor: 'var(--border-color, #e2e8f0)',
            borderWidth: 1,
          },
          z: 2,
          animationDuration: animated ? 1000 : 0,
          animationEasing: 'cubicOut' as any,
        },
        {
          name: 'Helper',
          type: 'bar' as const,
          stack: 'balance',
          itemStyle: {
            color: 'transparent',
            borderWidth: 0,
          },
          data: helperSeriesData,
          z: 1,
        },
      ] as echarts.SeriesOption[],
      animationDuration: animated ? 1000 : 0,
      animationEasing: 'cubicOut' as any,
    };
   }, [categories, values, title, yAxisUnit, colors, animated, seriesData, helperSeriesData]);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    const categoriesList = categories.filter(c => c !== 'Total').join(', ');
    return `Waterfall chart showing trade balance components for ${categoriesList}`;
  }, [categories, title]);

   // Initialize and update chart in a single effect, then handle resize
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

    resizeObserver.observe(chartRef.current);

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

   return (
     <div>
       <div
         ref={chartRef}
         className={`v4-trade-waterfall-chart ${className}`}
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
           <caption>Trade balance components (Billion USD)</caption>
           <thead>
             <tr>
               <th>Component</th>
               <th>Value</th>
               <th>Sign</th>
               <th>Cumulative</th>
             </tr>
           </thead>
           <tbody>
             {categories.map((cat, idx) => {
               const val = values[idx];
               const sign = val >= 0 ? '+' : '';
               const cum = values.slice(0, idx + 1).reduce((a, b) => a + b, 0);
               return (
                 <tr key={cat}>
                   <td>{cat}</td>
                   <td>{val.toLocaleString()}</td>
                   <td>{sign}{val.toLocaleString()}</td>
                   <td>{cum.toLocaleString()}</td>
                 </tr>
               );
             })}
           </tbody>
         </table>
       </div>
     </div>
    );
  });

const areEqual = (prevProps: V4TradeWaterfallChartProps, nextProps: V4TradeWaterfallChartProps) => {
  return (
    prevProps.categories === nextProps.categories &&
    prevProps.values === nextProps.values &&
    prevProps.title === nextProps.title &&
    prevProps.yAxisUnit === nextProps.yAxisUnit &&
    prevProps.colors?.positive === nextProps.colors?.positive &&
    prevProps.colors?.negative === nextProps.colors?.negative &&
    prevProps.colors?.total === nextProps.colors?.total &&
    prevProps.height === nextProps.height &&
    prevProps.animated === nextProps.animated &&
    prevProps.className === nextProps.className
  );
};

export default React.memo(V4TradeWaterfallChart, areEqual);
