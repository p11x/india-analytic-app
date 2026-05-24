/**
 * Script to generate fallback-data.json
 * Run with: node scripts/generate-fallback-data.js
 * This will write a complete dataset to public/fallback-data.json
 */

const fs = require('fs');
const path = require('path');

// ============================================================================
// Seed data generation logic (duplicated from src/data/seedData.ts)
// ============================================================================

const BASE_COUNTRIES = [
  { id: 'ind', name: 'India', code: 'IND', region: 'South Asia', incomeGroup: 'Lower middle income', currency: 'INR', capital: 'New Delhi' },
  { id: 'usa', name: 'United States', code: 'USA', region: 'North America', incomeGroup: 'High income', currency: 'USD', capital: 'Washington, D.C.' },
  { id: 'chn', name: 'China', code: 'CHN', region: 'East Asia', incomeGroup: 'Upper middle income', currency: 'CNY', capital: 'Beijing' },
  { id: 'deu', name: 'Germany', code: 'DEU', region: 'Europe', incomeGroup: 'High income', currency: 'EUR', capital: 'Berlin' },
  { id: 'jpn', name: 'Japan', code: 'JPN', region: 'East Asia', incomeGroup: 'High income', currency: 'JPY', capital: 'Tokyo' },
  { id: 'gbr', name: 'United Kingdom', code: 'GBR', region: 'Europe', incomeGroup: 'High income', currency: 'GBP', capital: 'London' },
];

const YEARS = Array.from({ length: 11 }, (_, i) => 2026 + i * 5);

const INDICATOR_DEFINITIONS = [
  { id: 'gdp_nominal', name: 'GDP (Nominal)', category: 'GDP', unit: { short: 'B USD', long: 'Billions US Dollars' }, color: '#3b82f6' },
  { id: 'gdp_per_capita', name: 'GDP per Capita', category: 'GDP', unit: { short: 'USD', long: 'US Dollars' }, color: '#8b5cf6' },
  { id: 'population', name: 'Population', category: 'Population', unit: { short: 'M', long: 'Millions' }, color: '#ef4444' },
  { id: 'unemployment', name: 'Unemployment Rate', category: 'Unemployment', unit: { short: '%', long: 'Percentage' }, color: '#f59e0b' },
  { id: 'inflation', name: 'Inflation Rate', category: 'Inflation', unit: { short: '%', long: 'Percentage' }, color: '#ec4899' },
  { id: 'exports', name: 'Exports', category: 'Exports', unit: { short: 'B USD', long: 'Billions US Dollars' }, color: '#10b981' },
  { id: 'imports', name: 'Imports', category: 'Imports', unit: { short: 'B USD', long: 'Billions US Dollars' }, color: '#f97316' },
  { id: 'trade_balance', name: 'Trade Balance', category: 'TradeBalance', unit: { short: 'B USD', long: 'Billions US Dollars' }, color: '#84cc16' },
  { id: 'fdi_inflow', name: 'FDI Inflow', category: 'FDI', unit: { short: 'B USD', long: 'Billions US Dollars' }, color: '#06b6d4' },
  { id: 'government_debt', name: 'Government Debt', category: 'GovernmentDebt', unit: { short: '%', long: 'Percentage of GDP' }, color: '#a855f7' },
  { id: 'tax_revenue', name: 'Tax Revenue', category: 'TaxRevenue', unit: { short: '%', long: 'Percentage of GDP' }, color: '#ec4899' },
  { id: 'interest_rate', name: 'Central Bank Interest Rate', category: 'InterestRate', unit: { short: '%', long: 'Percentage' }, color: '#f43f5e' },
  { id: 'exchange_rate', name: 'Exchange Rate', category: 'ExchangeRate', unit: { short: 'LCY/USD', long: 'Local Currency per USD' }, color: '#0ea5e9' },
  { id: 'poverty_rate', name: 'Poverty Rate', category: 'PovertyRate', unit: { short: '%', long: 'Percentage' }, color: '#dc2626' },
  { id: 'gini', name: 'Gini Coefficient', category: 'GiniCoefficient', unit: { short: 'index', long: 'Gini Index (0-100)' }, color: '#ca8a04' },
  { id: 'hdi', name: 'Human Development Index', category: 'HumanDevelopmentIndex', unit: { short: 'index', long: 'HDI Index' }, color: '#16a34a' },
  { id: 'life_expectancy', name: 'Life Expectancy', category: 'LifeExpectancy', unit: { short: 'years', long: 'Years' }, color: '#dc2626' },
  { id: 'literacy_rate', name: 'Literacy Rate', category: 'LiteracyRate', unit: { short: '%', long: 'Percentage' }, color: '#7c3aed' },
  { id: 'internet_penetration', name: 'Internet Penetration', category: 'InternetPenetration', unit: { short: '%', long: 'Percentage' }, color: '#06b6d4' },
  { id: 'mobile_penetration', name: 'Mobile Penetration', category: 'MobilePenetration', unit: { short: 'per 100', long: 'Subscriptions per 100 people' }, color: '#059669' },
  { id: 'energy_consumption', name: 'Energy Consumption', category: 'EnergyConsumption', unit: { short: 'Mtoe', long: 'Millions tons oil equivalent' }, color: '#f97316' },
  { id: 'co2_emissions', name: 'CO2 Emissions', category: 'CO2Emissions', unit: { short: 'M tons', long: 'Millions tons' }, color: '#dc2626' },
  { id: 'renewable_energy', name: 'Renewable Energy Share', category: 'RenewableEnergyShare', unit: { short: '%', long: 'Percentage' }, color: '#10b981' },
  { id: 'research_spending', name: 'Research Spending', category: 'ResearchSpending', unit: { short: '%', long: 'Percentage of GDP' }, color: '#8b5cf6' },
  { id: 'patent_apps', name: 'Patent Applications', category: 'PatentApplications', unit: { short: 'per M', long: 'Applications per million people' }, color: '#f43f5e' },
  { id: 'urban_population', name: 'Urban Population', category: 'UrbanPopulation', unit: { short: '%', long: 'Percentage' }, color: '#64748b' },
  { id: 'agricultural_value', name: 'Agricultural Value Added', category: 'AgriculturalValueAdded', unit: { short: '%', long: 'Percentage of GDP' }, color: '#16a34a' },
  { id: 'industrial_value', name: 'Industrial Value Added', category: 'IndustrialValueAdded', unit: { short: '%', long: 'Percentage of GDP' }, color: '#f97316' },
];

