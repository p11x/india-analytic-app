import { useCallback } from 'react';
import * as echarts from 'echarts';

/**
 * Hook to convert ECharts data coordinates to pixel coordinates.
 * Useful for positioning annotations on charts.
 */
export const useEChartsCoordinates = (
  chartRef: React.RefObject<echarts.ECharts | null>,
  containerRef: React.RefObject<HTMLDivElement | null>
) => {
  /**
   * Convert data coordinates (x, y) to pixel coordinates (left, top)
   * @param dataX - X data value (typically year)
   * @param dataY - Y data value (typically numeric value)
   * @returns Pixel coordinates { x, y } or null if conversion fails
   */
  const dataToPixel = useCallback((dataX: number, dataY: number): { x: number; y: number } | null => {
    if (!chartRef.current || !containerRef.current) {
      // Fallback: approximate based on container dimensions
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return null;

      // Default mapping: data values 0-100 map to 0-100% of container
      // This is a fallback; proper conversion needs chart instance
      return {
        x: (dataX / 2030) * rect.width, // rough year mapping
        y: rect.height - ((dataY + 10) / 20) * rect.height // rough % mapping
      };
    }

    try {
      const point = chartRef.current.convertToPixel('grid', [dataX, dataY]);
      return { x: point[0], y: point[1] };
    } catch {
      return null;
    }
  }, [chartRef, containerRef]);

  /**
   * Convert pixel coordinates to data coordinates
   * @param pixelX - Pixel X position relative to chart container
   * @param pixelY - Pixel Y position relative to chart container
   * @returns Data coordinates or null
   */
  const pixelToData = useCallback((pixelX: number, pixelY: number): [number, number] | null => {
    if (!chartRef.current) {
      // Approximate fallback
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return [pixelX, pixelY];
      return [
        ((pixelX / rect.width) * (2030 - 2000) + 2000), // year approx
        -((pixelY / rect.height) * 20 - 10) // value approx
      ];
    }

    try {
      return chartRef.current.convertFromPixel('grid', [pixelX, pixelY]) as [number, number];
    } catch {
      return null;
    }
  }, [chartRef, containerRef]);

  return { dataToPixel, pixelToData };
};

export default useEChartsCoordinates;
