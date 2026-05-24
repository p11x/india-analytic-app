import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export type LiveDataIndicator = 'gdpGrowthRate' | 'inrUsd' | 'fxReserves' | 'stockMarketCap';

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'poor';

export interface LiveDataFlashState {
  state: 'idle' | 'flashing' | 'just-flashed';
  value: number | null;
}

interface LiveDataPoint {
  value: number;
  timestamp: Date;
}

export interface LiveDataHistory {
  gdpGrowthRate: LiveDataPoint[];
  inrUsd: LiveDataPoint[];
  fxReserves: LiveDataPoint[];
  stockMarketCap: LiveDataPoint[];
}

export interface LiveDataState {
  // Live indicator values
  liveValues: Record<LiveDataIndicator, number>;
  
  // Timestamp tracking
  lastUpdate: Date | null;
  nextUpdateIn: number;
  
  // Connection state
  connected: boolean;
  connectionQuality: ConnectionQuality;
  tickCount: number;
  
  // Flash animation states per indicator
  flashStates: Record<LiveDataIndicator, LiveDataFlashState>;
  
  // Historical data for charting
  history: LiveDataHistory;
  historyLimit: number;
  
  // Actions
  setLiveValue: (indicator: LiveDataIndicator, value: number) => void;
  setLastUpdate: (date: Date) => void;
  setNextUpdateIn: (seconds: number) => void;
  decrementCountdown: () => void;
  setConnected: (connected: boolean) => void;
  setConnectionQuality: (quality: ConnectionQuality) => void;
  setFlashAnimation: (indicator: LiveDataIndicator, state: LiveDataFlashState['state']) => void;
  addHistoryPoint: (indicator: LiveDataIndicator, value: number) => void;
  tick: () => void;
  reset: () => void;
}

const INITIAL_VALUES: Record<LiveDataIndicator, number> = {
  gdpGrowthRate: 6.8,
  inrUsd: 85.42,
  fxReserves: 658000,
  stockMarketCap: 3500000,
};

const createEmptyHistory = (): LiveDataHistory => ({
  gdpGrowthRate: [],
  inrUsd: [],
  fxReserves: [],
  stockMarketCap: [],
});

const createEmptyFlashStates = (): Record<LiveDataIndicator, LiveDataFlashState> => ({
  gdpGrowthRate: { state: 'idle', value: null },
  inrUsd: { state: 'idle', value: null },
  fxReserves: { state: 'idle', value: null },
  stockMarketCap: { state: 'idle', value: null },
});

export const useLiveDataStore = create<LiveDataState>()(
  devtools(
    (set) => ({
      liveValues: INITIAL_VALUES,
      lastUpdate: null,
      nextUpdateIn: 30,
      connected: false,
      connectionQuality: 'excellent' as ConnectionQuality,
      tickCount: 0,
      flashStates: createEmptyFlashStates(),
      history: createEmptyHistory(),
      historyLimit: 50,

      setLiveValue: (indicator, value) =>
        set((state) => ({
          liveValues: {
            ...state.liveValues,
            [indicator]: value,
          },
        })),

      setLastUpdate: (date) => set({ lastUpdate: date }),

      setNextUpdateIn: (seconds) => set({ nextUpdateIn: seconds }),

      decrementCountdown: () =>
        set((state) => ({
          nextUpdateIn: Math.max(0, state.nextUpdateIn - 1),
        })),

      setConnected: (connected) => set({ connected }),

      setConnectionQuality: (connectionQuality) => set({ connectionQuality }),

      setFlashAnimation: (indicator, state) =>
        set((st) => ({
          flashStates: {
            ...st.flashStates,
            [indicator]: { state, value: st.liveValues[indicator] },
          },
        })),

      addHistoryPoint: (indicator, value) =>
        set((state) => {
          const newPoint = { value, timestamp: new Date() };
          const currentHistory = state.history[indicator];
          const updatedHistory = [...currentHistory, newPoint].slice(
            -state.historyLimit
          );
          return {
            history: {
              ...state.history,
              [indicator]: updatedHistory,
            },
          };
        }),

      tick: () =>
        set((state) => ({
          tickCount: state.tickCount + 1,
        })),

      reset: () =>
        set({
          liveValues: INITIAL_VALUES,
          lastUpdate: null,
          nextUpdateIn: 30,
          connected: false,
          connectionQuality: 'excellent',
          tickCount: 0,
          flashStates: createEmptyFlashStates(),
          history: createEmptyHistory(),
        }),
    }),
    {
      name: 'live-data-store',
    }
  )
);
