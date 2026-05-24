import { useQuery, useQueries } from '@tanstack/react-query';
import { imfClient } from './client';

// IMF indicator mapping (based on common WEO indicators)
const IMF_INDICATOR_MAPPING: Record<string, string> = {
  'GDP (nominal)': 'NGDPD', // Gross domestic product, current prices
  'GDP Growth Rate': 'NGDP_RPCH', // Gross domestic product, constant prices, % change
  'Inflation Rate': 'PCPIPCH', // Inflation, average consumer prices, % change
  'Fiscal Deficit': 'GGXCNL_NGDP', // General government net lending/borrowing, % of GDP
  'Current Account Balance': 'BCA_NGDPD', // Current account balance, % of GDP
  'Government Debt': 'GGXWDG_NGDP' // General government gross debt, % of GDP
  // Note: IMF WEO API has limited coverage for some indicators we need
};

// Country codes for IMF API (ISO 3-letter codes)
const IMF_COUNTRY_CODES: Record<string, string> = {
   India: 'IND',
   USA: 'USA',
   China: 'CHN',
   Germany: 'DEU',
   Japan: 'JPN',
   'United Kingdom': 'GBR'
 };

 const COUNTRY_CODE_MAP = { 'India': 'IND', 'USA': 'USA', 'China': 'CHN', 'Germany': 'DEU', 'Japan': 'JPN', 'United Kingdom': 'GBR' };

/**
 * Fetch data from IMF WEO API for a specific indicator and country
 */
export const fetchIMFData = async (
  indicator: string,
  country: string
): Promise<Array<{ date: number; value: number | null }>> => {
  try {
    const indicatorPath = `/v1/${encodeURIComponent(indicator)}`;
    const countryCode = COUNTRY_CODE_MAP[country as keyof typeof COUNTRY_CODE_MAP] || 'IND';
    
    const response = await imfClient.get(indicatorPath, { params: { country: countryCode } });
    
    const data = response.data;
    
    // IMF API returns values by year in the format: { values: { country_code: { year: value } } }
    if (!data || !data.values || !data.values[countryCode]) {
      return [];
    }
    
    const countryData = data.values[countryCode];
    return Object.entries(countryData)
      .map(([year, value]: any) => ({
        date: parseInt(year),
        value: value !== null ? value : null
      }))
      .filter((item) => item.value !== null)
      .sort((a, b) => a.date - b.date);
  } catch (error) {
    console.error(`Error fetching IMF data for ${indicator} (${country}):`, error);
    // Return empty array on error - will fall back to seed data
    return [];
  }
};

/**
 * React Query hook for fetching IMF data for a specific indicator and country
 */
export const useIMFData = (indicator: string, country: string) => {
  return useQuery({
    queryKey: ['imf', indicator, country],
    queryFn: () => fetchIMFData(indicator, country),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    retry: 3,
    retryDelay: 1000
  });
};

/**
 * React Query hook for fetching multiple IMF indicators for a country
 */
export const useCountryIMFData = (country: string, indicators: string[]) => {
  const indicatorQueries = indicators.map(indicator => ({
    queryKey: ['imf', indicator, country] as const,
    queryFn: () => fetchIMFData(indicator, country)
  }));

  return useQueries({
    queries: indicatorQueries,
    combine: (results) => {
      const data: Record<string, Array<{ date: number; value: number | null }>> = {};
      indicators.forEach((indicator, index) => {
        data[indicator] = results[index].data ?? [];
      });
      return data;
    }
  });
};

export default {
  fetchIMFData,
  useIMFData,
  useCountryIMFData
};