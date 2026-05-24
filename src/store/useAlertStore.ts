import { create } from 'zustand';
import { devtools, persist, createJSONStorage } from 'zustand/middleware';
import { CountryCode } from '../data/types';

// ============================================================================
// Types
// ============================================================================

export type ConditionOperator = '>' | '<' | '=' | '>=' | '<=' | '±%' | 'range';

export type SeverityLevel = 'info' | 'warning' | 'critical';

export type AlertStatus = 'active' | 'acknowledged' | 'dismissed';

export type NotificationChannel = 'in-app' | 'email' | 'push';

export interface Threshold {
  id: string;
  indicatorId: string;
  countryCode: CountryCode;
  operator: ConditionOperator;
  value: number;
  rangeMin?: number; // for 'range' operator
  rangeMax?: number; // for 'range' operator
  percentChange?: number; // for '±%' operator
  severity: SeverityLevel;
  enabled: boolean;
  notifyVia: NotificationChannel[];
  createdAt: string;
  lastTriggered?: string;
}

export interface TriggeredAlert {
  id: string;
  thresholdId: string;
  indicatorId: string;
  countryCode: CountryCode;
  severity: SeverityLevel;
  message: string;
  currentValue: number;
  thresholdValue: number;
  operator: ConditionOperator;
  status: AlertStatus;
  triggeredAt: string;
  acknowledgedAt?: string;
  dismissedAt?: string;
  snoozedUntil?: string;
}

export interface EconomicRelease {
  id: string;
  title: string;
  date: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  indicatorId: string;
  countryCode: CountryCode;
}

// ============================================================================
// Store
// ============================================================================

export interface AlertStoreState {
  thresholds: Threshold[];
  activeAlerts: TriggeredAlert[];
  dismissedAlerts: TriggeredAlert[];
  acknowledgedAlerts: TriggeredAlert[];
}

export interface AlertStore extends AlertStoreState {
  // Threshold actions
  addThreshold: (threshold: Omit<Threshold, 'id' | 'createdAt'>) => void;
  updateThreshold: (id: string, updates: Partial<Threshold>) => void;
  removeThreshold: (id: string) => void;
  toggleThresholdEnabled: (id: string) => void;
  
  // Alert actions
  acknowledgeAlert: (id: string) => void;
  dismissAlert: (id: string) => void;
  snoozeAlert: (id: string, hours: number) => void;
  clearAllAlerts: () => void;
  markAllRead: () => void;
  
  // Threshold checking (called from live feed)
  checkThresholds: (liveValues: Record<string, number>, timestamp: Date) => void;
  
  // Reset
  resetToDefaults: () => void;
}

