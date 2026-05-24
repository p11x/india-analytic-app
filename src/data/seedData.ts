// Seed data generation for economic indicators
import { EconomicDataset, Country, IndicatorMetadata, IndicatorDataPoint, CountryCode } from './types';

// Base country definitions
const BASE_COUNTRIES: Omit<Country, 'population'>[] = [
  { id: 'ind', name: 'India', code: 'IND', region: 'South Asia', incomeGroup: 'Lower middle income', currency: 'INR', capital: 'New Delhi' },
  { id: 'usa', name: 'United States', code: 'USA', region: 'North America', incomeGroup: 'High income', currency: 'USD', capital: 'Washington, D.C.' },
  { id: 'chn', name: 'China', code: 'CHN', region: 'East Asia', incomeGroup: 'Upper middle income', currency: 'CNY', capital: 'Beijing' },
  { id: 'deu', name: 'Germany', code: 'DEU', region: 'Europe', incomeGroup: 'High income', currency: 'EUR', capital: 'Berlin' },
  { id: 'jpn', name: 'Japan', code: 'JPN', region: 'East Asia', incomeGroup: 'High income', currency: 'JPY', capital: 'Tokyo' },
  { id: 'gbr', name: 'United Kingdom', code: 'GBR', region: 'Europe', incomeGroup: 'High income', currency: 'GBP', capital: 'London' },
];

// Years from 2026 to 2075 in 5-year intervals
export const YEARS = Array.from({ length: 11 }, (_, i) => 2026 + i * 5);

