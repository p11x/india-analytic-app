function lerp(start: number, end: number, t: number): number {
  return parseFloat((start + (end - start) * t).toFixed(3));
}

export function buildChartData(
  projections: Record<string, { start: number; end: number }> = {}
): Array<{ year: number; India: number; USA: number; China: number; Germany: number; Japan: number; UK: number }> {
  if (!projections) return [];
  const years = Array.from({ length: 50 }, (_, i) => 2026 + i);
  const nameMap: Record<string, string> = {
    IND: 'India',
    USA: 'USA',
    CHN: 'China',
    DEU: 'Germany',
    JPN: 'Japan',
    GBR: 'UK',
  };
  return years.map(year => {
    const t = (year - 2026) / 49;
    const entry: Record<string, number | string> = { year };
    Object.entries(projections).forEach(([code, { start, end }]) => {
      const value = lerp(start, end, t);
      entry[nameMap[code] || code] = value;
    });
    return entry as { year: number; India: number; USA: number; China: number; Germany: number; Japan: number; UK: number };
  });
}

export const economyProjections = {
  gdpPerCapita: {
    IND: { start: 2800, end: 12000 },
    USA: { start: 82000, end: 130000 },
    CHN: { start: 13500, end: 35000 },
    DEU: { start: 55000, end: 80000 },
    JPN: { start: 34000, end: 45000 },
    GBR: { start: 48000, end: 70000 }
  },
  unemployment: {
    IND: { start: 7.8, end: 5.5 },
    USA: { start: 4.2, end: 4.0 },
    CHN: { start: 5.1, end: 6.0 },
    DEU: { start: 3.0, end: 3.2 },
    JPN: { start: 2.6, end: 3.5 },
    GBR: { start: 4.4, end: 4.2 }
  },
  governmentDebt: {
    IND: { start: 84, end: 65 },
    USA: { start: 124, end: 180 },
    CHN: { start: 88, end: 130 },
    DEU: { start: 63, end: 45 },
    JPN: { start: 255, end: 200 },
    GBR: { start: 100, end: 75 }
  },
  tradeBalance: {
    IND: { start: -1.8, end: -0.8 },
    USA: { start: -3.2, end: -3.0 },
    CHN: { start: 2.1, end: 0.8 },
    DEU: { start: 4.5, end: 2.5 },
    JPN: { start: 1.2, end: 0.5 },
    GBR: { start: -2.8, end: -2.5 }
  },
  fdiInflow: {
    IND: { start: 2.1, end: 3.5 },
    USA: { start: 1.8, end: 1.9 },
    CHN: { start: 1.2, end: 0.8 },
    DEU: { start: 1.5, end: 1.6 },
    JPN: { start: 0.5, end: 1.2 },
    GBR: { start: 2.8, end: 2.6 }
  },
  exports: {
    IND: { start: 21, end: 32 },
    USA: { start: 11, end: 15 },
    CHN: { start: 20, end: 16 },
    DEU: { start: 47, end: 45 },
    JPN: { start: 21, end: 22 },
    GBR: { start: 32, end: 30 }
  },
  imports: {
    IND: { start: 25, end: 33 },
    USA: { start: 15, end: 18 },
    CHN: { start: 18, end: 20 },
    DEU: { start: 41, end: 42 },
    JPN: { start: 19, end: 22 },
    GBR: { start: 35, end: 38 }
  },
  populationGrowth: {
    IND: { start: 0.8, end: 0.1 },
    USA: { start: 0.5, end: 0.4 },
    CHN: { start: -0.1, end: -0.4 },
    DEU: { start: 0.1, end: -0.2 },
    JPN: { start: -0.5, end: -0.7 },
    GBR: { start: 0.4, end: 0.3 }
  },
  currentAccount: {
    IND: { start: -1.5, end: -0.5 },
    USA: { start: -3.5, end: -3.2 },
    CHN: { start: 1.5, end: 0.5 },
    DEU: { start: 4.0, end: 2.0 },
    JPN: { start: 2.5, end: 1.5 },
    GBR: { start: -3.0, end: -2.8 }
  },
  interestRate: {
    IND: { start: 6.5, end: 4.5 },
    USA: { start: 5.0, end: 3.5 },
    CHN: { start: 3.5, end: 3.2 },
    DEU: { start: 3.0, end: 2.5 },
    JPN: { start: 0.5, end: 1.5 },
    GBR: { start: 5.0, end: 3.5 }
  },
  hdi: {
    IND: { start: 0.644, end: 0.800 },
    USA: { start: 0.927, end: 0.960 },
    CHN: { start: 0.788, end: 0.880 },
    DEU: { start: 0.942, end: 0.970 },
    JPN: { start: 0.920, end: 0.955 },
    GBR: { start: 0.932, end: 0.962 }
  },
  inflation: {
    IND: { start: 5.5, end: 4.0 },
    USA: { start: 3.2, end: 2.2 },
    CHN: { start: 1.8, end: 2.0 },
    DEU: { start: 2.5, end: 2.0 },
    JPN: { start: 2.8, end: 1.8 },
    GBR: { start: 4.0, end: 2.3 }
  },
  employmentRate: {
    IND: { start: 48.5, end: 52.0 },
    USA: { start: 62.2, end: 63.5 },
    CHN: { start: 67.8, end: 66.0 },
    DEU: { start: 76.5, end: 75.5 },
    JPN: { start: 75.0, end: 73.5 },
    GBR: { start: 75.2, end: 74.5 }
  },
  manufacturing: {
    IND: { start: 17.5, end: 22.0 },
    USA: { start: 11.2, end: 12.5 },
    CHN: { start: 28.5, end: 25.0 },
    DEU: { start: 22.8, end: 21.0 },
    JPN: { start: 20.8, end: 20.0 },
    GBR: { start: 10.5, end: 10.2 }
  },
  services: {
    IND: { start: 54.0, end: 58.0 },
    USA: { start: 77.5, end: 80.0 },
    CHN: { start: 54.3, end: 60.0 },
    DEU: { start: 69.0, end: 72.0 },
    JPN: { start: 70.5, end: 73.0 },
    GBR: { start: 71.5, end: 73.5 }
  },
  researchSpending: {
    IND: { start: 0.7, end: 2.0 },
    USA: { start: 3.1, end: 3.4 },
    CHN: { start: 2.4, end: 3.0 },
    DEU: { start: 3.2, end: 3.5 },
    JPN: { start: 3.4, end: 3.8 },
    GBR: { start: 2.8, end: 3.2 }
  },
  urbanPopulation: {
    IND: { start: 36, end: 55 },
    USA: { start: 83, end: 86 },
    CHN: { start: 65, end: 80 },
    DEU: { start: 77, end: 82 },
    JPN: { start: 92, end: 94 },
    GBR: { start: 84, end: 87 }
  },
  fertilityRate: {
    IND: { start: 2.1, end: 1.8 },
    USA: { start: 1.8, end: 1.7 },
    CHN: { start: 1.3, end: 1.2 },
    DEU: { start: 1.5, end: 1.4 },
    JPN: { start: 1.3, end: 1.2 },
    GBR: { start: 1.7, end: 1.6 }
  },
  lifeExpectancy: {
    IND: { start: 72, end: 78 },
    USA: { start: 79, end: 82 },
    CHN: { start: 78, end: 82 },
    DEU: { start: 81, end: 83 },
    JPN: { start: 84, end: 86 },
    GBR: { start: 81, end: 83 }
  },
  medianAge: {
    IND: { start: 30, end: 38 },
    USA: { start: 39, end: 42 },
    CHN: { start: 39, end: 48 },
    DEU: { start: 47, end: 50 },
    JPN: { start: 49, end: 53 },
    GBR: { start: 41, end: 44 }
  },
  dependencyRatio: {
    IND: { start: 0.45, end: 0.55 },
    USA: { start: 0.60, end: 0.70 },
    CHN: { start: 0.55, end: 0.70 },
    DEU: { start: 0.65, end: 0.75 },
    JPN: { start: 0.70, end: 0.80 },
    GBR: { start: 0.60, end: 0.68 }
  },
  population: {
    IND: { start: 1400, end: 1600 },
    USA: { start: 340, end: 380 },
    CHN: { start: 1410, end: 1350 },
    DEU: { start: 84, end: 82 },
    JPN: { start: 125, end: 120 },
    GBR: { start: 67, end: 70 }
  },
  remittances: {
    IND: { start: 87, end: 120 },
    USA: { start: -30, end: -35 },
    CHN: { start: -5, end: -10 },
    DEU: { start: 40, end: 35 },
    JPN: { start: 20, end: 15 },
    GBR: { start: 5, end: 3 }
  },
  servicesBalance: {
    IND: { start: 90, end: 110 },
    USA: { start: 80, end: 85 },
    CHN: { start: 25, end: 35 },
    DEU: { start: 120, end: 130 },
    JPN: { start: 45, end: 50 },
    GBR: { start: 120, end: 125 }
  },
  fxReserves: {
    IND: { start: 600, end: 800 },
    USA: { start: 140, end: 180 },
    CHN: { start: 3200, end: 4000 },
    DEU: { start: 200, end: 250 },
    JPN: { start: 1300, end: 1600 },
    GBR: { start: 200, end: 220 }
  },
  fiscalDeficit: {
    IND: { start: 5.8, end: 4.0 },
    USA: { start: 5.5, end: 6.0 },
    CHN: { start: 3.8, end: 4.5 },
    DEU: { start: 2.5, end: 2.0 },
    JPN: { start: 4.5, end: 5.5 },
    GBR: { start: 4.0, end: 4.5 }
  },
  taxRevenue: {
    IND: { start: 17.5, end: 20.0 },
    USA: { start: 27.0, end: 28.5 },
    CHN: { start: 20.0, end: 24.0 },
    DEU: { start: 38.0, end: 40.0 },
    JPN: { start: 31.0, end: 32.5 },
    GBR: { start: 33.0, end: 35.0 }
  },
  governmentExpenditure: {
    IND: { start: 13.5, end: 15.0 },
    USA: { start: 37.5, end: 40.0 },
    CHN: { start: 35.0, end: 38.0 },
    DEU: { start: 44.5, end: 46.0 },
    JPN: { start: 42.0, end: 44.0 },
    GBR: { start: 44.0, end: 46.0 }
  },
  primaryBalance: {
    IND: { start: 1.0, end: 2.0 },
    USA: { start: -1.5, end: -2.0 },
    CHN: { start: 0.5, end: 0.8 },
    DEU: { start: 1.5, end: 1.8 },
    JPN: { start: 0.2, end: -0.5 },
    GBR: { start: -0.5, end: 0.0 }
  },
  interestPayments: {
    IND: { start: 2.8, end: 2.0 },
    USA: { start: 2.0, end: 3.0 },
    CHN: { start: 1.5, end: 2.0 },
    DEU: { start: 1.5, end: 1.8 },
    JPN: { start: 1.2, end: 1.5 },
    GBR: { start: 2.5, end: 2.5 }
  },
  gdpTotal: {
    IND: { start: 3.7, end: 12.0 },
    USA: { start: 27.4, end: 48.0 },
    CHN: { start: 17.7, end: 35.0 },
    DEU: { start: 4.3, end: 8.5 },
    JPN: { start: 4.2, end: 7.0 },
    GBR: { start: 3.1, end: 6.5 }
  },
  economicComplexity: {
    IND: { start: -0.25, end: 0.15 },
    USA: { start: 1.65, end: 2.10 },
    CHN: { start: 1.05, end: 1.40 },
    DEU: { start: 1.85, end: 2.30 },
    JPN: { start: 1.45, end: 1.85 },
    GBR: { start: 1.25, end: 1.70 }
  },
  termsOfTrade: {
    IND: { start: 98, end: 108 },
    USA: { start: 102, end: 105 },
    CHN: { start: 95, end: 100 },
    DEU: { start: 100, end: 103 },
    JPN: { start: 98, end: 102 },
    GBR: { start: 100, end: 103 }
  },
  exportDiversification: {
    IND: { start: 0.45, end: 0.75 },
    USA: { start: 0.82, end: 0.88 },
    CHN: { start: 0.75, end: 0.82 },
    DEU: { start: 0.90, end: 0.94 },
    JPN: { start: 0.85, end: 0.90 },
    GBR: { start: 0.80, end: 0.86 }
  },
  importSubstitution: {
    IND: { start: 0.62, end: 0.80 },
    USA: { start: 0.88, end: 0.93 },
    CHN: { start: 0.85, end: 0.92 },
    DEU: { start: 0.92, end: 0.95 },
    JPN: { start: 0.87, end: 0.92 },
    GBR: { start: 0.85, end: 0.90 }
  },
  laborProductivity: {
    IND: { start: 9500, end: 22000 },
    USA: { start: 135000, end: 190000 },
    CHN: { start: 28000, end: 55000 },
    DEU: { start: 110000, end: 155000 },
    JPN: { start: 85000, end: 115000 },
    GBR: { start: 95000, end: 125000 }
  },
  capitalFormation: {
    IND: { start: 31.0, end: 34.0 },
    USA: { start: 21.0, end: 22.5 },
    CHN: { start: 42.0, end: 36.0 },
    DEU: { start: 21.5, end: 21.0 },
    JPN: { start: 24.5, end: 23.0 },
    GBR: { start: 17.0, end: 17.5 }
  },
  householdConsumption: {
    IND: { start: 58.0, end: 52.0 },
    USA: { start: 68.0, end: 66.5 },
    CHN: { start: 38.0, end: 44.0 },
    DEU: { start: 53.5, end: 51.5 },
    JPN: { start: 55.0, end: 53.0 },
    GBR: { start: 64.5, end: 63.0 }
  },
  currentAccountAbs: {
    IND: { start: -80, end: -40 },
    USA: { start: -850, end: -900 },
    CHN: { start: 320, end: 180 },
    DEU: { start: 300, end: 200 },
    JPN: { start: 160, end: 110 },
    GBR: { start: -120, end: -110 }
  },
};

