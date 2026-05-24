import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/globals.css';
import { registerSW } from './lib/serviceWorker';
import { queryClient } from './store/queryClient';
import { useQueryHydration } from './hooks/useQueryHydration';
import { initializeAPIHealth, cleanupAPIHealth } from './api';

// Hydration guard component
const QueryHydrationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isHydrated = useQueryHydration();

  // Prevent flash of loading state by not rendering until hydrated
  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)]">
        <div className="animate-pulse text-[var(--text-primary)]">Loading...</div>
      </div>
    );
  }

  return <>{children}</>;
};

// API Health initialization wrapper
const APIHealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    // Initialize API health monitoring on app startup
    initializeAPIHealth();

    return () => {
      // Cleanup on unmount
      cleanupAPIHealth();
    };
  }, []);

  return <>{children}</>;
};

// Global error monitoring
window.addEventListener('error', (event) => {
  console.error('[RUNTIME ERROR]', event.filename, event.lineno, event.message);
});
window.addEventListener('unhandledrejection', (event) => {
  console.error('[UNHANDLED PROMISE]', event.reason);
});

// Register service worker on app startup (production only)
// Disabled in development for faster HMR
if (import.meta.env.PROD) {
  registerSW();
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
      <QueryHydrationProvider>
        <APIHealthProvider>
          <QueryClientProvider client={queryClient}>
            <App />
          </QueryClientProvider>
        </APIHealthProvider>
      </QueryHydrationProvider>
    </BrowserRouter>
  </React.StrictMode>
);
