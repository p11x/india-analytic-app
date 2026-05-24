import { useState, useEffect } from 'react';

export const useQueryHydration = () => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // Wait for hydration to complete
    const timeout = setTimeout(() => setIsHydrated(true), 100);
    return () => clearTimeout(timeout);
  }, []);

  return isHydrated;
};
