import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { CandlestickChart } from 'echarts/charts';
import {
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  GridComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
import { ChartEmpty } from '../ui/ChartEmpty';

// Register required ECharts components
use([
  CandlestickChart,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
  GridComponent,
  CanvasRenderer,
]);

interface V10ExchangeRateChartProps {
  width?: number | string;
  height?: number | string;
}

const V10ExchangeRateChart: React.FC<V10ExchangeRateChartProps> = ({
  width = '100%',
  height = '400px'
}) => {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // Generate and memoize mock OHLC data once
  const ohlcData = useMemo(() => {
    const data: [number, number, number, number, number][] = [];
    const dates: Date[] = [];
    let base = 75.0;

    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date);

      const change = (Math.random() - 0.5) * 0.5;
      base += change;
      if (base < 70) base = 70;
      if (base > 85) base = 85;

      const open = base + (Math.random() - 0.5) * 0.2;
      const close = base + (Math.random() - 0.5) * 0.2;
      const high = Math.max(open, close) + Math.random() * 0.3;
      const low = Math.min(open, close) - Math.random() * 0.3;

      data.push([date.getTime(), open, close, low, high]);
    }
    return { data, dates };
  }, []);

  // Memoize chart options
  const chartOption = useMemo(() => {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
          formatter: (params: any[]) => {
            if (!params || params.length === 0) return '';
           const date = new Date(params[0].axisValue);
           const values = params[0].value as number[];
           const [o, c, l, h] = values.slice(1);
           return `
             ${date.toDateString()}<br/>
             Open: ${o.toFixed(2)}<br/>
             Close: ${c.toFixed(2)}<br/>
             Low: ${l.toFixed(2)}<br/>
             High: ${h.toFixed(2)}
           `;
         }
      },
      legend: { data: ['INR/USD'] },
      xAxis: {
        type: 'time',
        boundaryGap: false,
        splitLine: { show: false }
      },
      yAxis: {
        scale: true,
        splitArea: { show: true }
      },
      dataZoom: [{
        type: 'inside',
        start: 50,
        end: 100
      }, {
        show: true,
        type: 'slider',
        y: '90%',
        start: 50,
        end: 100
      }],
      series: [{
        name: 'INR/USD',
        type: 'candlestick',
        data: ohlcData.data,
        itemStyle: {
          color: '#ec7945',
          color0: '#4b9cd3',
          borderColor: undefined,
          borderColor0: undefined
        }
      }]
    };
   }, [ohlcData]);

   // D1: Guard for empty data
   if (!ohlcData?.data?.length) {
     return <ChartEmpty message="No exchange rate data available" />;
   }

    // D5: ResizeObserver for responsive resizing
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

  // Descriptive aria-label for accessibility
  const ariaLabel = "Candlestick chart showing INR/USD exchange rate over the last 30 trading days";

   return (
     <div>
       <div ref={chartRef} style={{ width, height }} role="img" aria-label={ariaLabel} />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>INR/USD exchange rate - OHLC data for last 30 trading days</caption>
           <thead>
             <tr>
               <th>Date</th>
               <th>Open</th>
               <th>Close</th>
               <th>Low</th>
               <th>High</th>
             </tr>
           </thead>
           <tbody>
             {ohlcData.data.map(([timestamp, open, close, low, high], idx) => {
               const date = new Date(timestamp);
               const dateStr = date.toLocaleDateString();
               return (
                 <tr key={idx}>
                   <td>{dateStr}</td>
                   <td>{open.toFixed(2)}</td>
                   <td>{close.toFixed(2)}</td>
                   <td>{low.toFixed(2)}</td>
                   <td>{high.toFixed(2)}</td>
                 </tr>
               );
             })}
           </tbody>
         </table>
       </div>
     </div>
   );
};

 export default React.memo(V10ExchangeRateChart);