import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createJSONStorage } from 'zustand/middleware';

// Annotation shape used across the chart store
export interface Annotation {
  id: string;
  type: 'line' | 'region' | 'text' | 'event';
  xValue: number | string;
  yValue?: number;
  label: string;
  color: string;
  persistent: boolean;
  userId?: string;
}

export interface ChartState {
  // Chart type configuration
  chartType: 'line' | 'bar' | 'area' | 'scatter' | 'radar' | 'heatmap' | 'sankey' | 'treemap';
  chartVariant: 'standard' | 'stacked' | 'grouped' | 'percent' | null;

  // Zoom & pan state
  zoomState: {
    enabled: boolean;
    startIndex?: number;
    endIndex?: number;
    xDomain?: [number, number];
    yDomain?: [number, number];
  };

  // Cross-filtering
  crossFilterActive: boolean;
  crossFilterSeries: string[]; // which series are currently filtered/visible

  // Hover/tooltip state
  hoveredSeries: string | null; // indicator name or country code
  hoveredPoint: { year: number; value: number; country?: string; indicator?: string } | null;
  tooltipPosition: { x: number; y: number } | null;

  // Annotations
  annotations: Annotation[];
  annotationMode: boolean; // whether user is currently adding annotation

  // Series styling
  seriesColors: Record<string, string>; // map: seriesName → color code
  seriesVisibility: Record<string, boolean>; // toggle individual series

  // Chart interactions
  selectedPoints: Array<{ country: string; indicator: string; year: number }>;
  brushSelection: { startYear: number; endYear: number } | null;

  // Export state
  lastExportedImage: string | null; // dataURL
  exportFormat: 'png' | 'svg' | 'csv' | 'xlsx';
}

const defaultState: ChartState = {
  chartType: 'line',
  chartVariant: null,
  zoomState: { enabled: false },
  crossFilterActive: false,
  crossFilterSeries: [],
  hoveredSeries: null,
  hoveredPoint: null,
  tooltipPosition: null,
  annotations: [],
  annotationMode: false,
  seriesColors: {
    'India': '#a855f7',
    'USA': '#3b82f6',
    'China': '#ef4444',
    'Germany': '#10b981',
    'Japan': '#f59e0b',
    'United Kingdom': '#ec4899',
  },
  seriesVisibility: {},
  selectedPoints: [],
  brushSelection: null,
  lastExportedImage: null,
  exportFormat: 'png',
};

export const useChartStore = create<ChartState>()(
  devtools(
    persist(
      (set) => ({
        ...defaultState,

        // Chart type configuration
        setChartType: (type: ChartState['chartType']) => set({ chartType: type }),
        setChartVariant: (variant: ChartState['chartVariant']) => set({ chartVariant: variant }),

        // Zoom & pan state
        setZoomEnabled: (enabled: boolean) => set((state) => ({
          zoomState: { ...state.zoomState, enabled }
        })),
        setZoomDomain: (domain: [number, number]) => set((state) => ({
          zoomState: { ...state.zoomState, xDomain: domain }
        })),
        resetZoom: () => set({
          zoomState: { enabled: false, startIndex: undefined, endIndex: undefined, xDomain: undefined, yDomain: undefined }
        }),

        // Cross-filtering
        setCrossFilterActive: (active: boolean) => set({ crossFilterActive: active }),
        setCrossFilterSeries: (series: string[]) => set({ crossFilterSeries: series }),

        // Hover/tooltip state
        setHoveredSeries: (series: string | null) => set({ hoveredSeries: series }),
        setHoveredPoint: (point: { year: number; value: number; country?: string; indicator?: string } | null) => set({ hoveredPoint: point }),
        setTooltipPosition: (pos: { x: number; y: number } | null) => set({ tooltipPosition: pos }),

        // Annotations
        addAnnotation: (annotation: Annotation) => set((state) => ({
          annotations: [...state.annotations, annotation]
        })),
        removeAnnotation: (id: string) => set((state) => ({
          annotations: state.annotations.filter(ann => ann.id !== id)
        })),
        updateAnnotation: (id: string, updates: Partial<Annotation>) => set((state) => ({
          annotations: state.annotations.map(ann =>
            ann.id === id ? { ...ann, ...updates } : ann
          )
        })),
        setAnnotationMode: (mode: boolean) => set({ annotationMode: mode }),

        // Series styling
        setSeriesColor: (series: string, color: string) => set((state) => ({
          seriesColors: { ...state.seriesColors, [series]: color }
        })),
        setSeriesVisibility: (series: string, visible: boolean) => set((state) => ({
          seriesVisibility: { ...state.seriesVisibility, [series]: visible }
        })),
        toggleSeriesVisibility: (series: string) => set((state) => ({
          seriesVisibility: {
            ...state.seriesVisibility,
            [series]: !state.seriesVisibility[series]
          }
        })),

        // Chart interactions
        addSelectedPoint: (point: { country: string; indicator: string; year: number }) => set((state) => ({
          selectedPoints: [...state.selectedPoints, point]
        })),
        clearSelectedPoints: () => set({ selectedPoints: [] }),
        setBrushSelection: (selection: { startYear: number; endYear: number } | null) => set({ brushSelection: selection }),

        // Export state
        setExportFormat: (format: 'png' | 'svg' | 'csv' | 'xlsx') => set({ exportFormat: format }),
        setLastExportedImage: (dataUrl: string | null) => set({ lastExportedImage: dataUrl }),
      }),
      {
        name: 'india-analytics-chart',
        partialize: (state) => {
          const { hoveredSeries, hoveredPoint, tooltipPosition, lastExportedImage, ...rest } = state;
          return rest;
        },
      }
    ),
    { name: 'ChartStore' }
  )
);

// Selectors/Computed
export const getVisibleSeries = () => {
  const { seriesVisibility } = useChartStore.getState();
  // If no visibility settings, all series are visible
  if (Object.keys(seriesVisibility).length === 0) {
    // We don't have the full series list here, but in practice this would be passed in
    // For now, returning empty array - components should handle default visibility
    return [];
  }
  return Object.entries(seriesVisibility)
    .filter(([, visible]) => visible)
    .map(([series]) => series);
};

export const getEffectiveZoomDomain = () => {
  const { zoomState } = useChartStore.getState();
  return zoomState.xDomain;
};

export const getAnnotationsForSeries = (series: string) => {
  const { annotations } = useChartStore.getState();
  return annotations.filter(ann => 
    // Assuming annotations have a way to associate with series
    // This would need to be adjusted based on actual annotation structure
    ann.label.includes(series) || 
    (ann.userId && ann.userId.includes(series))
  );
};

export const getActiveAnnotationCount = () => {
  const { annotations } = useChartStore.getState();
  return annotations.filter(ann => ann.persistent).length;
};