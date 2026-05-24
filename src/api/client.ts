// src/api/client.ts
// Axios client configuration with retry, circuit breaker, and logging

import axios from 'axios';
import { exponentialBackoff, shouldRetry, CircuitBreaker, CircuitBreakerOpenError, CircuitBreakerConfig, defaultCircuitBreakerConfig } from './retry';

// Augmented Axios config with our custom tracking fields
interface AugmentedRequestConfig {
  _abortController?: AbortController;
  _retryCount?: number;
  [key: string]: any;
}

// API Base URLs (use proxy in dev, direct in prod)
const isDevelopment = (import.meta as any)?.env?.MODE === 'development' || typeof process !== 'undefined' && (process as any)?.env?.NODE_ENV === 'development';
export const WORLD_BANK_BASE_URL = isDevelopment ? '/api/worldbank' : 'https://api.worldbank.org/v2';
export const IMF_BASE_URL = isDevelopment ? '/api/imf' : 'https://www.imf.org/external/datamapper/api/v1';

// Request timeout
const REQUEST_TIMEOUT = 10000;

// Max retries
const MAX_RETRIES = 3;

// Retry delays: [1000ms, 2000ms, 4000ms]
const RETRY_DELAYS = [1000, 2000, 4000];

/**
 * Log request/response in development mode with curl format
 */
const logDev = (message: string, ...args: unknown[]) => {
  if (isDevelopment) {
    console.log(`%c[API] ${message}`, 'color: #2196F3; font-weight: bold;', ...args);
  }
};

const logErrorDev = (message: string, ...args: unknown[]) => {
  if (isDevelopment) {
    console.error(`%c[API ERROR] ${message}`, 'color: #f44336; font-weight: bold;', ...args);
  }
};

/**
 * Generate cURL command from Axios request config
 */
const generateCurlCommand = (config: any): string => {
  const method = (config.method || 'GET').toUpperCase();
  const url = config.url || '';
  const headers = config.headers || {};
  const data = config.data;

  let curl = `curl -X ${method} '${config.baseURL || ''}${url}'`;

  // Add headers
  Object.entries(headers).forEach(([key, value]) => {
    if (value != null) {
      curl += ` -H '${key}: ${value}'`;
    }
  });

  // Add data for POST/PUT/PATCH
  if (data && method !== 'GET' && method !== 'HEAD') {
    const dataString = typeof data === 'string' ? data : JSON.stringify(data);
    curl += ` -d '${dataString}'`;
  }

  // Add timeout
  if (config.timeout) {
    curl += ` --max-time ${Math.floor(config.timeout / 1000)}`;
  }

  return curl;
};

/**
 * Create axios instance for a specific base URL
 */
interface CreateClientOptions {
  baseURL: string;
  apiKey?: string;
  timeout?: number;
  retryDelays?: number[];
  maxRetries?: number;
  circuitBreakerConfig?: Partial<CircuitBreakerConfig>;
}

// Circuit breaker map: one per base URL
const circuitBreakers = new Map<string, CircuitBreaker>();

const getCircuitBreaker = (baseURL: string, config?: Partial<CircuitBreakerConfig>): CircuitBreaker => {
  if (!circuitBreakers.has(baseURL)) {
    circuitBreakers.set(baseURL, new CircuitBreaker({
      ...defaultCircuitBreakerConfig,
      ...config,
    }));
  }
  return circuitBreakers.get(baseURL)!;
};

/**
 * Main function to create configured axios client
 */
