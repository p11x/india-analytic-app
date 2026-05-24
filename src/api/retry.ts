// src/api/retry.ts
// Retry configuration and circuit breaker utilities

export interface RetryConfig {
  retries: number;
  retryDelay: number;
  maxRetries: number;
}

/**
 * Calculate exponential backoff delay for a given retry attempt
 * Delays: 1000ms, 2000ms, 4000ms for attempts 1, 2, 3
 */
export const exponentialBackoff = (retryCount: number): number => {
  // retryCount is 0-indexed (0 = first retry)
  // Formula: baseDelay * 2^retryCount
  const baseDelay = 1000;
  return baseDelay * Math.pow(2, retryCount);
};

/**
 * Determine if an error is retryable (network errors, 5xx, 429)
 */
export const shouldRetry = (error: unknown): boolean => {
  // Non-object or non-Error are retryable (fail-safe)
  if (!(error instanceof Error)) return true;

  // Augment with possible Axios properties
  const axiosError = error as Error & {
    response?: { status: number };
    code?: string;
  };

  // Retry on HTTP 429/5xx if response present
  if (axiosError.response?.status) {
    const status = axiosError.response.status;
    return status === 429 || (status >= 500 && status < 600);
  }

  // Retry on specific network error codes
  if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ENOTFOUND' || axiosError.code === 'ECONNREFUSED') {
    return true;
  }

  // Retry on network error message patterns
  const message = axiosError.message;
  if (/(Network Error|timeout|ECONN|network)/i.test(message)) {
    return true;
  }
  if (message === 'Network Error') {
    return true;
  }

  return false;
};

/**
 * Circuit Breaker State
 */
export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

/**
 * Circuit Breaker configuration
 */
export interface CircuitBreakerConfig {
  failureThreshold: number;      // Number of failures before opening
  successThreshold?: number;     // Number of successes to close (default: 1)
  timeout: number;               // Time in ms to wait before half-open
  resetTimeout: number;          // Time in ms to reset failure count in closed state
}

export const defaultCircuitBreakerConfig: CircuitBreakerConfig = {
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000,        // 30 seconds
  resetTimeout: 60000,   // 60 seconds
};

/**
 * Circuit Breaker State Manager
 */
export class CircuitBreaker {
  private state: CircuitState = 'CLOSED';
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime = 0;
  private lastTransitionTime = 0;
  private readonly config: CircuitBreakerConfig;

  constructor(config: Partial<CircuitBreakerConfig> = {}) {
    this.config = { ...defaultCircuitBreakerConfig, ...config };
    this.lastTransitionTime = Date.now();
  }

  public getState(): CircuitState {
    // Auto-reset failure count after resetTimeout in CLOSED state
    if (this.state === 'CLOSED' && this.failureCount > 0) {
      if (Date.now() - this.lastFailureTime > this.config.resetTimeout) {
        this.failureCount = 0;
      }
    }

    // Auto-transition from OPEN to HALF_OPEN after timeout
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastTransitionTime >= this.config.timeout) {
        this.state = 'HALF_OPEN';
        this.lastTransitionTime = Date.now();
      }
    }

    return this.state;
  }

  public recordSuccess(): void {
    this.successCount++;
    this.failureCount = Math.max(0, this.failureCount - 1);

    if (this.state === 'HALF_OPEN' && this.successCount >= (this.config.successThreshold || 1)) {
      this.close();
    }

    if (this.state === 'CLOSED') {
      this.successCount = 0;
    }
  }

  public recordFailure(): void {
    this.failureCount++;
    this.successCount = 0;
    this.lastFailureTime = Date.now();

    if (this.state === 'HALF_OPEN') {
      this.open();
    } else if (this.state === 'CLOSED' && this.failureCount >= this.config.failureThreshold) {
      this.open();
    }
  }

  public async execute<T>(fn: () => Promise<T>): Promise<T> {
    const state = this.getState();

    if (state === 'OPEN') {
      throw new CircuitBreakerOpenError(
        `Circuit breaker is OPEN. Last failure: ${new Date(this.lastFailureTime).toISOString()}`
      );
    }

    if (state === 'HALF_OPEN') {
      // Only allow limited requests through in half-open state
      if (this.successCount > 0) {
        throw new CircuitBreakerHalfOpenError('Circuit breaker is HALF_OPEN. Only probe requests allowed.');
      }
    }

    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  private open(): void {
    this.state = 'OPEN';
    this.lastTransitionTime = Date.now();
  }

  private close(): void {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastTransitionTime = Date.now();
  }

  public reset(): void {
    this.state = 'CLOSED';
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = 0;
    this.lastTransitionTime = Date.now();
  }

  public getStats() {
    return {
      state: this.getState(),
      failureCount: this.failureCount,
      successCount: this.successCount,
      lastFailureTime: this.lastFailureTime,
    };
  }
}

export class CircuitBreakerOpenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CircuitBreakerOpenError';
  }
}

export class CircuitBreakerHalfOpenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CircuitBreakerHalfOpenError';
  }
}
