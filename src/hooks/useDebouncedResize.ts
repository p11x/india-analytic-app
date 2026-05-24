import { useCallback, useRef, useEffect } from 'react';
import debounce from 'lodash.debounce';

/**
 * Custom hook for debounced window resize handling.
 * Provides a stable callback that triggers chart.resize() after resize events settle.
 *
 * @param callback - Function to call on resize (typically chartRef.current?.resize())
 * @param delay - Debounce delay in ms (default 250)
 */
export const useDebouncedResize = (callback: () => void, delay: number = 250) => {
  const callbackRef = useRef(callback);

  // Keep ref updated with latest callback
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Create stable debounced callback
  const debouncedCallback = useCallback(
    debounce(() => {
      callbackRef.current();
    }, delay),
    [delay]
  );

  // Set up event listener with cleanup
  useEffect(() => {
    window.addEventListener('resize', debouncedCallback);
    return () => {
      debouncedCallback.cancel();
      window.removeEventListener('resize', debouncedCallback);
    };
  }, [debouncedCallback]);
};