// Compute ranks for bump charts
export function computeRanks(
  data: Array<Record<string, any>>,
  higherIsBetter = true
): Array<Record<string, any>> {
  const ECONOMIES = ['India','USA','China','Germany','Japan','UK'];
  return data.map(row => {
    const vals = ECONOMIES.map(e => ({ e, v: row[e] ?? 0 }));
    vals.sort((a,b) => higherIsBetter ? b.v-a.v : a.v-b.v);
    const ranks: Record<string,any> = { year: row.year };
    vals.forEach((x,i) => { ranks[x.e] = i+1; });
    return ranks;
  });
}

// Generate derived data arrays
export const gdpGrowthData = buildChartData({
  IND: { start: 6.5, end: 5.5 },
  USA: { start: 2.0, end: 1.8 },
  CHN: { start: 4.5, end: 3.2 },
  DEU: { start: 1.3, end: 1.1 },
  JPN: { start: 0.9, end: 0.7 },
  GBR: { start: 1.8, end: 1.6 }
});

export const gdpPerCapitaData = buildChartData(economyProjections.gdpPerCapita);
export const inflationData = buildChartData(economyProjections.inflation);
export const unemploymentData = buildChartData(economyProjections.unemployment);
export const hdiData = buildChartData(economyProjections.hdi);
export const fdiData = buildChartData(economyProjections.fdiInflow);
export const tradeBalanceData = buildChartData(economyProjections.tradeBalance);
export const currentAccountData = buildChartData(economyProjections.currentAccount);
export const interestRateData = buildChartData(economyProjections.interestRate);
export const populationData = buildChartData(economyProjections.population);
export const urbanizationData = buildChartData(economyProjections.urbanPopulation);
export const employmentData = buildChartData(economyProjections.employmentRate);
export const exportsData = buildChartData(economyProjections.exports);
export const fiscalDeficitData = buildChartData(economyProjections.fiscalDeficit);

// Compute rank arrays for bump charts
export const gdpGrowthRanks = computeRanks(gdpGrowthData, true);
export const hdiRanks = computeRanks(hdiData, true);
export const unemploymentRanks = computeRanks(unemploymentData, false);
export const tradeBalanceRanks = computeRanks(tradeBalanceData, true);
export const fdiRanks = computeRanks(fdiData, true);
export const inflationRanks = computeRanks(inflationData, false);
export const employmentRanks = computeRanks(employmentData, true);

export type EconomyKey = keyof typeof economyProjections;
