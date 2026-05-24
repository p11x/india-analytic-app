export interface PolicyLevers {
  fiscalStimulus: number; // 0-10
  fdiOpenness: number; // 0-10
  infrastructureSpend: number; // 1-8 (% of GDP)
  digitalMultiplier: number; // 1.0-3.0x
  manufacturingPLI: number; // 0-10
  educationInvestment: number; // 0-10
  tradeCoverage: number; // 0-100 (% of trade under FTAs)
  demographicFactor: number; // 0.5-1.5x
}

export interface ScenarioPreset {
  name: string;
  label: string;
  levers: PolicyLevers;
}

// Base GDP growth model coefficients (calibrated from historical data)
const BASE_PARAMS = {
  intercept: 4.5, // baseline growth without policy
  fiscalWeight: 0.15,
  fdiWeight: 0.12,
  infraWeight: 0.18,
  digitalWeight: 0.10,
  mfgWeight: 0.15,
  eduWeight: 0.10,
  tradeWeight: 0.08,
  demoWeight: 0.12,
  trendDecay: 0.98, // each year baseline decays slightly
  volatility: 0.8, // std dev of shocks
};

export const generateProjection = (levers: PolicyLevers, target: 'gdp' | 'inflation' | 'fdi', years: number = 50): number[] => {
  const result: number[] = [];

  // Defensive: validate inputs
  if (years <= 0 || !Number.isFinite(years)) {
    return [];
  }
  if (!levers) {
    throw new Error('Policy levers object is required');
  }
  // Clamp levers to their defined ranges
  const safeLevers = {
    fiscalStimulus: Math.max(0, Math.min(10, levers.fiscalStimulus ?? 5)),
    fdiOpenness: Math.max(0, Math.min(10, levers.fdiOpenness ?? 5)),
    infrastructureSpend: Math.max(1, Math.min(8, levers.infrastructureSpend ?? 4)),
    digitalMultiplier: Math.max(1.0, Math.min(3.0, levers.digitalMultiplier ?? 1.5)),
    manufacturingPLI: Math.max(0, Math.min(10, levers.manufacturingPLI ?? 4)),
    educationInvestment: Math.max(0, Math.min(10, levers.educationInvestment ?? 5)),
    tradeCoverage: Math.max(0, Math.min(100, levers.tradeCoverage ?? 30)),
    demographicFactor: Math.max(0.5, Math.min(1.5, levers.demographicFactor ?? 1.0)),
  };

  for (let i = 0; i < years; i++) {
    const yearFactor = Math.pow(BASE_PARAMS.trendDecay, i); // declining base over time

    if (target === 'gdp') {
      const base = BASE_PARAMS.intercept * yearFactor;
      const policyImpact =
        safeLevers.fiscalStimulus * BASE_PARAMS.fiscalWeight +
        safeLevers.fdiOpenness * BASE_PARAMS.fdiWeight +
        safeLevers.infrastructureSpend * BASE_PARAMS.infraWeight +
        (safeLevers.digitalMultiplier - 1) * BASE_PARAMS.digitalWeight +
        safeLevers.manufacturingPLI * BASE_PARAMS.mfgWeight +
        safeLevers.educationInvestment * BASE_PARAMS.eduWeight +
        (safeLevers.tradeCoverage / 100) * BASE_PARAMS.tradeWeight +
        (safeLevers.demographicFactor - 1) * BASE_PARAMS.demoWeight;

      let value = base + policyImpact * 0.5;
      // Add random shock
      value += (Math.random() - 0.5) * BASE_PARAMS.volatility;
      value = Math.max(0, Math.min(15, value)); // clamp 0-15%
      result.push(parseFloat(value.toFixed(2)));
    }
    else if (target === 'inflation') {
      // Inflation targets 4-6% with policy influence
      let base = 5.0;
      const impact = (safeLevers.fiscalStimulus - 5) * 0.1 + (safeLevers.demographicFactor - 1) * 2;
      let value = base + impact + (Math.random() - 0.5) * 1.5;
      value = Math.max(1, Math.min(15, value));
      result.push(parseFloat(value.toFixed(2)));
    }
    else if (target === 'fdi') {
      // FDI in billions USD, starts ~80B, grows with policy
      const startFDI = 80;
      let growthRate = 0.05 + (safeLevers.fdiOpenness / 100) + (safeLevers.tradeCoverage / 200);
      let value = startFDI * Math.pow(1 + growthRate, i);
      value *= (0.9 + Math.random() * 0.2); // ±10% noise
      result.push(parseFloat(value.toFixed(1)));
    }
  }

  // Filter out any NaN values (defensive)
  const filtered = result.filter(v => Number.isFinite(v));
  if (filtered.length !== result.length) {
    console.warn('[ProjectionModel] Some values were NaN and have been removed');
  }
  return filtered;
};

