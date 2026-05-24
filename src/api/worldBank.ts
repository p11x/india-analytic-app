import { useQuery, useQueries, useInfiniteQuery } from '@tanstack/react-query';
import { queryClient } from '../store/queryClient';
import { worldBankClient } from './client';

// World Bank API configuration
const INDICATOR_MAPPING: Record<string, string> = {
  'GDP (nominal)': 'NY.GDP.MKTP.CD',
  'GDP Growth Rate': 'NY.GDP.MKTP.KD.ZG',
  'GDP per Capita': 'NY.GDP.PCAP.CD',
  'PPP': 'NY.GDP.MKTP.PP.CD',
  'Fiscal Deficit': 'GC.BAL.CASH.GD.ZS',
  'Government Debt': 'GC.DOD.TOTL.GD.ZS',
  'Inflation Rate': 'FP.CPI.TOTL.ZG',
  'Repo Rate': 'FR.INR.RINR',
  'Current Account Balance': 'BN.CAB.XOKA.GD.ZS',
  'Trade Balance': 'NE.RSB.GNFS.ZS',
  'FDI Inflow': 'BX.KLT.DINV.CD.WD',
  'FDI Outflow': 'BM.KLT.DINV.CD.WD',
  'Exports': 'NE.EXPORT.GNFS.CD',
  'Imports': 'NE.IMP.GNFS.CD',
  'Export Composition': 'NV.SRV.TETC.ZS',
  'Remittances Received': 'BX.TRF.PWKR.CD.DT',
  'Population': 'SP.POP.TOTL',
  'Urbanization Rate': 'SP.URB.TOTL.IN.ZS',
  'HDI': 'HD.HDI.OVRL',
  'Unemployment Rate': 'SL.UEM.TOTL.ZS',
  'Digital Economy Share': 'NE.TRD.GNFS.ZS',
  'Manufacturing Share': 'NV.IND.MANF.ZS',
  'Agriculture Share': 'NV.AGR.TOTL.ZS',
  'Services Share': 'NV.SRV.TETC.ZS',
  'INR/USD Exchange Rate': 'PA.NUS.FCRF',
  'Stock Market Cap': 'CM.MKT.LCAP.CD',
  'Foreign Exchange Reserves': 'FI.RES.TOTL.CD',
  'External Debt': 'DT.DOD.DECT.EX.ZS'
};

// Country codes for World Bank API
const WORLD_BANK_COUNTRY_CODES: Record<string, string> = {
  India: 'IND',
  USA: 'USA',
  China: 'CHN',
  Germany: 'DEU',
  Japan: 'JPN',
  'United Kingdom': 'GBR'
};

// Query key prefix
const WORLD_BANK_QUERY_KEY_PREFIX = 'worldBank' as const;

export { exponentialBackoff, shouldRetry, INDICATOR_MAPPING, WORLD_BANK_COUNTRY_CODES };

/**
 * Exponential backoff for retry delays
 * Max 30 seconds
 */
const exponentialBackoff = (attempt: number): number => {
  return Math.min(1000 * 2 ** attempt, 30000);
};

/**
 * Custom retry logic: only retry on network errors, 429, 500-599
 * Do NOT retry on 400/404
 */
const shouldRetry = (failureCount: number, error: unknown): boolean => {
  if (failureCount >= 5) return false;

  // Network errors (TypeError)
  if (error instanceof TypeError) {
    return true;
  }

  // For Error objects and plain objects, inspect response/status
  if (error && typeof error === 'object') {
    const err = error as Record<string, unknown>;
    const response = err.response as Record<string, unknown> | undefined;
    const status = response?.status as number | undefined ?? err.status as number | undefined;
    if (!status) return true;
    if (status === 400 || status === 404) return false;
    return status === 429 || (status >= 500 && status <= 599);
  }

  return false;
};

/**
 * Fetch data from World Bank API for a specific indicator and country with pagination support
 */
export const fetchWorldBankData = async (
  indicatorCode: string,
  countryCode: string,
  startDate: number = 2026,
  endDate: number = 2025,
  page: number = 1,
  perPage: number = 1000
): Promise<{
  data: Array<{ date: number; value: number | null }>;
  totalPages: number;
  currentPage: number;
}> => {
  try {
    // If we're requesting future data beyond what World Bank provides, return empty
    const currentYear = new Date().getFullYear();
    if (startDate > currentYear + 5) {
      return { data: [], totalPages: 0, currentPage: 1 };
    }

    const url = `/country/${countryCode}/indicator/${indicatorCode}`;
      
      const response = await worldBankClient.get(url, {
        params: {
          format: 'json',
          per_page: perPage,
          page,
          date: `${startDate}:${endDate}`,
        },
      });
      
      const data = response.data;
    
     // Get total pages from headers or calculate from metadata
    let totalPages = 1;
    const headers = response.headers;
    const totalPagesHeader = headers['x-total-pages'] || headers['X-Total-Pages'];
    if (totalPagesHeader) {
      totalPages = parseInt(String(totalPagesHeader), 10);
    } else {
      // Fallback: World Bank API returns [metadata, data] where metadata[0] has total
      if (Array.isArray(data) && data.length > 0 && data[0] && typeof data[0].page === 'number') {
        const meta = data[0];
        totalPages = meta.pages || Math.ceil(meta.total / perPage);
      }
    }
    
     // World Bank API returns [metadata, data] or just data
     const results = Array.isArray(data) && data.length >= 2 ? data[1] : data;
     
     if (!Array.isArray(results)) {
       return { data: [], totalPages: 0, currentPage: page };
     }
     
      const formattedData = results
        .filter((item: any) => 
          item != null && 
          typeof item === 'object' && 
          'date' in item && 
          'value' in item &&
          item.value !== null
        )
        .map((item: any) => ({
          date: parseInt(String(item.date), 10),
          value: item.value
        }))
        .sort((a, b) => a.date - b.date);
    
    return {
      data: formattedData,
      totalPages,
      currentPage: page
    };
  } catch (error) {
    console.error(`Error fetching World Bank data for ${indicatorCode} (${countryCode}):`, error);
    throw error;
  }
};

