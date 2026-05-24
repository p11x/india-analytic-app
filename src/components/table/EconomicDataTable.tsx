import React from 'react';
import EnhancedDataTable from './EnhancedDataTable';
import { useEconomicData } from '../../hooks/useEconomicData';
import { EmptyState } from '../ui/EmptyState';

export const EconomicDataTable: React.FC = () => {
  const { data, isLoading } = useEconomicData();

  if (isLoading) {
    return <EmptyState message="Loading economic data..." />;
  }

  if (!data || Object.keys(data).length === 0) {
    return <EmptyState message="No economic data available" />;
  }

  // Convert economic data to table rows
  const tableData = Object.entries(data).flatMap(([country, indicators]) =>
    Object.entries(indicators || {}).map(([indicator, timeSeries]) => ({
      id: `${country}-${indicator}`,
      country,
      indicator,
      values: Array.isArray(timeSeries) ? timeSeries : []
    }))
  );

  if (tableData.length === 0) {
    return <EmptyState message="No data available for the selected filters" />;
  }

  return <EnhancedDataTable data={tableData} title="Economic Indicators Data" />;
};

export default React.memo(EconomicDataTable);