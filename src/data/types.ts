// Economic Indicators Data Types

/**
 * Supported country ISO codes (3-letter)
 */
export type CountryCode = 'IND' | 'USA' | 'CHN' | 'DEU' | 'JPN' | 'GBR';

/**
 * Economic indicator types/categories
 */
export type IndicatorCategory =
  | 'GDP'
  | 'Population'
  | 'Unemployment'
  | 'Inflation'
  | 'Exports'
  | 'Imports'
  | 'TradeBalance'
  | 'FDI'
  | 'GovernmentDebt'
  | 'TaxRevenue'
  | 'InterestRate'
  | 'ExchangeRate'
  | 'PovertyRate'
  | 'GiniCoefficient'
  | 'HumanDevelopmentIndex'
  | 'LifeExpectancy'
  | 'LiteracyRate'
  | 'InternetPenetration'
  | 'MobilePenetration'
  | 'EnergyConsumption'
  | 'CO2Emissions'
  | 'RenewableEnergyShare'
  | 'ResearchSpending'
  | 'PatentApplications'
  | 'UrbanPopulation'
  | 'AgriculturalValueAdded'
  | 'IndustrialValueAdded';

/**
 * All 28 economic indicator keys (IDs) as a union type for type-safe access
 */
export type IndicatorKey =
  | 'gdp_nominal'
  | 'gdp_per_capita'
  | 'population'
  | 'unemployment'
  | 'inflation'
  | 'exports'
  | 'imports'
  | 'trade_balance'
  | 'fdi_inflow'
  | 'government_debt'
  | 'tax_revenue'
  | 'interest_rate'
  | 'exchange_rate'
  | 'poverty_rate'
  | 'gini'
  | 'hdi'
  | 'life_expectancy'
  | 'literacy_rate'
  | 'internet_penetration'
  | 'mobile_penetration'
  | 'energy_consumption'
  | 'co2_emissions'
  | 'renewable_energy'
  | 'research_spending'
  | 'patent_apps'
  | 'urban_population'
  | 'agricultural_value'
  | 'industrial_value';

/**
 * Country information
 */
export interface Country {
  id: string;
  name: string;
  code: CountryCode; // ISO 3166-1 alpha-3
  region: string;
  incomeGroup: string;
  population: number;
  currency: string;
  capital: string;
}

/**
 * Unit of measurement for indicators
 */
export interface IndicatorUnit {
  short: string;
  long: string;
  symbol?: string;
}

/**
 * Economic indicator metadata
 */
export interface IndicatorMetadata {
  id: string;
  name: string;
  category: IndicatorCategory;
  description: string;
  unit: IndicatorUnit;
  frequency: 'annual' | 'quarterly' | 'monthly';
  source: string;
  higherIsBetter: boolean;
  color: string;
  trend: 'growth' | 'decline' | 'stable';
}

/**
 * Single data point for an economic indicator
 */
export interface IndicatorDataPoint {
  year: number;
  value: number;
  countryCode: CountryCode;
  indicatorId: string;
}

/**
 * Alias for IndicatorDataPoint (used in some components)
 */
export type EconomicDataPoint = IndicatorDataPoint;

/**
 * Time series data for a single indicator and country
 */
export interface IndicatorTimeSeries {
  indicatorId: string;
  countryCode: CountryCode;
  data: EconomicDataPoint[];
}

/**
 * Aggregated statistics for an indicator
 */
export interface IndicatorStats {
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDev: number;
  growthRate: number; // Annual compound growth rate
  volatility: number; // Standard deviation of year-over-year changes
}

/**
 * Chart data point (generic)
 */
export interface ChartDataPoint {
  year: number;
  value: number;
  label: string;
}

/**
 * Multi-series chart data
 */
export interface MultiSeriesChartData {
  years: number[];
  series: {
    name: string;
    data: number[];
    color: string;
    countryCode?: string;
    indicatorId?: string;
  }[];
}

/**
 * Comparison data between countries for a specific indicator
 */
export interface CountryComparison {
  year: number;
  indicatorId: string;
  values: {
    countryCode: string;
    value: number;
    rank: number;
    changeFromPreviousYear?: number;
    percentChange?: number;
  }[];
}

/**
 * Forecast data point
 */
export interface ForecastDataPoint extends IndicatorDataPoint {
  isForecast: boolean;
  lowerBound: number;
  upperBound: number;
  confidence: number;
}

/**
 * Complete dataset for all indicators and countries
 */
export interface EconomicDataset {
  countries: Country[];
  indicators: IndicatorMetadata[];
  data: IndicatorDataPoint[];
  generatedAt: string;
  version: string;
  timeRange: {
    startYear: number;
    endYear: number;
    interval: number;
  };
}

/**
 * Filter options for querying data
 */
export interface DataFilterOptions {
  countries?: string[];
  indicators?: string[];
  years?: number[];
  minYear?: number;
  maxYear?: number;
  region?: string;
}

/**
 * Current filter state (UI-controlled)
 */
export interface FilterState {
  selectedCountries: CountryCode[];
  selectedIndicators: string[];
  selectedYearInterval: string;
}

/**
 * Dashboard state for UI
 */
export interface DashboardState {
  selectedCountries: string[];
  selectedIndicators: string[];
  selectedYear: number | null;
  viewMode: 'chart' | 'table' | 'map';
  chartType: 'line' | 'bar' | 'area' | 'scatter';
  comparisonMode: 'country' | 'indicator';
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  status: 'ok' | 'error';
  timestamp: number;
  error?: string;
}

/**
 * News article (NewsAPI v2 response item)
 */
export interface NewsArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
  sentiment?: 'positive' | 'negative' | 'neutral';
  category?: string;
}

/**
 * Chart configuration options (ECharts-compatible, typed)
 */
export interface ChartOptions {
  title?: {
    text?: string;
    left?: string | number;
    textStyle?: {
      fontSize?: number;
      fontWeight?: string | number;
      color?: string;
    };
  };
  tooltip?: echarts.EChartsOption['tooltip'];
  xAxis?: echarts.EChartsOption['xAxis'];
  yAxis?: echarts.EChartsOption['yAxis'];
  series: echarts.SeriesOption[];
  legend?: {
    data?: string[];
    bottom?: number | string;
    left?: string | number;
  };
  grid?: {
    left?: string | number;
    right?: string | number;
    top?: string | number;
    bottom?: string | number;
    containLabel?: boolean;
  };
  color?: string[];
  animation?: boolean;
  animationDuration?: number;
}

/**
 * Full ECharts option (generic)
 */
export type EChartsOption = echarts.EChartsOption;

/**
 * Widget definition for dashboard/report layouts
 */
export interface Widget {
  id: string;
  type: 'kpi' | 'chart' | 'table';
  chartType?: string; // e.g., 'V1GrowthLineChart', 'V2GDPCompositionChart', ...
  indicator?: IndicatorKey | string;
  country?: CountryCode | string;
  title?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

/**
 * react-grid-layout item (typed)
 */
export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

/**
 * Saved report layout configuration
 */
export interface SavedLayout {
  id: string;
  name: string;
  widgets: Widget[];
  layout: LayoutItem[];
  createdAt: string;
}

/**
 * Saved economic query
 */
export interface SavedQuery {
  id: string;
  name: string;
  query: string;
  workspaceId: string;
  createdAt?: string;
}

/**
 * Workspace filter configuration
 */
export interface WorkspaceFilters extends DataFilterOptions {
  // Additional workspace-specific filters if needed
}

