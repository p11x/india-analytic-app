import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { createJSONStorage } from 'zustand/middleware';

export interface UIState {
  // Navigation
  sidebarCollapsed: boolean;
  activeNav: string;
  activePage: string;
  
  // Modal & drawer states
  modalOpen: boolean;
  modalType: 'drilldown' | 'settings' | 'report' | 'alert' | null;
  modalContent: React.ReactNode | null;
  
  drawerOpen: boolean;
  drawerMode: 'comparison' | 'filters' | 'annotations' | 'settings' | null;
  
  // Theme
  theme: 'dark' | 'light' | 'system';
  colorScheme: 'purple' | 'blue' | 'green' | 'amber';
  
  // Layout preferences
  chartLayout: 'grid' | 'freeform' | 'focus';
  kpiRowVisible: boolean;
  tablePosition: 'bottom' | 'sidebar' | 'hidden';
  
  // Loading states
  isPageLoading: boolean;
  isLoadingIndicators: Record<string, boolean>;
  
  // Notifications
  toastQueue: Array<{
    id: string;
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    duration?: number;
  }>;
  
  // Tooltip state (global)
  globalTooltip: { visible: boolean; content: React.ReactNode; x: number; y: number } | null;
}

export interface UIStore extends UIState {
  // Navigation
  toggleSidebar: () => void;
  setActiveNav: (navId: string) => void;
  setActivePage: (page: string) => void;
  
  // Modal
  openModal: (type: 'drilldown' | 'settings' | 'report' | 'alert', content?: React.ReactNode) => void;
  closeModal: () => void;
  
  // Drawer
  openDrawer: (mode: 'comparison' | 'filters' | 'annotations' | 'settings') => void;
  closeDrawer: () => void;
  
  // Theme
  setTheme: (theme: 'dark' | 'light' | 'system') => void;
  setColorScheme: (scheme: 'purple' | 'blue' | 'green' | 'amber') => void;
  
  // Layout
  setChartLayout: (layout: 'grid' | 'freeform' | 'focus') => void;
  toggleKPIRow: (visible?: boolean) => void;
  setTablePosition: (position: 'bottom' | 'sidebar' | 'hidden') => void;
  
  // Loading
  setPageLoading: (loading: boolean) => void;
  setIndicatorLoading: (key: string, loading: boolean) => void;
  
  // Toasts
  addToast: (toast: {
    type: 'info' | 'success' | 'warning' | 'error';
    message: string;
    duration?: number;
  }) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  
  // Tooltip
  showGlobalTooltip: (content: React.ReactNode, x: number, y: number) => void;
  hideGlobalTooltip: () => void;
  
  // Selectors
  getThemeClass: () => string;
  getAccentColor: () => string;
  getLayoutGridCols: () => number;
}

const defaultState: UIState = {
  sidebarCollapsed: false,
  activeNav: '',
  activePage: '/overview/dashboard',
  modalOpen: false,
  modalType: null,
  modalContent: null,
  drawerOpen: false,
  drawerMode: null,
  theme: 'dark',
  colorScheme: 'purple',
  chartLayout: 'grid',
  kpiRowVisible: true,
  tablePosition: 'bottom',
  isPageLoading: false,
  isLoadingIndicators: {},
  toastQueue: [],
  globalTooltip: null,
};

export const useUIStore = create<UIStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...defaultState,

        // Navigation
        toggleSidebar: () =>
          set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
        setActiveNav: (navId) => set({ activeNav: navId }),
        setActivePage: (page) => set({ activePage: page }),

        // Modal
        openModal: (type, content = null) =>
          set({ modalOpen: true, modalType: type, modalContent: content }),
        closeModal: () =>
          set({ modalOpen: false, modalType: null, modalContent: null }),

        // Drawer
        openDrawer: (mode) => set({ drawerOpen: true, drawerMode: mode }),
        closeDrawer: () => set({ drawerOpen: false, drawerMode: null }),

        // Theme
        setTheme: (theme) => set({ theme }),
        setColorScheme: (colorScheme) => set({ colorScheme }),

        // Layout
        setChartLayout: (chartLayout) => set({ chartLayout }),
        toggleKPIRow: (visible) =>
          set((state) => ({
            kpiRowVisible: visible ?? !state.kpiRowVisible,
          })),
        setTablePosition: (tablePosition) => set({ tablePosition }),

        // Loading
        setPageLoading: (isPageLoading) => set({ isPageLoading }),
        setIndicatorLoading: (key, loading) =>
          set((state) => ({
            isLoadingIndicators: {
              ...state.isLoadingIndicators,
              [key]: loading,
            },
          })),

        // Toasts
        addToast: (toast) => {
          const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          set((state) => ({
            toastQueue: [...state.toastQueue, { ...toast, id }],
          }));
        },
        removeToast: (id) =>
          set((state) => ({
            toastQueue: state.toastQueue.filter((t) => t.id !== id),
          })),
        clearToasts: () => set({ toastQueue: [] }),

        // Tooltip
        showGlobalTooltip: (content, x, y) =>
          set({ globalTooltip: { visible: true, content, x, y } }),
        hideGlobalTooltip: () => set({ globalTooltip: null }),

        // Selectors
        getThemeClass: () => {
          const state = get();
          if (state.theme === 'system') {
            return window.matchMedia('(prefers-color-scheme: dark)').matches
              ? 'dark'
              : 'light';
          }
          return state.theme;
        },
        getAccentColor: () => {
          const colors: Record<UIState['colorScheme'], string> = {
            purple: 'hsl(var(--primary))',
            blue: '#2563eb',
            green: '#10b981',
            amber: '#f59e0b',
          };
          const state = get();
          return colors[state.colorScheme];
        },
        getLayoutGridCols: () => {
          const state = get();
          switch (state.chartLayout) {
            case 'grid':
              return 3;
            case 'freeform':
              return 2;
            case 'focus':
              return 1;
            default:
              return 3;
          }
        },
      }),
      {
        name: 'india-analytics-ui',
        partialize: (state) => ({
          sidebarCollapsed: state.sidebarCollapsed,
          theme: state.theme,
          colorScheme: state.colorScheme,
          chartLayout: state.chartLayout,
          kpiRowVisible: state.kpiRowVisible,
          tablePosition: state.tablePosition,
        }),
        storage: createJSONStorage(() => localStorage),
      }
    ),
    {
      name: 'UIStore',
    }
  )
);
