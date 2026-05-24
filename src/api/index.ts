// Import functions for local use
import { monitorAPIHealth, checkAPIHealth, getFallbackTrigger, getCurrentHealthStatus, resetBackoff, setOnHealthStatusChange } from './health';
import { fetchWorldBankData, useWorldBankData, useCountryIndicatorsData } from './worldBank';
import { fetchIMFData, useIMFData, useCountryIMFData } from './imf';

// Re-export for external consumers
export { checkAPIHealth, monitorAPIHealth, getFallbackTrigger, getCurrentHealthStatus, resetBackoff, setOnHealthStatusChange } from './health';
export { fetchWorldBankData, useWorldBankData, useCountryIndicatorsData } from './worldBank';
export { fetchIMFData, useIMFData, useCountryIMFData } from './imf';

// Health monitoring state
let healthMonitorUnsubscribe: (() => void) | null = null;

const HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

/**
 * Initialize API health monitoring
 * Should be called once on app startup
 */
export const initializeAPIHealth = () => {
  if (healthMonitorUnsubscribe) {
    console.warn('API health monitoring already initialized');
    return;
  }
  healthMonitorUnsubscribe = monitorAPIHealth(HEALTH_CHECK_INTERVAL);
  console.log('API health monitoring initialized');
};

/**
 * Cleanup API health monitoring
 * Should be called on app unmount
 */
export const cleanupAPIHealth = () => {
  if (healthMonitorUnsubscribe) {
    healthMonitorUnsubscribe();
    healthMonitorUnsubscribe = null;
    console.log('API health monitoring cleaned up');
  }
};

/**
 * Get health monitor status
 */
export const getHealthMonitorStatus = () => {
  return {
    isInitialized: healthMonitorUnsubscribe !== null,
  };
};
