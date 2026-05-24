// Fallback static data for V6GapminderScatterChart
// Used when live IMF/World Bank APIs are unavailable
// Data shape: Array<{year: number, countries: Array<{name, gdpPerCapita, hdi, population, region}>}>

export const FALLBACK_GAPMINDER_DATA = [
  {
    year: 2020,
    countries: [
      { name: 'India', gdpPerCapita: 2100, hdi: 0.64, population: 1380000000, region: 'Asia' },
      { name: 'United States', gdpPerCapita: 63500, hdi: 0.92, population: 331000000, region: 'Americas' },
      { name: 'China', gdpPerCapita: 10500, hdi: 0.77, population: 1439000000, region: 'Asia' },
      { name: 'Germany', gdpPerCapita: 45700, hdi: 0.94, population: 83000000, region: 'Europe' },
      { name: 'Japan', gdpPerCapita: 40100, hdi: 0.92, population: 126000000, region: 'East Asia' },
      { name: 'United Kingdom', gdpPerCapita: 39200, hdi: 0.93, population: 67000000, region: 'Europe' },
    ]
  },
  {
    year: 2021,
    countries: [
      { name: 'India', gdpPerCapita: 2300, hdi: 0.66, population: 1390000000, region: 'Asia' },
      { name: 'United States', gdpPerCapita: 69200, hdi: 0.93, population: 332000000, region: 'Americas' },
      { name: 'China', gdpPerCapita: 11800, hdi: 0.78, population: 1441000000, region: 'Asia' },
      { name: 'Germany', gdpPerCapita: 50700, hdi: 0.94, population: 83200000, region: 'Europe' },
      { name: 'Japan', gdpPerCapita: 41700, hdi: 0.93, population: 125500000, region: 'East Asia' },
      { name: 'United Kingdom', gdpPerCapita: 41300, hdi: 0.93, population: 67300000, region: 'Europe' },
    ]
  },
  {
    year: 2022,
    countries: [
      { name: 'India', gdpPerCapita: 2500, hdi: 0.68, population: 1400000000, region: 'Asia' },
      { name: 'United States', gdpPerCapita: 76300, hdi: 0.94, population: 333000000, region: 'Americas' },
      { name: 'China', gdpPerCapita: 12700, hdi: 0.79, population: 1442000000, region: 'Asia' },
      { name: 'Germany', gdpPerCapita: 48500, hdi: 0.94, population: 84200000, region: 'Europe' },
      { name: 'Japan', gdpPerCapita: 33900, hdi: 0.93, population: 125000000, region: 'East Asia' },
      { name: 'United Kingdom', gdpPerCapita: 40200, hdi: 0.93, population: 67500000, region: 'Europe' },
    ]
  },
  {
    year: 2023,
    countries: [
      { name: 'India', gdpPerCapita: 2700, hdi: 0.69, population: 1410000000, region: 'Asia' },
      { name: 'United States', gdpPerCapita: 78000, hdi: 0.94, population: 334000000, region: 'Americas' },
      { name: 'China', gdpPerCapita: 13400, hdi: 0.80, population: 1443000000, region: 'Asia' },
      { name: 'Germany', gdpPerCapita: 48900, hdi: 0.94, population: 84000000, region: 'Europe' },
      { name: 'Japan', gdpPerCapita: 34500, hdi: 0.93, population: 124700000, region: 'East Asia' },
      { name: 'United Kingdom', gdpPerCapita: 41800, hdi: 0.93, population: 67700000, region: 'Europe' },
    ]
  },
  {
    year: 2024,
    countries: [
      { name: 'India', gdpPerCapita: 2900, hdi: 0.70, population: 1420000000, region: 'Asia' },
      { name: 'United States', gdpPerCapita: 80000, hdi: 0.94, population: 335000000, region: 'Americas' },
      { name: 'China', gdpPerCapita: 14200, hdi: 0.81, population: 1444000000, region: 'Asia' },
      { name: 'Germany', gdpPerCapita: 51000, hdi: 0.95, population: 84200000, region: 'Europe' },
      { name: 'Japan', gdpPerCapita: 35200, hdi: 0.94, population: 124200000, region: 'East Asia' },
      { name: 'United Kingdom', gdpPerCapita: 42500, hdi: 0.94, population: 67800000, region: 'Europe' },
    ]
  }
];

/**
 * Get gapminder chart data with fallback logic
 * Prefer live data, fall back to cached, then static fallback
 */
export const getGapminderData = (
  liveData: unknown[] | null | undefined,
  cachedData: unknown[] | null | undefined
): typeof FALLBACK_GAPMINDER_DATA => {
  if (Array.isArray(liveData) && liveData.length > 0) {
    return liveData as typeof FALLBACK_GAPMINDER_DATA;
  }
  if (Array.isArray(cachedData) && cachedData.length > 0) {
    return cachedData as typeof FALLBACK_GAPMINDER_DATA;
  }
  return FALLBACK_GAPMINDER_DATA;
};
