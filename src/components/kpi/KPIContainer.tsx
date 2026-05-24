import React from 'react';
import KPIStatBlock, { KPIStatBlockProps } from './KPIStatBlock';

// Define the props interface for the container (if any)
// For now, we don't need any external props, but we can define if needed in the future.
interface KPIContainerProps {
  // Example: title?: string;
}

// Placeholder data for 5 KPI blocks with indicator IDs for live data flashing
const kpiData: (KPIStatBlockProps & { indicatorId?: 'gdpGrowthRate' | 'inrUsd' | 'fxReserves' | 'stockMarketCap' })[] = [
  {
    label: 'GDP Growth Rate',
    value: '7.2%',
    delta: 0.8,
    sparklineData: [6.5, 6.7, 6.9, 7.0, 7.1, 7.2, 7.3, 7.2, 7.2, 7.2],
    lastUpdated: 'Updated just now',
    indicatorId: 'gdpGrowthRate',
  },
  {
    label: 'INR to USD',
    value: '83.42',
    delta: -0.3,
    sparklineData: [82.5, 82.8, 83.1, 83.3, 83.5, 83.4, 83.3, 83.4, 83.2, 83.42],
    lastUpdated: 'Updated just now',
    indicatorId: 'inrUsd',
  },
  {
    label: 'Forex Reserves',
    value: '$628B',
    delta: 2.1,
    sparklineData: [580, 590, 605, 615, 620, 610, 618, 625, 630, 628],
    lastUpdated: 'Updated just now',
    indicatorId: 'fxReserves',
  },
  {
    label: 'Stock Market Cap',
    value: '$3.9T',
    delta: 4.5,
    sparklineData: [3.2, 3.4, 3.5, 3.6, 3.7, 3.8, 3.75, 3.85, 3.88, 3.9],
    lastUpdated: 'Updated just now',
    indicatorId: 'stockMarketCap',
  },
  {
    label: 'FDI Inflow',
    value: '$84B',
    delta: 12.5,
    sparklineData: [70, 72, 75, 78, 80, 82, 81, 83, 82, 84],
    lastUpdated: 'Updated 2m ago',
  },
];

const KPIContainer: React.FC<KPIContainerProps> = () => {
  return (
    <div className="flex flex-wrap gap-4">
      {kpiData.map((data, index) => (
        <KPIStatBlock key={index} {...data} />
      ))}
    </div>
  );
};

export default React.memo(KPIContainer);
export type { KPIContainerProps };