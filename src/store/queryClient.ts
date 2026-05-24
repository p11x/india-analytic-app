import { QueryClient } from '@tanstack/react-query';
import { persistQueryClient } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';

// Compression utility for large datasets
const tryCompress = (data: string): string => {
  try {
    // Use built-in compression if available, otherwise return original
    if (typeof window !== 'undefined' && ' Compression' in window) {
      // Basic UTF-16 to UTF-8 conversion for smaller size
      return encodeURIComponent(data);
    }
    return data;
  } catch {
    return data;
  }
};

const tryDecompress = (data: string): string => {
  try {
    if (data.startsWith('%') || data.startsWith('+')) {
      return decodeURIComponent(data);
    }
    return data;
  } catch {
    return data;
  }
};

// Storage utilities
export const storageUtils = {
  clearQueryCache: () => {
    if (typeof window === 'undefined') return;
    Object.keys(localStorage)
      .filter(key => key.startsWith('rq-'))
      .forEach(key => localStorage.removeItem(key));
  },

  getCacheStats: () => {
    if (typeof window === 'undefined') return { size: 0, count: 0 };
    const keys = Object.keys(localStorage).filter(k => k.startsWith('rq-'));
    let totalSize = 0;
    keys.forEach(key => {
      const value = localStorage.getItem(key);
      if (value) totalSize += value.length * 2; // UTF-16 size approximation
    });
    return {
      count: keys.length,
      size: totalSize,
      sizeKB: Math.round(totalSize / 1024)
    };
  },

  clearExpired: () => {
    if (typeof window === 'undefined') return;
    const now = Date.now();
    Object.keys(localStorage)
      .filter(key => key.startsWith('rq-'))
      .forEach(key => {
        try {
          const item = localStorage.getItem(key);
          if (item) {
            const parsed = JSON.parse(item);
            if (parsed?.date && now - parsed.date > 24 * 60 * 60 * 1000) {
              localStorage.removeItem(key);
            }
          }
        } catch {
          // Ignore parse errors
        }
      });
  }
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes garbage collection
      retry: 3,
      refetchOnWindowFocus: true,
      refetchOnMount: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

const persister = createSyncStoragePersister({
  storage: {
    getItem: (key: string): string | null => {
      try {
        const item = localStorage.getItem(key);
        return item ? tryDecompress(item) : null;
      } catch (error) {
        console.warn('Failed to read from localStorage:', error);
        return null;
      }
    },
    setItem: (key: string, value: string): void => {
      try {
        const compressed = tryCompress(value);
        // Check if we're exceeding quota (~5MB typical limit)
        if (compressed.length > 4000000) {
          console.warn('Cache entry too large, skipping persistence');
          return;
        }
        localStorage.setItem(key, compressed);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
          console.warn('localStorage quota exceeded, clearing old cache');
          storageUtils.clearExpired();
          try {
            const compressed = tryCompress(value);
            localStorage.setItem(key, compressed);
          } catch {
            console.error('Failed to persist cache after cleanup');
          }
        }
      }
    },
    removeItem: (key: string): void => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.warn('Failed to remove from localStorage:', error);
      }
    },
  },
  // @ts-expect-error TS: key type mismatch in PersisterOptions
  key: (key: readonly unknown[]): string => {
    return `rq-${key.join('.')}`;
  },
  throttle: 1000, // debounce writes
  serialize: (data: unknown): string => {
    try {
      const serialized = JSON.stringify({
        ...(data as Record<string, unknown>),
        date: Date.now(), // Add timestamp for expiration
      });
      return serialized;
    } catch {
      return '{}';
    }
  },
  // @ts-expect-error PersistedClient type mismatch in newer @tanstack versions
  deserialize: (data: string): Record<string, unknown> => {
    try {
      const parsed = JSON.parse(data);
      // Remove metadata
       const { date: _, ...rest } = parsed;
      return rest;
    } catch {
      return {};
    }
  },
});

persistQueryClient({
  queryClient: queryClient as any,
  persister: persister as any,
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
  buster: null, // Use default buster (timestamp)
});

export default queryClient;
