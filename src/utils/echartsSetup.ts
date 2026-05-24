import { use, registerTheme, registerMap } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import * as echarts from 'echarts';

// Common ECharts components used across many charts
import {
  TooltipComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  ToolboxComponent,
  DataZoomComponent,
} from 'echarts/components';

// Chart types
import {
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  RadarChart,
  CandlestickChart,
  GaugeChart,
  HeatmapChart,
  TreemapChart,
  SankeyChart,
} from 'echarts/charts';

// Register common components once
use([
  CanvasRenderer,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  ToolboxComponent,
  DataZoomComponent,
]);

// Optional: Chart-specific registration helper
export const registerChartComponents = (chartTypes: any[]) => {
  use(chartTypes);
};

// Helper to register all common + specific components at once
export const registerEChartsForCore = (additionalComponents: any[] = []) => {
  use([
    CanvasRenderer,
    TooltipComponent,
    GridComponent,
    LegendComponent,
    TitleComponent,
    VisualMapComponent,
    ToolboxComponent,
    DataZoomComponent,
    ...additionalComponents,
  ]);
};

export {
  use,
  registerTheme,
  registerMap,
  CanvasRenderer,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  VisualMapComponent,
  ToolboxComponent,
  DataZoomComponent,
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  RadarChart,
  CandlestickChart,
  GaugeChart,
  HeatmapChart,
  TreemapChart,
  SankeyChart,
};

// Export a setupECharts function for backward compatibility
export const setupECharts = () => {
  // The registration is already done when this module is imported
  // This function exists to satisfy imports that expect it
  return true;
};

