import { createContext, useContext, useState, ReactNode } from 'react';

type TimeRange = [number, number];

const TimeRangeContext = createContext<{
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  RANGES: Record<string, TimeRange>;
}>({
  timeRange: [2026, 2075],
  setTimeRange: () => {},
  RANGES: {
    '2026-2035': [2026, 2035],
    '2036-2050': [2036, 2050],
    '2051-2075': [2051, 2075],
    '2026-2075': [2026, 2075],
  },
});

export const TimeRangeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>([2026, 2075]);

  const RANGES: Record<string, TimeRange> = {
    '2026-2035': [2026, 2035],
    '2036-2050': [2036, 2050],
    '2051-2075': [2051, 2075],
    '2026-2075': [2026, 2075],
  };

  return (
    <TimeRangeContext.Provider value={{ timeRange, setTimeRange, RANGES }}>
      {children}
    </TimeRangeContext.Provider>
  );
};

export const useTimeRange = () => useContext(TimeRangeContext);
