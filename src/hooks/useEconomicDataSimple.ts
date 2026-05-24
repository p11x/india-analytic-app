import { useQuery } from '@tanstack/react-query'
import fallbackData from '../data/fallback-data.json'

export interface DataPoint {
  year: number
  value: number
  country: string
}

// ── WORLD BANK PARSER ──────────────────────────────────────────
export function parseWorldBankResponse(response: unknown[]): DataPoint[] {
  if (!Array.isArray(response) || response.length < 2) return []
  const dataArray = response[1]
  if (!Array.isArray(dataArray)) return []

  return dataArray
    .filter((item: any) => item?.value !== null && item?.value !== undefined)
    .map((item: any) => ({
      year:    parseInt(item.date),
      value:   parseFloat(item.value),
      country: item.countryiso3code ?? item.country?.id ?? 'IND',
    }))
    .filter((d: any) => !isNaN(d.value) && !isNaN(d.year))
    .sort((a: any, b: any) => a.year - b.year)
}

// ── IMF PARSER ─────────────────────────────────────────────────
export function parseIMFResponse(response: any, indicator: string, country: string): DataPoint[] {
  const countryData = response?.values?.[indicator]?.[country]
  if (!countryData) return []

  return Object.entries(countryData)
    .map(([year, value]: any) => ({
      year:    parseInt(year),
      value:   parseFloat(value as string),
      country: country,
    }))
    .filter((d: any) => !isNaN(d.value) && !isNaN(d.year) && d.year >= 2000)
    .sort((a: any, b: any) => a.year - b.year)
}

// ── FALLBACK HELPERS ────────────────────────────────────────────
function getFallbackDataPoints(indicator: string, country: string): DataPoint[] {
  const indicatorMap: Record<string, string> = {
    'NGDP_RPCH': 'gdp_growth',
    'PCPIPCH':   'inflation',
    'BCA_NGDPD': 'trade_balance',
    'NGDPD':     'gdp_nominal',
    'LUR':       'unemployment',
    'SP.POP.TOTL': 'population',
    'NE.TRD.GNFS.ZS': 'trade_balance',
  }
  const indicatorId = indicatorMap[indicator] ?? indicator.toLowerCase()
  const raw = (fallbackData as any).data ?? []
  return raw
    .filter((d: any) => d.indicatorId === indicatorId && d.countryCode === country)
    .map((d: any) => ({ year: d.year, value: d.value, country }))
    .filter(d => !isNaN(d.value))
}

// ── WORLD BANK HOOK ────────────────────────────────────────────
export function useWorldBankIndicator(country: string, indicator: string) {
  return useQuery({
    queryKey: ['worldbank', country, indicator],
    queryFn: async (): Promise<DataPoint[]> => {
      const res = await fetch(`/api/worldbank/country/${country}/indicator/${indicator}?format=json&per_page=80&mrv=60`)
      if (!res.ok) throw new Error(`WB ${res.status}`)
      const json = await res.json()
      const parsed = parseWorldBankResponse(json as unknown[])
      if (parsed.length === 0) throw new Error('Empty WB response')
      return parsed
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
    placeholderData: getFallbackDataPoints(indicator, country),
  })
}

// ── IMF HOOK ───────────────────────────────────────────────────
export function useIMFIndicator(indicator: string, country: string) {
  return useQuery({
    queryKey: ['imf', indicator, country],
    queryFn: async (): Promise<DataPoint[]> => {
      const res = await fetch(`/api/imf/${indicator}/${country}?format=json`)
      if (!res.ok) throw new Error(`IMF ${res.status}`)
      const json = await res.json()
      const parsed = parseIMFResponse(json, indicator, country)
      if (parsed.length === 0) throw new Error('Empty IMF response')
      return parsed
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
    placeholderData: getFallbackDataPoints(indicator, country),
  })
}

// ── MULTI-COUNTRY HOOK ─────────────────────────────────────────
export function useMultiCountryIndicator(indicator: string, source: 'imf' | 'worldbank' = 'imf') {
  const countries = ['IND', 'USA', 'CHN', 'DEU', 'JPN', 'GBR']
  const wbMap: Record<string,string> = {
    'NGDP_RPCH': 'NY.GDP.MKTP.KD.ZG',
    'PCPIPCH':   'FP.CPI.TOTL.ZG',
    'LUR':       'SL.UEM.TOTL.ZS',
    'NGDPD':     'NY.GDP.MKTP.CD',
    'BCA_NGDPD': 'BN.CAB.XOKA.GD.ZS',
  }

  return useQuery({
    queryKey: ['multi', indicator, source],
    queryFn: async () => {
      const results: Record<string, DataPoint[]> = {}
      await Promise.allSettled(
        countries.map(async (c) => {
          try {
            if (source === 'imf') {
              const res = await fetch(`/api/imf/${indicator}/${c}?format=json`)
              const json = await res.json()
              results[c] = parseIMFResponse(json, indicator, c)
            } else {
              const wb = wbMap[indicator] ?? indicator
              const res = await fetch(`/api/worldbank/country/${c}/indicator/${wb}?format=json&per_page=80`)
              const json = await res.json()
              results[c] = parseWorldBankResponse(json as unknown[]).map(d => ({...d, country: c}))
            }
          } catch {
            results[c] = getFallbackDataPoints(indicator, c)
          }
        })
      )
      return results
    },
    staleTime: 5 * 60 * 1000,
  })
}
