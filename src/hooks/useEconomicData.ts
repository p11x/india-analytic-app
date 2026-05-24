import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useFilterStore } from '../store/useFilterStore';
import { fetchWorldBankData, shouldRetry, exponentialBackoff, INDICATOR_MAPPING, WORLD_BANK_COUNTRY_CODES } from '../api/worldBank';
import { fetchIMFData } from '../api/imf';
import { SEED_DATA } from '../data/seedData';
import { IndicatorDataPoint, CountryCode } from '../data/types';
import { getFallbackTrigger, getCurrentHealthStatus } from '../api/health';

// Map CountryCode to display name for API calls (World Bank/IMF use names)
const CODE_TO_NAME: Record<CountryCode, string> = {
  IND: 'India',
  USA: 'United States',
  CHN: 'China',
  DEU: 'Germany',
  JPN: 'Japan',
  GBR: 'United Kingdom',
};

/**
 * Enhanced hook for fetching economic data with fallback to seed data
 * Combines World Bank, IMF, and seed data sources with intelligent fallback
 */
export const useEconomicData = () => {
  const {
    selectedCountries,
    selectedIndicators,
    selectedYearInterval,
  } = useFilterStore();
  const [isInitializing, setIsInitializing] = useState(true);

   // Parse year interval (e.g., "2026–2030" -> { start: 2026, end: 2030 })
   const [startYear, endYear] = selectedYearInterval
     ? selectedYearInterval.split('–').map(Number)
     : [2026, 2030];

   // Build country-indicator pairs
   const countryIndicatorPairs = useMemo(() => {
     const codeToName: Record<CountryCode, string> = {
       IND: 'India',
       USA: 'United States',
       CHN: 'China',
       DEU: 'Germany',
       JPN: 'Japan',
       GBR: 'United Kingdom',
     };
     return selectedCountries
       .map(code => codeToName[code])
       .filter(Boolean)
       .flatMap(countryName =>
         selectedIndicators.map(indicator => ({ country: countryName!, indicator }))
       );
   }, [selectedCountries, selectedIndicators]);

   // Fetch all World Bank and IMF data in parallel using useQueries
   const queriesResults = useQueries({
     queries: countryIndicatorPairs.flatMap(({ country, indicator }) => {
       const indicatorCode = INDICATOR_MAPPING[indicator];
       const countryCode = WORLD_BANK_COUNTRY_CODES[country];
       const wbEnabled = !!indicatorCode && !!countryCode;

       const wbQuery: any = {
         queryKey: ['worldBank', indicator, country],
         queryFn: () => fetchWorldBankData(indicatorCode!, countryCode!),
         staleTime: 5 * 60 * 1000,
         gcTime: 30 * 60 * 1000,
         retry: false,
       };
       if (!wbEnabled) {
         wbQuery.enabled = false;
       }

       const imfQuery: any = {
         queryKey: ['imf', indicator, country],
         queryFn: () => fetchIMFData(indicator, country),
         staleTime: 5 * 60 * 1000,
         gcTime: 30 * 60 * 1000,
         retry: 3,
         retryDelay: 1000,
       };

       return [wbQuery, imfQuery];
     })
   });

   // Split results back into worldBankResults and imfResults
   const worldBankResults = useMemo(() => {
     const results: Array<{ key: string; country: string; indicator: string; data: Array<{ date: number; value: number | null }>; isLoading: boolean; error: unknown }> = [];
     for (let i = 0; i < countryIndicatorPairs.length; i++) {
       const { country, indicator } = countryIndicatorPairs[i];
       const wbResult = queriesResults[i * 2];
       results.push({
         key: `wb-${country}-${indicator}`,
         country,
         indicator,
          data: (wbResult?.data as any) ?? [],
         isLoading: wbResult?.isLoading ?? false,
         error: wbResult?.error
       });
     }
     return results;
   }, [countryIndicatorPairs, queriesResults]);

   const imfResults = useMemo(() => {
     const results: Array<{ key: string; country: string; indicator: string; data: Array<{ date: number; value: number | null }>; isLoading: boolean; error: unknown }> = [];
     for (let i = 0; i < countryIndicatorPairs.length; i++) {
       const { country, indicator } = countryIndicatorPairs[i];
       const imfResult = queriesResults[i * 2 + 1];
       results.push({
         key: `imf-${country}-${indicator}`,
         country,
         indicator,
          data: (imfResult?.data as any) ?? [],
         isLoading: imfResult?.isLoading ?? false,
         error: imfResult?.error
       });
     }
     return results;
   }, [countryIndicatorPairs, queriesResults]);

   // Get seed data as fallback
    const getSeedData = useCallback((countryName: string, indicator: string): IndicatorDataPoint[] => {
      const countryData = (SEED_DATA as any).countries?.find((c: any) => c.name === countryName);
      if (!countryData) return [];

      const indicatorData = countryData.indicators?.find((ind: any) => ind.name === indicator);
      if (!indicatorData) return [];

     // Filter by selected year range
     return (indicatorData.data || []).filter(
       point => point?.year >= startYear && point?.year <= endYear
     );
   }, [startYear, endYear]);

   // Combine data with priority: World Bank -> IMF -> Seed
   const combinedData = useCallback(() => {
     if (!selectedCountries.length || !selectedIndicators.length) return {};

     const result: Record<string, Record<string, IndicatorDataPoint[]>> = {};

     selectedCountries.forEach(code => {
       const countryName = CODE_TO_NAME[code];
       result[code] = {};

       selectedIndicators.forEach(indicator => {
         // Try World Bank first
         const wbResult = worldBankResults.find(
           r => r.key === `wb-${countryName}-${indicator}`
         );

         if (wbResult && wbResult.data && wbResult.data.length > 0) {
           result[code][indicator] = wbResult.data.map(point => ({
             year: point.date,
             value: point.value,
             countryCode: code,
             indicatorId: indicator,
           }));
           return;
         }

         // Try IMF second
         const imfResult = imfResults.find(
           r => r.key === `imf-${countryName}-${indicator}`
         );

         if (imfResult && imfResult.data && imfResult.data.length > 0) {
           result[code][indicator] = imfResult.data.map(point => ({
             year: point.date,
             value: point.value,
             countryCode: code,
             indicatorId: indicator,
           }));
           return;
         }

         // Fallback to seed data (already has countryCode & indicatorId)
         result[code][indicator] = getSeedData(countryName, indicator);
       });
     });

     return result;
   }, [selectedCountries, selectedIndicators, worldBankResults, imfResults, getSeedData]);

  // Memoize combined data to prevent unnecessary recalculations
  const memoizedCombinedData = useMemo(() => combinedData(), [combinedData]);

  // Check if any data is still loading
  const isLoading = useCallback(() => {
    return [
      ...(worldBankResults || []),
      ...(imfResults || [])
    ].some(result => result?.isLoading);
  }, [worldBankResults, imfResults]);

  // Check if there are any errors
  const hasError = useCallback(() => {
    return [
      ...(worldBankResults || []),
      ...(imfResults || [])
    ].some(result => result?.error);
  }, [worldBankResults, imfResults]);

  // Get error messages
  const getErrors = useCallback(() => {
    return [
      ...(worldBankResults || []),
      ...(imfResults || [])
    ]
    .filter(result => result?.error)
    .map(result => `${result?.indicator} for ${result?.country}: ${(result?.error as any)?.message}`);
  }, [worldBankResults, imfResults]);

  // Check if we should use fallback data (based on API health)
  const shouldUseFallback = useCallback(() => {
    return getFallbackTrigger();
  }, []);

  // Get current API health status
  const currentHealthStatus = useCallback(() => {
    return getCurrentHealthStatus();
  }, []);

  // Initialize flag
  useEffect(() => {
    setIsInitializing(false);
  }, []);

  return {
    data: memoizedCombinedData,
    isLoading: isInitializing || isLoading(),
    hasError: hasError(),
    errors: getErrors(),
    isUsingFallback: shouldUseFallback(),
    apiHealth: currentHealthStatus(),
    // Helper to get data for a specific country/indicator
    getCountryIndicatorData: (country: string, indicator: string) => {
      return memoizedCombinedData[country]?.[indicator] ?? [];
    }
  };

};

export default useEconomicData;