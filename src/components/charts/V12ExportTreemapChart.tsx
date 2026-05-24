import React, { useEffect, useRef, useMemo } from 'react';
import { use } from 'echarts/core';
import { TreemapChart } from 'echarts/charts';
import {
  TooltipComponent,
  TitleComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';
// Removed useDebouncedResize, replaced with ResizeObserver

// Register required ECharts components
use([
  TreemapChart,
  TooltipComponent,
  TitleComponent,
  CanvasRenderer,
]);

interface TreemapDataItem {
  name: string;
  value: number;
  children?: TreemapDataItem[];
}

interface V12ExportTreemapChartProps {
  width?: number | string;
  height?: number | string;
}

const V12ExportTreemapChart: React.FC<V12ExportTreemapChartProps> = ({
  width = '100%',
  height = '400px'
}) => {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  // Memoize chart options with static data
   const chartOption = useMemo(() => {
     return {
       tooltip: {
         trigger: 'item',
          formatter: (info: any) => {
            const value = info.value as number || 0;
           const treePath = info.treePathInfo as Array<{ name: string }> || [];
           const name = treePath.slice(1).map((item: { name: string }) => item.name).join(' / ');
           return `${name}<br/>Value: $${value.toFixed(2)} Billion`;
         }
       },
      series: [
        {
          type: 'treemap',
          id: 'exportsTreemap',
          width: '100%',
          height: '100%',
          roam: true,
          nodeClick: undefined,
          breadcrumb: {
            show: true,
            itemStyle: { color: '#4a90e2' }
          },
          label: { show: true, formatter: '{b}', fontSize: 12 },
          upperLabel: { show: true, height: 25 },
          itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 3 },
          levels: [
            { itemStyle: { borderColor: '#fff', borderWidth: 3, gapWidth: 5 }, upperLabel: { show: true, fontSize: 14, fontWeight: 'bold' } },
            { itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 3 } },
            { colorSaturation: [0.7, 0.3], itemStyle: { borderColor: '#fff', borderWidth: 1, gapWidth: 1 } }
          ],
          data: [
            {
              name: 'Exports Composition',
              itemStyle: { color: '#4a90e2' },
              children: [
                { name: 'Petroleum Products', value: 94.5, itemStyle: { color: '#f4a261' } },
                { name: 'Gems & Jewellery', value: 78.2, itemStyle: { color: '#e76f51' } },
                { name: 'Ready-made Garments', value: 44.6, itemStyle: { color: '#2a9d8f' } },
                { name: 'Pharmaceuticals', value: 24.4, itemStyle: { color: '#264653' } },
                {
                  name: 'Engineering Goods',
                  value: 84.6,
                  itemStyle: { color: '#e9c46a' },
                  children: [
                    { name: 'Machinery', value: 32.1, itemStyle: { color: '#f4a261' } },
                    { name: 'Transport Equipment', value: 28.9, itemStyle: { color: '#e76f51' } },
                    { name: 'Electrical Equipment', value: 23.6, itemStyle: { color: '#2a9d8f' } }
                  ]
                },
                {
                  name: 'Chemicals',
                  value: 22.3,
                  itemStyle: { color: '#e76f51' },
                  children: [
                    { name: 'Organic Chemicals', value: 12.8, itemStyle: { color: '#f4a261' } },
                    { name: 'Inorganic Chemicals', value: 9.5, itemStyle: { color: '#264653' } }
                  ]
                },
                {
                  name: 'Agricultural Products',
                  value: 52.1,
                  itemStyle: { color: '#2a9d8f' },
                  children: [
                    { name: 'Marine Products', value: 7.1, itemStyle: { color: '#e9c46a' } },
                    { name: 'Rice', value: 9.6, itemStyle: { color: '#f4a261' } },
                    { name: 'Spices', value: 4.2, itemStyle: { color: '#e76f51' } },
                    { name: 'Tea', value: 8.8, itemStyle: { color: '#264653' } }
                  ]
                }
              ]
            }
          ]
        }
      ]
     };
   }, []);

  // Compute aria-label for accessibility
  const ariaLabel = useMemo(() => {
    return 'Treemap visualization of India\'s export composition by product category';
  }, []);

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

   // Flatten treemap data into rows for accessibility table
   const flattenTreemapData = (items: Array<{ name: string; value: number; children?: TreemapDataItem[] }>): Array<{ path: string; value: number }> => {
     const result: Array<{ path: string; value: number }> = [];
     const recurse = (items: Array<{ name: string; value: number; children?: TreemapDataItem[] }>, prefix = '') => {
       items.forEach(item => {
         const fullPath = prefix ? `${prefix} / ${item.name}` : item.name;
         if (item.children && item.children.length > 0) {
           recurse(item.children, fullPath);
         } else {
           result.push({ path: fullPath, value: item.value });
         }
       });
     };
     recurse(items);
     return result;
   };

   const flatData = useMemo(() => {
      const root = chartOption.series?.[0]?.data as any || [];
     return flattenTreemapData(root);
   }, [chartOption]);

   return (
     <div>
       <div ref={chartRef} style={{ width, height }} role="img" aria-label={ariaLabel} />
       {/* Visually hidden data table for screen readers */}
       <div className="sr-only" aria-live="polite">
         <table>
           <caption>Export composition by product category (Billion USD)</caption>
           <thead>
             <tr>
               <th>Product Category</th>
               <th>Value (B USD)</th>
             </tr>
           </thead>
           <tbody>
             {flatData.map(item => (
               <tr key={item.path}>
                 <td>{item.path}</td>
                 <td>${item.value.toFixed(1)}</td>
               </tr>
             ))}
           </tbody>
         </table>
       </div>
     </div>
   );
};

export default V12ExportTreemapChart;