const POPULATION_BASE = { ind: 1417, usa: 339, chn: 1412, deu: 84, jpn: 123, gbr: 68 };
const GDP_BASE = { ind: 3730, usa: 27360, chn: 17730, deu: 4260, jpn: 4230, gbr: 3130 };
const GDP_PER_CAPITA_BASE = { ind: 2635, usa: 80663, chn: 12559, deu: 50723, jpn: 34411, gbr: 46000 };

function randomFluctuation(base, volatility) {
  return base * (1 + (Math.random() - 0.5) * volatility);
}

function generateTimeSeries(baseValue, growthRate, years, volatility, noise, isPercent = false) {
  return years.map((_, i) => {
    const trendFactor = Math.pow(1 + growthRate, i * 5);
    const volFactor = 1 + (Math.random() - 0.5) * volatility;
    let value = baseValue * trendFactor * volFactor;
    const yearNoise = 1 + (Math.random() - 0.5) * noise;
    value *= yearNoise;
    if (isPercent) {
      value = Math.max(0.1, Math.min(99.9, value));
    }
    return Math.round(value * 100) / 100;
  });
}

function generateSeedData() {
  const countries = BASE_COUNTRIES.map(c => ({
    ...c,
    population: POPULATION_BASE[c.id],
  }));

  const indicators = INDICATOR_DEFINITIONS;
  const data = [];

  const countryConfigs = {
    ind: { gdpGrowth: 0.065, popGrowth: 0.0085, inflationMean: 0.045, unempBase: 6.5, povertyBase: 18, giniBase: 35, hdiBase: 0.645, lifeExpBase: 70, literacyBase: 77 },
    usa: { gdpGrowth: 0.021, popGrowth: 0.0065, inflationMean: 0.023, unempBase: 3.6, povertyBase: 11.5, giniBase: 41, hdiBase: 0.921, lifeExpBase: 77, literacyBase: 99 },
    chn: { gdpGrowth: 0.042, popGrowth: 0.0008, inflationMean: 0.021, unempBase: 5.1, povertyBase: 0.6, giniBase: 37, hdiBase: 0.788, lifeExpBase: 78, literacyBase: 97 },
    deu: { gdpGrowth: 0.015, popGrowth: 0.001, inflationMean: 0.022, unempBase: 3.1, povertyBase: 15.7, giniBase: 31, hdiBase: 0.942, lifeExpBase: 81, literacyBase: 99 },
    jpn: { gdpGrowth: 0.011, popGrowth: -0.0045, inflationMean: 0.013, unempBase: 2.5, povertyBase: 15.7, giniBase: 33, hdiBase: 0.925, lifeExpBase: 84, literacyBase: 99 },
    gbr: { gdpGrowth: 0.018, popGrowth: 0.004, inflationMean: 0.025, unempBase: 3.8, povertyBase: 18.6, giniBase: 35, hdiBase: 0.929, lifeExpBase: 81, literacyBase: 99 },
  };

  const addDataPoint = (countryCode, indicatorId, year, value) => {
    data.push({ year, value, countryCode, indicatorId });
  };

  countries.forEach(country => {
    const cfg = countryConfigs[country.id];
    for (const ind of indicators) {
      switch (ind.id) {
        case 'gdp_nominal': {
          const vals = generateTimeSeries(GDP_BASE[country.id], cfg.gdpGrowth, YEARS, 0.15, 0.08);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'gdp_per_capita': {
          const vals = generateTimeSeries(GDP_PER_CAPITA_BASE[country.id], cfg.gdpGrowth - cfg.popGrowth, YEARS, 0.12, 0.06);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'population': {
          const vals = generateTimeSeries(POPULATION_BASE[country.id], cfg.popGrowth, YEARS, 0.03, 0.01);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'unemployment': {
          const unempBase = cfg.unempBase + (Math.random() - 0.5) * 0.5;
          const vals = generateTimeSeries(unempBase, -0.015, YEARS, 0.25, 0.15, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'inflation': {
          const vals = generateTimeSeries(cfg.inflationMean, 0, YEARS, 0.4, 0.2, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'exports': {
          const exportBase = GDP_BASE[country.id] * (0.15 + Math.random() * 0.2);
          const vals = generateTimeSeries(exportBase, cfg.gdpGrowth * 1.1, YEARS, 0.2, 0.1);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'imports': {
          const importBase = GDP_BASE[country.id] * (0.18 + Math.random() * 0.2);
          const vals = generateTimeSeries(importBase, cfg.gdpGrowth * 0.95, YEARS, 0.2, 0.1);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'trade_balance': {
          const expData = data.filter(d => d.indicatorId === 'exports' && d.countryCode === country.code);
          const impData = data.filter(d => d.indicatorId === 'imports' && d.countryCode === country.code);
          YEARS.forEach((y, i) => {
            const exp = expData.find(d => d.year === y)?.value || 0;
            const imp = impData.find(d => d.year === y)?.value || 0;
            addDataPoint(country.code, ind.id, y, Math.round(exp - imp));
          });
          break;
        }
        case 'fdi_inflow': {
          const fdiBase = GDP_BASE[country.id] * 0.02;
          const vals = generateTimeSeries(fdiBase, 0.03, YEARS, 0.3, 0.15);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'government_debt': {
          const debtBase = 45 + (Math.random() - 0.5) * 20;
          const vals = generateTimeSeries(debtBase, 0.005, YEARS, 0.1, 0.05, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'tax_revenue': {
          const taxBase = 25 + (Math.random() - 0.5) * 8;
          const vals = generateTimeSeries(taxBase, 0.003, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'interest_rate': {
          const irBase = 2 + (Math.random() - 0.5) * 4;
          const vals = generateTimeSeries(irBase, -0.005, YEARS, 0.3, 0.15, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'exchange_rate': {
          const erBase = { ind: 82, usa: 1, chn: 7.1, deu: 0.92, jpn: 150, gbr: 0.78 }[country.id] || 1;
          const erVals = generateTimeSeries(erBase, country.id === 'usa' ? 0 : (country.id === 'jpn' ? 0.005 : 0.008), YEARS, 0.15, 0.08);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, erVals[i]));
          break;
        }
        case 'poverty_rate': {
          const povBase = cfg.povertyBase;
          const vals = generateTimeSeries(povBase, -0.04, YEARS, 0.1, 0.05, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'gini': {
          const giniBase = cfg.giniBase;
          const vals = generateTimeSeries(giniBase, 0.002, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'hdi': {
          const hdiBase = cfg.hdiBase;
          const vals = generateTimeSeries(hdiBase, 0.006, YEARS, 0.02, 0.01);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'life_expectancy': {
          const leBase = cfg.lifeExpBase;
          const vals = generateTimeSeries(leBase, 0.004, YEARS, 0.05, 0.02);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'literacy_rate': {
          const litBase = cfg.literacyBase;
          const vals = generateTimeSeries(litBase, 0.001, YEARS, 0.02, 0.01, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'internet_penetration': {
          const ipBase = { ind: 45, usa: 92, chn: 72, deu: 92, jpn: 93, gbr: 96 }[country.id] || 70;
          const vals = generateTimeSeries(ipBase, 0.025, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'mobile_penetration': {
          const mpBase = { ind: 85, usa: 105, chn: 120, deu: 115, jpn: 140, gbr: 118 }[country.id] || 100;
          const vals = generateTimeSeries(mpBase, 0.01, YEARS, 0.05, 0.02);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'energy_consumption': {
          const enBase = { ind: 950, usa: 2200, chn: 3400, deu: 320, jpn: 170, gbr: 180 }[country.id] || 500;
          const vals = generateTimeSeries(enBase, 0.02, YEARS, 0.15, 0.08);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'co2_emissions': {
          const co2Base = { ind: 2700, usa: 4800, chn: 11000, deu: 650, jpn: 1050, gbr: 400 }[country.id] || 500;
          const vals = generateTimeSeries(co2Base, 0.0, YEARS, 0.1, 0.05);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, Math.round(vals[i])));
          break;
        }
        case 'renewable_energy': {
          const reBase = { ind: 25, usa: 13, chn: 16, deu: 42, jpn: 20, gbr: 38 }[country.id] || 20;
          const vals = generateTimeSeries(reBase, 0.04, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'research_spending': {
          const rsBase = { ind: 0.7, usa: 3.5, chn: 2.4, deu: 3.1, jpn: 3.3, gbr: 1.7 }[country.id] || 2;
          const vals = generateTimeSeries(rsBase, 0.025, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'patent_apps': {
          const paBase = { ind: 15, usa: 160, chn: 120, deu: 350, jpn: 280, gbr: 55 }[country.id] || 50;
          const vals = generateTimeSeries(paBase, 0.035, YEARS, 0.2, 0.1);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'urban_population': {
          const upBase = { ind: 36, usa: 83, chn: 63, deu: 78, jpn: 92, gbr: 84 }[country.id] || 50;
          const vals = generateTimeSeries(upBase, 0.012, YEARS, 0.05, 0.02, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'agricultural_value': {
          const avBase = { ind: 18, usa: 0.9, chn: 7.5, deu: 0.8, jpn: 1.0, gbr: 0.6 }[country.id] || 5;
          const vals = generateTimeSeries(avBase, -0.015, YEARS, 0.08, 0.03, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
        case 'industrial_value': {
          const ivBase = { ind: 25, usa: 18, chn: 38, deu: 23, jpn: 21, gbr: 15 }[country.id] || 20;
          const vals = generateTimeSeries(ivBase, 0.005, YEARS, 0.1, 0.04, true);
          YEARS.forEach((y, i) => addDataPoint(country.code, ind.id, y, vals[i]));
          break;
        }
      }
    }
  });

  return {
    countries,
    indicators,
    data,
    generatedAt: new Date().toISOString(),
    version: '1.0.0',
    timeRange: { startYear: 2026, endYear: 2075, interval: 5 },
  };
}

// Generate and write
const dataset = generateSeedData();
const outputDir = path.resolve(__dirname, '..', 'public');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}
const outputPath = path.join(outputDir, 'fallback-data.json');
fs.writeFileSync(outputPath, JSON.stringify(dataset, null, 2));
console.log('Generated fallback-data.json at', outputPath);
