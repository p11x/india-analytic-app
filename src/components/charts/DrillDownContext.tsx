import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DrillDownContextType {
  drillDownLevel: number;
  setDrillDownLevel: (level: number) => void;
  drillDownData: Record<string, any> | null;
  setDrillDownData: (data: Record<string, any> | null) => void;
  resetDrillDown: () => void;
}

const DrillDownContext = createContext<DrillDownContextType | undefined>(undefined);

export const DrillDownProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [drillDownLevel, setDrillDownLevel] = useState(0);
  const [drillDownData, setDrillDownData] = useState<Record<string, any> | null>(null);

  const resetDrillDown = () => {
    setDrillDownLevel(0);
    setDrillDownData(null);
  };

  return (
    <DrillDownContext.Provider value={{
      drillDownLevel,
      setDrillDownLevel,
      drillDownData,
      setDrillDownData,
      resetDrillDown
    }}>
      {children}
    </DrillDownContext.Provider>
  );
};

export const useDrillDown = () => {
  const context = useContext(DrillDownContext);
  if (!context) {
    throw new Error('useDrillDown must be used within a DrillDownProvider');
  }
  return context;
};