const generateId = () => `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Initial thresholds for watchlist (some defaults)
const DEFAULT_THRESHOLDS: Threshold[] = [
  {
    id: 'default_1',
    indicatorId: 'gdpGrowthRate',
    countryCode: 'IND',
    operator: '<',
    value: 4.5,
    severity: 'warning',
    enabled: true,
    notifyVia: ['in-app'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'default_2',
    indicatorId: 'inflationRate',
    countryCode: 'IND',
    operator: '>',
    value: 6.5,
    severity: 'warning',
    enabled: true,
    notifyVia: ['in-app'],
    createdAt: new Date().toISOString(),
  },
];

export const useAlertStore = create<AlertStore>()(
  devtools(
    persist(
      (set, get) => ({
        thresholds: DEFAULT_THRESHOLDS,
        activeAlerts: [],
        dismissedAlerts: [],
        acknowledgedAlerts: [],

        // Threshold actions
        addThreshold: (thresholdData: Omit<Threshold, 'id' | 'createdAt'>) =>
          set((state) => ({
            thresholds: [
              ...state.thresholds,
              {
                ...thresholdData,
                id: generateId(),
                createdAt: new Date().toISOString(),
              },
            ],
          })),

        updateThreshold: (id: string, updates: Partial<Threshold>) =>
          set((state) => ({
            thresholds: state.thresholds.map((t) =>
              t.id === id ? { ...t, ...updates } : t
            ),
          })),

        removeThreshold: (id: string) =>
          set((state) => ({
            thresholds: state.thresholds.filter((t) => t.id !== id),
          })),

        toggleThresholdEnabled: (id: string) =>
          set((state) => ({
            thresholds: state.thresholds.map((t) =>
              t.id === id ? { ...t, enabled: !t.enabled } : t
            ),
          })),

        // Alert actions
        acknowledgeAlert: (id: string) =>
          set((state) => ({
            activeAlerts: state.activeAlerts.map((a) =>
              a.id === id ? { ...a, status: 'acknowledged' as const, acknowledgedAt: new Date().toISOString() } : a
            ),
            acknowledgedAlerts: [
              ...state.acknowledgedAlerts,
              state.activeAlerts.find((a) => a.id === id)!,
            ],
          })),

        dismissAlert: (id: string) =>
          set((state) => {
            const alert = state.activeAlerts.find((a) => a.id === id);
            if (!alert) return state;
            return {
              activeAlerts: state.activeAlerts.filter((a) => a.id !== id),
              dismissedAlerts: [
                ...state.dismissedAlerts,
                { ...alert, status: 'dismissed' as const, dismissedAt: new Date().toISOString() },
              ],
            };
          }),

        snoozeAlert: (id: string, hours: number) =>
          set((state) => ({
            activeAlerts: state.activeAlerts.map((a) =>
              a.id === id
                ? {
                    ...a,
                    snoozedUntil: new Date(Date.now() + hours * 60 * 60 * 1000).toISOString(),
                  }
                : a
            ),
          })),

        clearAllAlerts: () =>
          set({
            activeAlerts: [],
            dismissedAlerts: [],
            acknowledgedAlerts: [],
          }),

        markAllRead: () =>
          set((state) => ({
            acknowledgedAlerts: [
              ...state.acknowledgedAlerts,
              ...state.activeAlerts.map((a) => ({
                ...a,
                status: 'acknowledged' as const,
                acknowledgedAt: new Date().toISOString(),
              })),
            ],
            activeAlerts: [],
          })),

        // Check thresholds against live values
        checkThresholds: (liveValues: Record<string, number>, timestamp: Date) => {
          const { thresholds, activeAlerts } = get();
          const newAlerts: TriggeredAlert[] = [];

          thresholds.forEach((threshold) => {
            if (!threshold.enabled) return;

            const liveValue = liveValues[threshold.indicatorId];
            if (liveValue === undefined) return;

            // Check if this alert already exists and is active
            const existingAlert = activeAlerts.find(
              (a) => a.thresholdId === threshold.id && a.status === 'active'
            );
            if (existingAlert) return; // Already triggered

            const isTriggered = evaluateCondition(liveValue, threshold);

            if (isTriggered) {
              newAlerts.push({
                id: generateId(),
                thresholdId: threshold.id,
                indicatorId: threshold.indicatorId,
                countryCode: threshold.countryCode,
                severity: threshold.severity,
                message: `${getIndicatorName(threshold.indicatorId)} ${getConditionText(threshold.operator)} ${formatValue(threshold.value)}`,
                currentValue: liveValue,
                thresholdValue: threshold.value,
                operator: threshold.operator,
                status: 'active',
                triggeredAt: timestamp.toISOString(),
              });
            }
          });

          if (newAlerts.length > 0) {
            set((state) => ({
              activeAlerts: [...state.activeAlerts, ...newAlerts],
            }));
          }
        },

        resetToDefaults: () =>
          set({
            thresholds: DEFAULT_THRESHOLDS,
            activeAlerts: [],
            dismissedAlerts: [],
            acknowledgedAlerts: [],
          }),
      }),
      {
        name: 'india-analytics-alert-store',
        storage: createJSONStorage(() => localStorage),
      }
    ),
    {
      name: 'alert-store',
    }
  )
);

// ============================================================================
// Helper Functions
// ============================================================================

function evaluateCondition(liveValue: number, threshold: Threshold): boolean {
  switch (threshold.operator) {
    case '>':
      return liveValue > threshold.value;
    case '<':
      return liveValue < threshold.value;
    case '=':
      return Math.abs(liveValue - threshold.value) < 0.001; // tolerance for floats
    case '>=':
      return liveValue >= threshold.value;
    case '<=':
      return liveValue <= threshold.value;
    case '±%':
      if (!threshold.percentChange) return false;
      // Compare against baseline stored in threshold.value
      const percentDiff = Math.abs((liveValue - threshold.value) / threshold.value) * 100;
      return percentDiff >= threshold.percentChange;
    case 'range':
      return liveValue >= (threshold.rangeMin ?? -Infinity) && liveValue <= (threshold.rangeMax ?? Infinity);
    default:
      return false;
  }
}

function getConditionText(operator: ConditionOperator): string {
  const map: Record<ConditionOperator, string> = {
    '>': 'exceeds',
    '<': 'falls below',
    '=': 'equals',
    '>=': 'meets or exceeds',
    '<=': 'does not exceed',
    '±%': 'changes by',
    'range': 'is within',
  };
  return map[operator];
}

function formatValue(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toFixed(2);
}

function getIndicatorName(indicatorId: string): string {
  const names: Record<string, string> = {
    gdpGrowthRate: 'GDP Growth Rate',
    gdpNominal: 'GDP (nominal)',
    gdpPerCapita: 'GDP per Capita',
    ppp: 'PPP',
    fiscalDeficit: 'Fiscal Deficit',
    governmentDebt: 'Government Debt',
    inflationRate: 'Inflation Rate',
    repoRate: 'Repo Rate',
    currentAccountBalance: 'Current Account Balance',
    tradeBalance: 'Trade Balance',
    fdiInflow: 'FDI Inflow',
    fdiOutflow: 'FDI Outflow',
    exports: 'Exports',
    imports: 'Imports',
    exportComposition: 'Export Composition',
    remittances: 'Remittances',
    population: 'Population',
    urbanizationRate: 'Urbanization Rate',
    hdi: 'HDI',
    unemploymentRate: 'Unemployment Rate',
    digitalEconomyShare: 'Digital Economy Share',
    manufacturingShare: 'Manufacturing Share',
    agricultureShare: 'Agriculture Share',
    servicesShare: 'Services Share',
    inrUsd: 'INR/USD',
    stockMarketCap: 'Stock Market Cap',
    fxReserves: 'Foreign Exchange Reserves',
    externalDebt: 'External Debt',
  };
  return names[indicatorId] || indicatorId;
}
