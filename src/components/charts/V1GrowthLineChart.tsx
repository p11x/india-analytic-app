import React, { useEffect, useRef, useState, useMemo } from 'react';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { useEconomicData } from '../../hooks/useEconomicData';
import { useFilterStore } from '../../store/useFilterStore';
import debounce from 'lodash.debounce';
import { ChartSkeleton } from '../ui/ChartSkeleton';
import { ChartEmpty } from '../ui/ChartEmpty';
import { getCountryColor, getCountryName } from '../../data/countries';

// Register required ECharts components
use([
  LineChart,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  DataZoomComponent,
  CanvasRenderer,
]);

interface V1GrowthLineChartProps {
  width?: number | string;
  height?: number | string;
  animated?: boolean;
}

const V1GrowthLineChart: React.FC<V1GrowthLineChartProps> = ({
  width = '100%',
  height = '400px',
  animated = true
}) => {
  const chartRef = useRef<echarts.ECharts | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  const { selectedCountries, selectedYearInterval } = useFilterStore();
  const { data, isLoading, errors } = useEconomicData();

  // Parse year interval
    const [startYear, endYear] = selectedYearInterval
      ? selectedYearInterval.split('–').map(Number)
      : [2026, 2030];

  // Early return for no data
  if (!data || Object.keys(data).length === 0 || selectedCountries.length === 0) {
    return <ChartEmpty message="No data available for selected filters" variant="default" />;
  }

  // Compute aria-label for accessibility
    const ariaLabel = useMemo(() => {
      const countryNames = selectedCountries.map(c => getCountryName(c)).join(', ');
      return `Line chart showing GDP Growth Rate for ${countryNames} from ${startYear} to ${endYear}`;
    }, [selectedCountries, startYear, endYear]);

  // Memoize series data transformation
    const seriesData = useMemo(() => {
      return selectedCountries.map(country => ({
        name: getCountryName(country),
        type: 'line' as const,
        smooth: true,
        data: data?.[country]?.['GDP Growth Rate']?.map(point => [point?.year, point?.value]) ?? [],
        symbolSize: 8,
        itemStyle: {
          color: getCountryColor(country)
        },
        lineStyle: {
          width: country === 'IND' ? 3 : 2
        },
        areaStyle: {
          opacity: 0.1,
          color: getCountryColor(country)
        }
      }));
    }, [data, selectedCountries]);

// Early return for empty data
   if (!data || Object.keys(data).length === 0 || selectedCountries.length === 0) {
     return <ChartEmpty message="No data available for selected filters" variant="default" />;
   }

  // Memoize chart options
  const chartOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        },
            formatter: (params: any[]) => {
            if (!params || params.length === 0) return '';

            const year = params[0]?.axisValue ?? '';
            let html = `<div><strong>${year}</strong></div>`;

            params.forEach((param) => {
              const color = param.color ?? '#94a3b8';
              const value = param.value;
              const valueNum = Array.isArray(value) ? value[1] : value;
              const seriesName = param.seriesName ?? 'Unknown';
              html += `<div><span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${color};"></span>${seriesName}: ${typeof valueNum === 'number' ? valueNum.toFixed(2) + '%' : valueNum}</div>`;
            });

            return html;
          }
      },
       legend: {
         data: selectedCountries.map(code => getCountryName(code)),
         textStyle: {
           color: '#94a3b8'
         },
         bottom: 10
       },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i),
        axisLabel: {
          color: '#94a3b8'
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)'
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#94a3b8',
          formatter: (value: number) => `${value}%`
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.05)'
          }
        }
      },
      series: seriesData,
      animation: animated ? {
        duration: 1000,
        easing: 'cubicOut'
      } : false
    };
  }, [data, selectedCountries, selectedYearInterval, animated, startYear, endYear, seriesData]);

   // ResizeObserver-based resize handling
   useEffect(() => {
     const ro = new ResizeObserver(debounce(() => chartRef.current?.resize(), 250));
     if (containerRef.current) ro.observe(containerRef.current);
     return () => ro.disconnect();
   }, []);

  // Initialize chart
  useEffect(() => {
    if (!containerRef.current || chartRef.current) return undefined;

    chartRef.current = echarts.init(containerRef.current, undefined, {
      renderer: 'svg',
      useDirtyRect: false
    });

    setIsInitialized(true);

    return () => {
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

   // Update chart options when initialized
   useEffect(() => {
     if (!isInitialized || !chartRef.current || !selectedCountries.length) return;
      chartRef.current?.setOption(chartOption as any, { notMerge: false, lazyUpdate: true, silent: true });
   }, [isInitialized, chartOption]);

  if (isLoading) {
    return <ChartSkeleton message="Loading chart data..." />;
  }

if (errors.length > 0) {
     return <ChartEmpty message={`Error loading data: ${errors[0]}`} variant="error" onAction={() => window.location.reload()} />;
   }

if (selectedCountries.length === 0) {
     return <ChartEmpty message="No countries selected" subMessage="Please select at least one country to display data" variant="default" />;
   }

   return (
     <div>
       <div
         ref={containerRef}
         className="w-full h-full"
         style={{ width, height }}
         role="img"
         aria-label={ariaLabel}
       />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>GDP Growth Rate data by year and country</caption>
           <thead>
             <tr>
               <th>Year</th>
               {selectedCountries.map(c => (
                 <th key={c}>{getCountryName(c)} (% GDP growth)</th>
               ))}
             </tr>
           </thead>
           <tbody>
             {Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i).map(year => (
               <tr key={year}>
                 <td>{year}</td>
                 {selectedCountries.map(c => {
                   const point = data[c]?.['GDP Growth Rate']?.find(p => p.year === year);
                   return <td key={c}>{point?.value.toFixed(2) ?? '—'}</td>;
                 })}
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default React.memo(V1GrowthLineChart, (prev, next) => {
  return prev.width === next.width && prev.height === next.height && prev.animated === next.animated;
});