// Simple deterministic projection (no random shock) for comparison use
export const generateDeterministicProjection = (levers: PolicyLevers, target: 'gdp' | 'inflation' | 'fdi', years: number = 50): number[] => {
  const result: number[] = [];

  for (let i = 0; i < years; i++) {
    const yearFactor = Math.pow(BASE_PARAMS.trendDecay, i);

    if (target === 'gdp') {
      const base = BASE_PARAMS.intercept * yearFactor;
      const policyImpact =
        levers.fiscalStimulus * BASE_PARAMS.fiscalWeight +
        levers.fdiOpenness * BASE_PARAMS.fdiWeight +
        levers.infrastructureSpend * BASE_PARAMS.infraWeight +
        (levers.digitalMultiplier - 1) * BASE_PARAMS.digitalWeight +
        levers.manufacturingPLI * BASE_PARAMS.mfgWeight +
        levers.educationInvestment * BASE_PARAMS.eduWeight +
        (levers.tradeCoverage / 100) * BASE_PARAMS.tradeWeight +
        (levers.demographicFactor - 1) * BASE_PARAMS.demoWeight;

      let value = base + policyImpact * 0.5;
      value = Math.max(0, Math.min(15, value));
      result.push(parseFloat(value.toFixed(2)));
    }
    else if (target === 'inflation') {
      let base = 5.0;
      const impact = (levers.fiscalStimulus - 5) * 0.1 + (levers.demographicFactor - 1) * 2;
      let value = base + impact;
      value = Math.max(1, Math.min(15, value));
      result.push(parseFloat(value.toFixed(2)));
    }
    else if (target === 'fdi') {
      const startFDI = 80;
      let growthRate = 0.05 + (levers.fdiOpenness / 100) + (levers.tradeCoverage / 200);
      let value = startFDI * Math.pow(1 + growthRate, i);
      result.push(parseFloat(value.toFixed(1)));
    }
  }

  return result;
};

// Monte Carlo simulation (500 runs)
export const runMonteCarlo = (levers: PolicyLevers, simulations: number = 500) => {
  const years = 50;
  const gdpSimulations: number[][] = [];

  for (let s = 0; s < simulations; s++) {
    const sim = generateProjection(levers, 'gdp', years);
    gdpSimulations.push(sim);
  }

  // Compute P10, P50, P90 at each year
  const p10: number[] = [];
  const p50: number[] = [];
  const p90: number[] = [];

  for (let y = 0; y < years; y++) {
    const values = gdpSimulations.map(sim => sim[y]).sort((a, b) => a - b);
    const p10Idx = Math.floor(0.1 * simulations);
    const p50Idx = Math.floor(0.5 * simulations);
    const p90Idx = Math.floor(0.9 * simulations);
    p10.push(values[p10Idx]);
    p50.push(values[p50Idx]);
    p90.push(values[p90Idx]);
  }

  return { gdp: { p10, p50, p90 } };
};