/**
 * React Query hook for fetching World Bank data with infinite pagination
 * 
 * Fetches all pages automatically using useInfiniteQuery
 * Returns flattened data and pagination controls
 */
export const useWorldBankDataInfinite = (
  indicator: string,
  country: string,
  options: {
    startDate?: number;
    endDate?: number;
    perPage?: number;
    staleTime?: number;
    gcTime?: number;
  } = {}
) => {
  const { startDate = 2026, endDate = 2025, perPage = 1000, staleTime = 5 * 60 * 1000, gcTime = 30 * 60 * 1000 } = options;
  
  const indicatorCode = INDICATOR_MAPPING[indicator];
  const countryCode = WORLD_BANK_COUNTRY_CODES[country];
  
  const queryKey = ['worldBank', { indicatorCode, countryCode, startDate, endDate, perPage }] as const;
  
  const queryResult = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam = 1 }) => 
      fetchWorldBankData(indicatorCode!, countryCode!, startDate, endDate, pageParam, perPage),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages) => {
      if (!indicatorCode || !countryCode) return undefined;
      if (lastPage.currentPage < lastPage.totalPages) {
        return lastPage.currentPage + 1;
      }
      return undefined;
    },
    getPreviousPageParam: (firstPage, _allPages) => {
      if (firstPage.currentPage > 1) {
        return firstPage.currentPage - 1;
      }
      return undefined;
    },
     staleTime,
     gcTime,
     refetchOnWindowFocus: true,
    refetchOnMount: false,
    refetchOnReconnect: true,
    retry: shouldRetry,
    retryDelay: exponentialBackoff,
    enabled: !!indicatorCode && !!countryCode,
    select: (data) => {
      // Flatten all pages into a single array
      const allData = data.pages.flatMap(page => page.data);
      const totalPages = data.pages[data.pages.length - 1]?.totalPages || 0;
      return {
        data: allData,
        totalPages,
        pages: data.pages,
        pageParams: data.pageParams
      };
    },
    placeholderData: (previousData) => previousData
  });
  
  // If invalid indicator/country, return error state
  if (!indicatorCode || !countryCode) {
    return {
      data: { data: [], totalPages: 0, pages: [], pageParams: [] },
      isLoading: false,
      isError: true,
      error: new Error(`Invalid indicator or country: ${indicator}, ${country}`),
      fetchNextPage: async () => {},
      fetchPreviousPage: async () => {},
      hasNextPage: false,
      hasPreviousPage: false,
      isFetchingNextPage: false,
      isFetchingPreviousPage: false
    };
  }
  
  return {
    ...queryResult,
    data: queryResult.data || { data: [], totalPages: 0, pages: [], pageParams: [] }
  };
};

/**
 * React Query hook for fetching World Bank data for a specific indicator and country
 * Maintains backward compatibility - internally uses the infinite query but returns flattened data
 */
export const useWorldBankData = (indicator: string, country: string) => {
  const indicatorCode = INDICATOR_MAPPING[indicator];
  const countryCode = WORLD_BANK_COUNTRY_CODES[country];
  
  const queryKey = ['worldBank', { indicatorCode, countryCode }] as const;
  
  const queryResult = useQuery({
    queryKey,
    queryFn: async () => {
      const result = await fetchWorldBankData(indicatorCode!, countryCode!);
      return result.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - staleWhileRevalidate pattern
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: true, // staleWhileRevalidate: serve from cache, refetch in background
    refetchOnMount: false,
    refetchOnReconnect: true,
    retry: shouldRetry,
    retryDelay: exponentialBackoff,
    enabled: !!indicatorCode && !!countryCode
  });
  
  // If invalid indicator/country, return error state
  if (!indicatorCode || !countryCode) {
    return {
      data: [] as Array<{ date: number; value: number | null }>,
      isLoading: false,
      error: new Error(`Invalid indicator or country: ${indicator}, ${country}`)
    };
  }
  
  return queryResult;
};

/**
 * React Query hook for fetching multiple indicators for a country
 */
export const useCountryIndicatorsData = (country: string, indicators: string[]) => {
  const indicatorQueries = indicators.map(indicator => ({
    queryKey: ['worldBank', indicator, country] as const,
    queryFn: async () => {
      const indicatorCode = INDICATOR_MAPPING[indicator];
      const countryCode = WORLD_BANK_COUNTRY_CODES[country];
      if (!indicatorCode || !countryCode) {
        return Promise.resolve([] as Array<{ date: number; value: number | null }>);
      }
      const result = await fetchWorldBankData(indicatorCode, countryCode);
      return result.data;
    },
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: shouldRetry,
    retryDelay: exponentialBackoff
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

/**
 * Invalidate all World Bank related queries
 * Call on window focus, manual refresh events
 */
export const invalidateWorldBankQueries = () => {
  queryClient.invalidateQueries({ queryKey: [WORLD_BANK_QUERY_KEY_PREFIX] });
};

export default {
  fetchWorldBankData,
  useWorldBankData,
  useWorldBankDataInfinite,
  useCountryIndicatorsData,
  invalidateWorldBankQueries
};
