import React from 'react';

/**
 * React.lazy wrapper with automatic retry on failure.
 * Useful for handling temporary network/server issues during development.
 */
export function lazyWithRetry<
  T extends React.ComponentType<any> = React.ComponentType<any>
>(
  factory: () => Promise<{ default: T }>,
  retries = 3,
  delayMs = 1000
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    let lastError: unknown;

    for (let i = 0; i < retries; i++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        const isLastAttempt = i === retries - 1;

        if (isLastAttempt) {
          console.error(
            '[lazyWithRetry] Failed to load module after ' + retries + ' attempts:',
            err
          );
          throw err;
        }

        const waitTime = delayMs * (i + 1);
        console.warn(
          '[lazyWithRetry] Attempt ' + (i + 1) + '/' + retries + ' failed, retrying in ' + waitTime + 'ms...',
          err
        );

        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }

    throw lastError;
  });
}