export const createAxiosClient = (options: CreateClientOptions): any => {
  const {
    baseURL,
    apiKey,
    timeout = REQUEST_TIMEOUT,
    retryDelays = RETRY_DELAYS,
    maxRetries = MAX_RETRIES,
    circuitBreakerConfig,
  } = options;

  const circuitBreaker = getCircuitBreaker(baseURL, circuitBreakerConfig);

  const client = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    validateStatus: (status: number) => status >= 200 && status < 500,
  });

   /**
     * Request Interceptor
     */
  client.interceptors.request.use(
    (config: any): any => {
      // Attach API key if present
      if (apiKey && config.headers) {
        config.headers['Authorization'] = `Bearer ${apiKey}`;
      }

      // Attach abort signal for cancellation support
      if (!config.signal) {
        const controller = new AbortController();
        config.signal = controller.signal;
        (config as AugmentedRequestConfig)._abortController = controller;
      }

      // Log request in development
      if (isDevelopment) {
        const curlCommand = generateCurlCommand(config);
        logDev('→ Request:', {
          method: config.method?.toUpperCase(),
          url: config.url,
          baseURL: config.baseURL,
          curl: curlCommand,
          params: config.params,
          headers: config.headers,
        });
      }

      return config;
    },
    (error: any) => {
      logErrorDev('Request setup error', error.message);
      return Promise.reject(error);
    }
  );

  /**
   * Response Interceptor with Retry Logic
   */
  client.interceptors.response.use(
    (response: any) => {
      // Log successful response in development
      if (isDevelopment) {
        logDev('← Response:', {
          method: response.config.method?.toUpperCase(),
          url: response.config.url,
          status: response.status,
          statusText: response.statusText,
        });
      }

      // Record success in circuit breaker
      circuitBreaker.recordSuccess();

      return response;
    },
    async (error: any) => {
      const config = error.config;

      // Initialize retry count
      if (config?._retryCount === undefined) {
        config._retryCount = 0;
      }

      // Log error in development
      if (isDevelopment) {
        logErrorDev('← Error Response:', {
          method: config?.method?.toUpperCase(),
          url: config?.url,
          status: error.response?.status,
          message: error.message,
          retryCount: config._retryCount,
        });
      }

      // Check circuit breaker first
      try {
        // Circuit breaker will throw if circuit is OPEN
        circuitBreaker.getState();
      } catch (cbError) {
        if (cbError instanceof CircuitBreakerOpenError) {
          return Promise.reject(cbError);
        }
      }

      // Determine if we should retry
      const shouldRetryRequest = shouldRetry(error) && config._retryCount! < maxRetries;

      if (shouldRetryRequest) {
        config._retryCount += 1;

        // Calculate delay using exponential backoff
        const retryIndex = config._retryCount - 1;
        const delay = retryDelays[retryIndex] || exponentialBackoff(retryIndex);

        logDev(`Retrying (${config._retryCount}/${maxRetries}) in ${delay}ms...`);

        // Wait before retry
        await new Promise((resolve) => setTimeout(resolve, delay));

        // Record that we're attempting a retry
        try {
          const result = await client(config);
          // Record success in circuit breaker
          circuitBreaker.recordSuccess();
          return result;
        } catch (retryError) {
          // Record failure in circuit breaker
          circuitBreaker.recordFailure();
          return Promise.reject(retryError);
        }
      }

      // No retry - record failure in circuit breaker
      circuitBreaker.recordFailure();

      // Enhance error with context
      type EnhancedError = Error & {
        config?: any;
        code?: string;
        status?: number;
        originalError?: any;
      };
      const enhancedError = new Error(
        `API request failed: ${error.message}\n` +
        `URL: ${error.config?.baseURL || ''}${error.config?.url || ''}\n` +
        `Status: ${error.response?.status || 'N/A'}\n` +
        `Retry attempts: ${config._retryCount}`
      ) as EnhancedError;
      enhancedError.config = error.config;
      enhancedError.code = error.code;
      enhancedError.status = error.response?.status;
      enhancedError.originalError = error;

      return Promise.reject(enhancedError);
    }
  );

  return client;
};

/**
 * Pre-configured clients for World Bank and IMF APIs
 */
export const worldBankClient = createAxiosClient({
  baseURL: WORLD_BANK_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  retryDelays: RETRY_DELAYS,
  maxRetries: MAX_RETRIES,
  circuitBreakerConfig: {
    failureThreshold: 5,
    timeout: 30000,
    resetTimeout: 60000,
  },
});

export const imfClient = createAxiosClient({
  baseURL: IMF_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  retryDelays: RETRY_DELAYS,
  maxRetries: MAX_RETRIES,
  circuitBreakerConfig: {
    failureThreshold: 5,
    timeout: 30000,
    resetTimeout: 60000,
  },
});

// Default export with both clients
export default {
  worldBankClient,
  imfClient,
  createAxiosClient,
  exponentialBackoff,
  shouldRetry,
  CircuitBreaker,
};