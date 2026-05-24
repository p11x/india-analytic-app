import { useEffect, useState } from 'react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  if (!isOffline) return null;
  
  return (
    <div className="fixed top-0 left-0 right-0 bg-[#ef4444] text-white px-4 py-2 z-50 flex items-center justify-center shadow-lg">
      <span className="mr-2">⚠️</span>
      <span>You're offline. Some features may be limited.</span>
      <button 
        onClick={() => window.location.reload()}
        className="ml-4 px-3 py-1 bg-white/20 rounded hover:bg-white/30 transition-colors"
      >
        Retry
      </button>
    </div>
  );
};