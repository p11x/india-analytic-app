import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { PieChart } from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  PieChart,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

interface V8GDPShareDonutChartProps {
  width?: number | string;
  height?: number | string;
  data?: Array<{ value: number; name: string }>;
  title?: string;
}

const V8GDPShareDonutChart: React.FC<V8GDPShareDonutChartProps> = ({
  width = '100%',
  height = '400px',
  data,
  title = 'GDP Share'
}) => {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // Guard: if no data or empty data, show ChartEmpty
  if (!data || data.length === 0) {
    return <ChartEmpty />;
  }

  // Memoize chart options
  const chartOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        left: 'left',
        data: data.map(d => d.name)
      },
      series: [
        {
          name: 'GDP Share',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          label: { show: false, position: 'center' },
          emphasis: { label: { show: true, fontSize: '18', fontWeight: 'bold' } },
          labelLine: { show: false },
          data: data
        }
      ]
    };
  }, [data]);

  // Initialize and update chart
  useEffect(() => {
    if (!chartRef.current || !data || data.length === 0) return undefined;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    chartInstance.current.setOption(chartOption);
    chartInstance.current.resize();

    return () => {
      // Don't dispose here - keep instance for updates
    };
  }, [chartOption, data]);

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

   // Compute aria-label for accessibility
   const ariaLabel = useMemo(() => {
     const total = data.reduce((sum, d) => sum + d.value, 0);
     const topThree = [...data]
       .sort((a, b) => b.value - a.value)
       .slice(0, 3)
       .map(d => `${d.name} (${((d.value / total) * 100).toFixed(0)}%)`)
       .join(', ');
     return `Donut chart showing ${title}: ${topThree}`;
   }, [data, title]);

   const total = data.reduce((sum, d) => sum + d.value, 0);

   return (
     <div>
       <div ref={chartRef} style={{ width, height }} role="img" aria-label={ariaLabel} />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>GDP share by country</caption>
           <thead>
             <tr>
               <th>Country</th>
               <th>Value</th>
               <th>Percentage</th>
             </tr>
           </thead>
           <tbody>
             {[...data]
               .sort((a, b) => b.value - a.value)
               .map(item => {
                 const pct = ((item.value / total) * 100).toFixed(1);
                 return (
                   <tr key={item.name}>
                     <td>{item.name}</td>
                     <td>${item.value.toLocaleString()}B</td>
                     <td>{pct}%</td>
                   </tr>
                 );
               })}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default React.memo(V8GDPShareDonutChart);