// Indicator definitions
export const INDICATOR_DEFINITIONS: IndicatorMetadata[] = [
  {
    id: 'gdp_nominal',
    name: 'GDP (Nominal)',
    category: 'GDP',
    description: 'Nominal GDP in billions USD',
    unit: { short: 'B USD', long: 'Billions US Dollars' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: true,
    color: '#3b82f6',
    trend: 'growth',
  },
  {
    id: 'gdp_per_capita',
    name: 'GDP per Capita',
    category: 'GDP',
    description: 'GDP per capita in USD',
    unit: { short: 'USD', long: 'US Dollars' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: true,
    color: '#8b5cf6',
    trend: 'growth',
  },
  {
    id: 'population',
    name: 'Population',
    category: 'Population',
    description: 'Total population in millions',
    unit: { short: 'M', long: 'Millions' },
    frequency: 'annual',
    source: 'UN Population Division',
    higherIsBetter: false,
    color: '#ef4444',
    trend: 'growth',
  },
  {
    id: 'unemployment',
    name: 'Unemployment Rate',
    category: 'Unemployment',
    description: 'Unemployment rate as percentage of labor force',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'ILO',
    higherIsBetter: false,
    color: '#f59e0b',
    trend: 'decline',
  },
  {
    id: 'inflation',
    name: 'Inflation Rate',
    category: 'Inflation',
    description: 'Annual inflation rate (CPI)',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#ec4899',
    trend: 'stable',
  },
  {
    id: 'exports',
    name: 'Exports of Goods and Services',
    category: 'Exports',
    description: 'Total exports in billions USD',
    unit: { short: 'B USD', long: 'Billions US Dollars' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: true,
    color: '#10b981',
    trend: 'growth',
  },
  {
    id: 'imports',
    name: 'Imports of Goods and Services',
    category: 'Imports',
    description: 'Total imports in billions USD',
    unit: { short: 'B USD', long: 'Billions US Dollars' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#f97316',
    trend: 'growth',
  },
  {
    id: 'trade_balance',
    name: 'Trade Balance',
    category: 'TradeBalance',
    description: 'Trade balance (exports - imports) in billions USD',
    unit: { short: 'B USD', long: 'Billions US Dollars' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: true,
    color: '#84cc16',
    trend: 'stable',
  },
  {
    id: 'fdi_inflow',
    name: 'FDI Inflow',
    category: 'FDI',
    description: 'Foreign direct investment inflows in billions USD',
    unit: { short: 'B USD', long: 'Billions US Dollars' },
    frequency: 'annual',
    source: 'UNCTAD',
    higherIsBetter: true,
    color: '#06b6d4',
    trend: 'growth',
  },
   {
     id: 'government_debt',
     name: 'Government Debt',
     category: 'GovernmentDebt',
     description: 'Government debt as % of GDP',
     unit: { short: '%', long: 'Percentage of GDP' },
     frequency: 'annual',
     source: 'IMF',
     higherIsBetter: false,
     color: '#a855f7',
     trend: 'stable',
   },
   {
     id: 'gdp_growth',
     name: 'GDP Growth Rate',
     category: 'GDP',
     description: 'Annual real GDP growth rate (%)',
     unit: { short: '%', long: 'Percentage' },
     frequency: 'annual',
     source: 'IMF',
     higherIsBetter: true,
     color: '#10b981',
     trend: 'stable',
   },
  {
    id: 'tax_revenue',
    name: 'Tax Revenue',
    category: 'TaxRevenue',
    description: 'Tax revenue as % of GDP',
    unit: { short: '%', long: 'Percentage of GDP' },
    frequency: 'annual',
    source: 'OECD',
    higherIsBetter: true,
    color: '#ec4899',
    trend: 'stable',
  },
  {
    id: 'interest_rate',
    name: 'Central Bank Interest Rate',
    category: 'InterestRate',
    description: 'Policy interest rate in percentage',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'Central Banks',
    higherIsBetter: false,
    color: '#f43f5e',
    trend: 'stable',
  },
  {
    id: 'exchange_rate',
    name: 'Exchange Rate',
    category: 'ExchangeRate',
    description: 'Exchange rate vs USD (local currency per USD)',
    unit: { short: 'LCY/USD', long: 'Local Currency per USD' },
    frequency: 'annual',
    source: 'IMF',
    higherIsBetter: false,
    color: '#0ea5e9',
    trend: 'stable',
  },
  {
    id: 'poverty_rate',
    name: 'Poverty Rate',
    category: 'PovertyRate',
    description: 'Population below national poverty line (%)',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#dc2626',
    trend: 'decline',
  },
  {
    id: 'gini',
    name: 'Gini Coefficient',
    category: 'GiniCoefficient',
    description: 'Income inequality measure (0-100)',
    unit: { short: 'index', long: 'Gini Index (0-100)' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#ca8a04',
    trend: 'stable',
  },
  {
    id: 'hdi',
    name: 'Human Development Index',
    category: 'HumanDevelopmentIndex',
    description: 'HDI composite index (0-1)',
    unit: { short: 'index', long: 'HDI Index' },
    frequency: 'annual',
    source: 'UNDP',
    higherIsBetter: true,
    color: '#16a34a',
    trend: 'growth',
  },
  {
    id: 'life_expectancy',
    name: 'Life Expectancy',
    category: 'LifeExpectancy',
    description: 'Life expectancy at birth (years)',
    unit: { short: 'years', long: 'Years' },
    frequency: 'annual',
    source: 'UN',
    higherIsBetter: true,
    color: '#dc2626',
    trend: 'growth',
  },
  {
    id: 'literacy_rate',
    name: 'Literacy Rate',
    category: 'LiteracyRate',
    description: 'Adult literacy rate (%)',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'UNESCO',
    higherIsBetter: true,
    color: '#7c3aed',
    trend: 'stable',
  },
  {
    id: 'internet_penetration',
    name: 'Internet Penetration',
    category: 'InternetPenetration',
    description: 'Internet users as % of population',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'ITU',
    higherIsBetter: true,
    color: '#06b6d4',
    trend: 'growth',
  },
  {
    id: 'mobile_penetration',
    name: 'Mobile Penetration',
    category: 'MobilePenetration',
    description: 'Mobile cellular subscriptions per 100 people',
    unit: { short: 'per 100', long: 'Subscriptions per 100 people' },
    frequency: 'annual',
    source: 'ITU',
    higherIsBetter: true,
    color: '#059669',
    trend: 'stable',
  },
  {
    id: 'energy_consumption',
    name: 'Energy Consumption',
    category: 'EnergyConsumption',
    description: 'Primary energy consumption in millions tons oil equivalent',
    unit: { short: 'Mtoe', long: 'Millions tons oil equivalent' },
    frequency: 'annual',
    source: 'IEA',
    higherIsBetter: false,
    color: '#f97316',
    trend: 'growth',
  },
  {
    id: 'co2_emissions',
    name: 'CO2 Emissions',
    category: 'CO2Emissions',
    description: 'CO2 emissions in millions tons',
    unit: { short: 'M tons', long: 'Millions tons' },
    frequency: 'annual',
    source: 'IEA',
    higherIsBetter: false,
    color: '#dc2626',
    trend: 'stable',
  },
  {
    id: 'renewable_energy',
    name: 'Renewable Energy Share',
    category: 'RenewableEnergyShare',
    description: 'Renewable energy as % of total energy consumption',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'IEA',
    higherIsBetter: true,
    color: '#10b981',
    trend: 'growth',
  },
  {
    id: 'research_spending',
    name: 'Research Spending',
    category: 'ResearchSpending',
    description: 'R&D spending as % of GDP',
    unit: { short: '%', long: 'Percentage of GDP' },
    frequency: 'annual',
    source: 'UNESCO',
    higherIsBetter: true,
    color: '#8b5cf6',
    trend: 'growth',
  },
  {
    id: 'patent_apps',
    name: 'Patent Applications',
    category: 'PatentApplications',
    description: 'Patent applications per million people',
    unit: { short: 'per M', long: 'Applications per million people' },
    frequency: 'annual',
    source: 'WIPO',
    higherIsBetter: true,
    color: '#f43f5e',
    trend: 'growth',
  },
  {
    id: 'urban_population',
    name: 'Urban Population',
    category: 'UrbanPopulation',
    description: 'Urban population as % of total',
    unit: { short: '%', long: 'Percentage' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#64748b',
    trend: 'growth',
  },
  {
    id: 'agricultural_value',
    name: 'Agricultural Value Added',
    category: 'AgriculturalValueAdded',
    description: 'Agriculture value added as % of GDP',
    unit: { short: '%', long: 'Percentage of GDP' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#16a34a',
    trend: 'decline',
  },
  {
    id: 'industrial_value',
    name: 'Industrial Value Added',
    category: 'IndustrialValueAdded',
    description: 'Industry value added as % of GDP',
    unit: { short: '%', long: 'Percentage of GDP' },
    frequency: 'annual',
    source: 'World Bank',
    higherIsBetter: false,
    color: '#f97316',
    trend: 'stable',
  },
];

// Population base values (in millions)
const POPULATION_BASE: Record<string, number> = {
  ind: 1417, // India
  usa: 339,  // USA
  chn: 1412, // China  
  deu: 84,   // Germany
  jpn: 123,  // Japan
  gbr: 68,   // UK
};

// GDP base values (in billions USD, 2025 ~ 2026)
const GDP_BASE: Record<string, number> = {
  ind: 3730,  // India
  usa: 27360, // USA
  chn: 17730, // China
  deu: 4260,  // Germany
  jpn: 4230,  // Japan
  gbr: 3130,  // UK
};

// GDP per capita base (USD)
const GDP_PER_CAPITA_BASE: Record<string, number> = {
  ind: 2635,
  usa: 80663,
  chn: 12559,
  deu: 50723,
  jpn: 34411,
  gbr: 46000,
  };

  // Helper: generate values with trend, volatility, and yearly noise
const generateTimeSeries = (
  baseValue: number,
  growthRate: number, // annual growth rate (decimal)
  years: number[],
  volatility: number,
  noise: number,
  isPercent: boolean = false
): number[] => {
  return years.map((_, i) => {
    const trendFactor = Math.pow(1 + growthRate, i * 5);
    const volFactor = 1 + (Math.random() - 0.5) * volatility;
    let value = baseValue * trendFactor * volFactor;
    // Add yearly noise
    const yearNoise = 1 + (Math.random() - 0.5) * noise;
    value *= yearNoise;
    // For percentages, keep in reasonable bounds
    if (isPercent) {
      value = Math.max(0.1, Math.min(99.9, value));
    }
    return Math.round(value * 100) / 100;
  });
};

// Generate seed data
export const generateSeedData = (): EconomicDataset => {
  const countries = BASE_COUNTRIES.map(c => ({
    ...c,
    population: POPULATION_BASE[c.id as keyof typeof POPULATION_BASE],
  }));

  const indicators = INDICATOR_DEFINITIONS;
  const data: IndicatorDataPoint[] = [];

  // Country-specific configurations
  const countryConfigs: Record<string, {
    gdpGrowth: number;
    popGrowth: number;
    inflationMean: number;
    unempBase: number;
    povertyBase: number;
    giniBase: number;
    hdiBase: number;
    lifeExpBase: number;
    literacyBase: number;
  }> = {
    ind: { 
      gdpGrowth: 0.065, popGrowth: 0.0085, inflationMean: 0.045, 
      unempBase: 6.5, povertyBase: 18, giniBase: 35, hdiBase: 0.645, 
      lifeExpBase: 70, literacyBase: 77 
    },
    usa: { 
      gdpGrowth: 0.021, popGrowth: 0.0065, inflationMean: 0.023, 
      unempBase: 3.6, povertyBase: 11.5, giniBase: 41, hdiBase: 0.921, 
      lifeExpBase: 77, literacyBase: 99 
    },
    chn: { 
      gdpGrowth: 0.042, popGrowth: 0.0008, inflationMean: 0.021, 
      unempBase: 5.1, povertyBase: 0.6, giniBase: 37, hdiBase: 0.788, 
      lifeExpBase: 78, literacyBase: 97 
    },
    deu: { 
      gdpGrowth: 0.015, popGrowth: 0.001, inflationMean: 0.022, 
      unempBase: 3.1, povertyBase: 15.7, giniBase: 31, hdiBase: 0.942, 
      lifeExpBase: 81, literacyBase: 99 
    },
    jpn: { 
      gdpGrowth: 0.011, popGrowth: -0.0045, inflationMean: 0.013, 
      unempBase: 2.5, povertyBase: 15.7, giniBase: 33, hdiBase: 0.925, 
      lifeExpBase: 84, literacyBase: 99 
    },
    gbr: { 
      gdpGrowth: 0.018, popGrowth: 0.004, inflationMean: 0.025, 
      unempBase: 3.8, povertyBase: 18.6, giniBase: 35, hdiBase: 0.929, 
      lifeExpBase: 81, literacyBase: 99 
    },
  };

   const addDataPoint = (countryCode: CountryCode, indicatorId: string, year: number, value: number) => {
     data.push({ year, value, countryCode, indicatorId });
   };

  countries.forEach(country => {
    const cfg = countryConfigs[country.id as keyof typeof countryConfigs];

    // Generate years series for each indicator
    indGen: for (const ind of indicators) {
      switch (ind.id) {
        case 'gdp_nominal':
          const gdpVals = generateTimeSeries(
            GDP_BASE[country.id as keyof typeof GDP_BASE],
            cfg.gdpGrowth, YEARS, 0.15, 0.08
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, gdpVals[i]));
          break;

        case 'gdp_per_capita':
          const gdppcVals = generateTimeSeries(
            GDP_PER_CAPITA_BASE[country.id as keyof typeof GDP_PER_CAPITA_BASE],
            cfg.gdpGrowth - cfg.popGrowth,
            YEARS, 0.12, 0.06
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, gdppcVals[i]));
          break;

        case 'population':
          const popVals = generateTimeSeries(
            POPULATION_BASE[country.id as keyof typeof POPULATION_BASE],
            cfg.popGrowth,
            YEARS, 0.03, 0.01
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(popVals[i])));
          break;

        case 'unemployment':
          const unempBase = cfg.unempBase + (Math.random() - 0.5) * 0.5;
          const unempVals = generateTimeSeries(
            unempBase,
            -0.015, // declining trend
            YEARS, 0.25, 0.15, true
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, unempVals[i]));
          break;

        case 'inflation':
          const infVals = generateTimeSeries(
            cfg.inflationMean,
            0,
            YEARS, 0.4, 0.2,
            true
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, infVals[i]));
          break;

        case 'exports':
          const exportBase = GDP_BASE[country.id as keyof typeof GDP_BASE] * (0.15 + Math.random() * 0.2);
          const exportVals = generateTimeSeries(
            exportBase,
            cfg.gdpGrowth * 1.1,
            YEARS, 0.2, 0.1
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(exportVals[i])));
          break;

        case 'imports':
          const importBase = GDP_BASE[country.id as keyof typeof GDP_BASE] * (0.18 + Math.random() * 0.2);
          const importVals = generateTimeSeries(
            importBase,
            cfg.gdpGrowth * 0.95,
            YEARS, 0.2, 0.1
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(importVals[i])));
          break;

        case 'trade_balance':
          // Computed from exports and imports data
          const expData = data.filter(d => d.indicatorId === 'exports' && d.countryCode === country.code);
          const impData = data.filter(d => d.indicatorId === 'imports' && d.countryCode === country.code);
          YEARS.forEach((y) => {
            const exp = expData.find(d => d.year === y)?.value || 0;
            const imp = impData.find(d => d.year === y)?.value || 0;
            addDataPoint(country.code, ind.id, y, Math.round(exp - imp));
          });
          break;

        case 'fdi_inflow':
          const fdiBase = GDP_BASE[country.id as keyof typeof GDP_BASE] * 0.02;
          const fdiVals = generateTimeSeries(fdiBase, 0.03, YEARS, 0.3, 0.15);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(fdiVals[i])));
          break;

         case 'government_debt':
           const debtBase = 45 + (Math.random() - 0.5) * 20;
           const debtVals = generateTimeSeries(
             debtBase,
             0.005,
             YEARS,
             0.1,
             0.05, true
           );
           YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, debtVals[i]));
           break;

         case 'gdp_growth':
           const gdpGrowthBase = cfg.gdpGrowth;
           const gdpGrowthVals = generateTimeSeries(
             gdpGrowthBase,
             0,
             YEARS,
             0.2,
             0.08, true
           );
           YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, gdpGrowthVals[i]));
           break;

         case 'tax_revenue':
          const taxBase = 25 + (Math.random() - 0.5) * 8;
          const taxVals = generateTimeSeries(
            taxBase,
            0.003,
            YEARS, 0.08, 0.03, true
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, taxVals[i]));
          break;

        case 'interest_rate':
          const irBase = 2 + (Math.random() - 0.5) * 4;
          const irVals = generateTimeSeries(
            irBase,
            -0.005,
            YEARS, 0.3, 0.15, true
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, irVals[i]));
          break;

        case 'exchange_rate':
          const erBase = { ind: 82, usa: 1, chn: 7.1, deu: 0.92, jpn: 150, gbr: 0.78 }[country.id] || 1;
          const erVals = generateTimeSeries(
            erBase,
            country.id === 'usa' ? 0 : (country.id === 'jpn' ? 0.005 : 0.008),
            YEARS, 0.15, 0.08
          );
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, erVals[i]));
          break;

        case 'poverty_rate':
          const povBase = cfg.povertyBase;
          const povVals = generateTimeSeries(povBase, -0.04, YEARS, 0.1, 0.05, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, povVals[i]));
          break;

        case 'gini':
          const giniBase = cfg.giniBase;
          const giniVals = generateTimeSeries(giniBase, 0.002, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, giniVals[i]));
          break;

        case 'hdi':
          const hdiBase = cfg.hdiBase;
          const hdiVals = generateTimeSeries(hdiBase, 0.006, YEARS, 0.02, 0.01);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, hdiVals[i]));
          break;

        case 'life_expectancy':
          const leBase = cfg.lifeExpBase;
          const leVals = generateTimeSeries(leBase, 0.004, YEARS, 0.05, 0.02);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, leVals[i]));
          break;

        case 'literacy_rate':
          const litBase = cfg.literacyBase;
          const litVals = generateTimeSeries(litBase, 0.001, YEARS, 0.02, 0.01, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, litVals[i]));
          break;

        case 'internet_penetration':
          const ipBase = { ind: 45, usa: 92, chn: 72, deu: 92, jpn: 93, gbr: 96 }[country.id] || 70;
          const ipVals = generateTimeSeries(ipBase, 0.025, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, ipVals[i]));
          break;

        case 'mobile_penetration':
          const mpBase = { ind: 85, usa: 105, chn: 120, deu: 115, jpn: 140, gbr: 118 }[country.id] || 100;
          const mpVals = generateTimeSeries(mpBase, 0.01, YEARS, 0.05, 0.02);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, mpVals[i]));
          break;

        case 'energy_consumption':
          const enBase = { ind: 950, usa: 2200, chn: 3400, deu: 320, jpn: 170, gbr: 180 }[country.id] || 500;
          const enVals = generateTimeSeries(enBase, 0.02, YEARS, 0.15, 0.08);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(enVals[i])));
          break;

        case 'co2_emissions':
          const co2Base = { ind: 2700, usa: 4800, chn: 11000, deu: 650, jpn: 1050, gbr: 400 }[country.id] || 500;
          const co2Vals = generateTimeSeries(co2Base, 0.0, YEARS, 0.1, 0.05);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(co2Vals[i])));
          break;

        case 'renewable_energy':
          const reBase = { ind: 25, usa: 13, chn: 16, deu: 42, jpn: 20, gbr: 38 }[country.id] || 20;
          const reVals = generateTimeSeries(reBase, 0.04, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, reVals[i]));
          break;

        case 'research_spending':
          const rsBase = { ind: 0.7, usa: 3.5, chn: 2.4, deu: 3.1, jpn: 3.3, gbr: 1.7 }[country.id] || 2;
          const rsVals = generateTimeSeries(rsBase, 0.025, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, rsVals[i]));
          break;

        case 'patent_apps':
          const paBase = { ind: 15, usa: 160, chn: 120, deu: 350, jpn: 280, gbr: 55 }[country.id] || 50;
          const paVals = generateTimeSeries(paBase, 0.035, YEARS, 0.2, 0.1);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, paVals[i]));
          break;

        case 'urban_population':
          const upBase = { ind: 36, usa: 83, chn: 63, deu: 78, jpn: 92, gbr: 84 }[country.id] || 50;
          const upVals = generateTimeSeries(upBase, 0.012, YEARS, 0.05, 0.02, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, upVals[i]));
          break;

        case 'agricultural_value':
          const avBase = { ind: 18, usa: 0.9, chn: 7.5, deu: 0.8, jpn: 1.0, gbr: 0.6 }[country.id] || 5;
          const avVals = generateTimeSeries(avBase, -0.015, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, avVals[i]));
          break;

        case 'industrial_value':
          const ivBase = { ind: 25, usa: 18, chn: 38, deu: 23, jpn: 21, gbr: 15 }[country.id] || 20;
          const ivVals = generateTimeSeries(ivBase, 0.005, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, ivVals[i]));
          break;
      }
    }
  });

  const dataset: EconomicDataset = {
    countries,
    indicators,
    data,
    generatedAt: new Date().toISOString(),
    version: '1.0.0',
    timeRange: {
      startYear: 2026,
      endYear: 2075,
      interval: 5,
    },
  };

  return dataset;
};

// Pre-generated seed data instance (generated at build time)
export const SEED_DATA: EconomicDataset = generateSeedData();
