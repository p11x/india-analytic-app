// API Health Monitoring System

export interface HealthStatus {
  worldBank: { status: 'healthy' | 'degraded' | 'offline'; latency: number; lastChecked: Date };
  imf: { status: 'healthy' | 'degraded' | 'offline'; latency: number; lastChecked: Date };
  overall: 'healthy' | 'degraded' | 'offline';
}

const isDev = import.meta.env?.MODE === 'development';
const WORLD_BANK_BASE_URL = isDev ? '/api/worldbank' : 'https://api.worldbank.org/v2';
const IMF_BASE_URL = isDev ? '/api/imf' : 'https://www.imf.org/external/datamapper/api/v1';

let HEALTH_CHECK_INTERVAL = 30000;
const LATENCY_THRESHOLD = 5000;

let currentHealthStatus: HealthStatus = {
  worldBank: { status: 'offline', latency: 0, lastChecked: new Date() },
  imf: { status: 'offline', latency: 0, lastChecked: new Date() },
  overall: 'offline',
};

let backoffMultiplier = 1;
let isHealthChecking = false;
let nextCheckTimer: ReturnType<typeof setTimeout> | null = null;
let fallbackTrigger = false;
let healthStatusCallback: ((status: HealthStatus) => void) | null = null;

async function measureLatency(url: string, method: 'HEAD' | 'GET' = 'HEAD'): Promise<number> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const start = performance.now();
  try {
    await fetch(url, {
      method,
      signal: controller.signal,
      headers: method === 'HEAD' ? {} : { 'Range': 'bytes=0-0' },
    });
    clearTimeout(timeout);
    const end = performance.now();
    return Math.round(end - start);
  } catch (e: unknown) {
    clearTimeout(timeout);
    if (method === 'HEAD') {
      return measureLatency(url, 'GET');
    }
    throw e;
  }
}

async function checkWorldBankHealth(): Promise<{ status: 'healthy' | 'degraded' | 'offline'; latency: number }> {
   try {
     const url = `${WORLD_BANK_BASE_URL}/country/IND/indicator/NY.GDP.MKTP.CD?format=json&per_page=1`;
     const latency = await measureLatency(url, 'GET');
     if (latency > LATENCY_THRESHOLD) {
       return { status: 'degraded', latency };
     }
     return { status: 'healthy', latency };
   } catch (_error: unknown) {
     return { status: 'offline', latency: -1 };
   }
}

async function checkIMFHealth(): Promise<{ status: 'healthy' | 'degraded' | 'offline'; latency: number }> {
   try {
     const url = `${IMF_BASE_URL}/NGDP_RPCH/IND`;
     const latency = await measureLatency(url, 'GET');
     if (latency > LATENCY_THRESHOLD) {
       return { status: 'degraded', latency };
     }
     return { status: 'healthy', latency };
   } catch (_error: unknown) {
     return { status: 'offline', latency: -1 };
   }
}

function updateOverallHealth() {
  const { worldBank, imf } = currentHealthStatus;
  if (worldBank.status === 'offline' || imf.status === 'offline') {
    currentHealthStatus.overall = 'offline';
  } else if (worldBank.status === 'degraded' || imf.status === 'degraded') {
    currentHealthStatus.overall = 'degraded';
  } else {
    currentHealthStatus.overall = 'healthy';
  }
  healthStatusCallback?.(currentHealthStatus);
  fallbackTrigger = currentHealthStatus.overall !== 'healthy';
}

async function runHealthCheck() {
  if (isHealthChecking) return;
  isHealthChecking = true;
  const [worldBank, imf] = await Promise.all([
    checkWorldBankHealth(),
    checkIMFHealth(),
  ]);
  currentHealthStatus.worldBank = { ...worldBank, lastChecked: new Date() };
  currentHealthStatus.imf = { ...imf, lastChecked: new Date() };
  updateOverallHealth();
  isHealthChecking = false;
}

function resetBackoff() {
  backoffMultiplier = 1;
}

function getFallbackTrigger() {
  return fallbackTrigger;
}

function getCurrentHealthStatus() {
  return currentHealthStatus;
}

export function monitorAPIHealth(intervalMs: number) {
  HEALTH_CHECK_INTERVAL = intervalMs;
  const run = async () => {
    await runHealthCheck();
    nextCheckTimer = setTimeout(run, HEALTH_CHECK_INTERVAL * backoffMultiplier);
    if (fallbackTrigger) backoffMultiplier = Math.min(backoffMultiplier * 2, 8);
  };
  run();
  return () => {
    if (nextCheckTimer) clearTimeout(nextCheckTimer);
  };
}

export async function checkAPIHealth() {
  await runHealthCheck();
  return currentHealthStatus;
}

export function setOnHealthStatusChange(callback: ((status: HealthStatus) => void) | null) {
  healthStatusCallback = callback;
}

export { resetBackoff, getFallbackTrigger, getCurrentHealthStatus };
