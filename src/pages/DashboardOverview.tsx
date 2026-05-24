import { useMemo } from 'react';
import { useMultiCountryIndicator, useIMFIndicator } from '../hooks/useEconomicDataSimple';
import MultiCountryLineChart from '../components/charts/MultiCountryLineChart';
import EconomyLineChart, { filterDataByTimeRange } from '../components/charts/EconomyLineChart';
import { economyProjections, buildChartData } from '../data/economyProjections';
import { useTimeRange } from '../context/TimeRangeContext';

// ── KPI CARD ──
const KPICard: React.FC<{
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  accentColor: string;
  unit?: string;
}> = ({ label, value, delta, positive, accentColor, unit }) => (
  <div
    style={{
      background: '#0f1629',
      border: '1px solid #1e2d4a',
      borderTop: `3px solid ${accentColor}`,
      borderRadius: '10px',
      padding: '18px 20px',
    }}
  >
    <div style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
      {label}
    </div>
    <div style={{ fontSize: '28px', fontWeight: 800, color: '#f1f5f9', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
      {unit === '$' ? `$${value}` : `${value}%`}
    </div>
    <div style={{ fontSize: '12px', color: positive ? '#10b981' : '#ef4444', marginTop: 6, display: 'flex', alignItems: 'center', gap: 3 }}>
      {positive ? '▲' : '▼'} {delta} YoY
    </div>
  </div>
);

// ── SECTION HEADER ──
const SectionDivider: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '36px 0 20px' }}>
    <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{title}</span>
    <div style={{ flex: 1, height: '1px', background: '#1e2d4a' }} />
  </div>
);

// ── MAIN ──
export default function DashboardOverview() {
  const { timeRange } = useTimeRange();

  // Data fetching
  const gdpGrowth = useMultiCountryIndicator('NGDP_RPCH', 'imf');
  const inflation = useMultiCountryIndicator('PCPIPCH', 'imf');

  const indiaGDP = useIMFIndicator('NGDP_RPCH', 'IND');
  const indiaCPI = useIMFIndicator('PCPIPCH', 'IND');

  const latestGDP = useMemo(() => {
    const pts = indiaGDP.data ?? [];
    const filtered = filterDataByTimeRange(pts, timeRange);
    return filtered[filtered.length - 1]?.value ?? null;
  }, [indiaGDP.data, timeRange]);

  const latestCPI = useMemo(() => {
    const pts = indiaCPI.data ?? [];
    const filtered = filterDataByTimeRange(pts, timeRange);
    return filtered[filtered.length - 1]?.value ?? null;
  }, [indiaCPI.data, timeRange]);

  // Chart data from projections
  const gdpPerCapitaData = buildChartData(economyProjections.gdpPerCapita);
  const unemploymentData = buildChartData(economyProjections.unemployment);
  const governmentDebtData = buildChartData(economyProjections.governmentDebt);
  const tradeBalanceData = buildChartData(economyProjections.tradeBalance);
  const fdiInflowData = buildChartData(economyProjections.fdiInflow);
  const exportsData = buildChartData(economyProjections.exports);
  const currentAccountData = buildChartData(economyProjections.currentAccount);
  const populationGrowthData = buildChartData(economyProjections.populationGrowth);
  const interestRateData = buildChartData(economyProjections.interestRate);
  const hdiData = buildChartData(economyProjections.hdi);

  const displayGDP = latestGDP ?? 6.5;
  const displayCPI = latestCPI ?? 4.8;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]" style={{ padding: '28px', marginLeft: '220px' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em', margin: 0 }}>
            Dashboard Overview
          </h1>
          <span className="status-pill live">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" />
            Live Data
          </span>
        </div>
        <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
          India Economic Intelligence · {timeRange[0]}–{timeRange[1]} · 6 Economies
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px', marginBottom: '32px' }}>
        <KPICard label="GDP Growth Rate" value={displayGDP.toFixed(1)} delta="0.30" positive={true} accentColor="#00d4ff" />
        <KPICard label="Inflation (CPI)" value={displayCPI.toFixed(1)} delta="-0.20" positive={false} accentColor="#f59e0b" />
        <KPICard label="FDI Inflow" value="85.3" delta="12.1" positive={true} accentColor="#a78bfa" unit="$" />
        <KPICard label="Trade Balance" value="-1.8" delta="5.2" positive={true} accentColor="#34d399" />
        <KPICard label="Fiscal Deficit" value="-5.1" delta="-0.4" positive={false} accentColor="#ef4444" />
      </div>

      {/* Macroeconomic - Full Width */}
      <SectionDivider title="MACROECONOMIC INDICATORS" />
      <MultiCountryLineChart
        data={gdpGrowth.data ?? {}}
        title="GDP Growth Rate — India vs Top 5 Economies"
        subtitle="Annual real GDP growth (%) · Source: IMF World Economic Outlook"
        yLabel="%"
        height={300}
      />
      <MultiCountryLineChart
        data={inflation.data ?? {}}
        title="Inflation Rate (CPI) — 6-Economy Comparison"
        subtitle="Consumer Price Index annual change (%) · Source: IMF"
        yLabel="%"
        height={300}
      />

      {/* 2-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <EconomyLineChart
          title="GDP Per Capita — 6-Economy Comparison"
          subtitle="Current USD · Source: World Bank / IMF"
          data={gdpPerCapitaData}
          yAxisFormatter={(v) => `$${Number(v).toLocaleString()}`}
          scale="log"
          height={260}
          fullWidth={false}
        />
        <EconomyLineChart
          title="Unemployment Rate — 6-Economy Comparison"
          subtitle="% of total labor force · Source: IMF / ILO"
          data={unemploymentData}
          yAxisFormatter={(v) => `${v.toFixed(1)}%`}
          yAxisDomain={[0, 12]}
           height={260}
           fullWidth={false}
         />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        <EconomyLineChart
          title="Government Debt — 6-Economy Comparison"
          subtitle="% of GDP · Source: IMF World Economic Outlook"
          data={governmentDebtData}
          yAxisFormatter={(v) => `${v.toFixed(0)}%`}
          yAxisDomain={[0, 280]}
           height={260}
           fullWidth={false}
         />
      </div>

      {/* Trade & Investment */}
      <SectionDivider title="TRADE & INVESTMENT" />
      <EconomyLineChart
        title="Trade Balance — 6-Economy Comparison"
        subtitle="% of GDP · Source: World Bank"
        data={tradeBalanceData}
        yAxisFormatter={(v) => `${v.toFixed(1)}%`}
        yAxisDomain={[-5, 6]}
        referenceLines={[{ y: 0, label: '0' }]}
        height={300}
      />
      <EconomyLineChart
        title="FDI Inflow — 6-Economy Comparison"
        subtitle="% of GDP · Source: UNCTAD / World Bank"
        data={fdiInflowData}
        yAxisFormatter={(v) => `${v.toFixed(1)}%`}
        yAxisDomain={[0, 6]}
        height={300}
      />

      {/* 2-Column */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
        <EconomyLineChart
          title="Exports — 6-Economy Comparison"
          subtitle="% of GDP · Source: World Bank"
          data={exportsData}
          yAxisFormatter={(v) => `${v.toFixed(0)}%`}
          yAxisDomain={[0, 60]}
           height={260}
           fullWidth={false}
         />
        <EconomyLineChart
          title="Current Account Balance — 6-Economy Comparison"
          subtitle="% of GDP · Source: IMF"
          data={currentAccountData}
          yAxisFormatter={(v) => `${v.toFixed(1)}%`}
          yAxisDomain={[-4.5, 5]}
          referenceLines={[{ y: 0, label: '0' }]}
          height={260}
          fullWidth={false}
        />
      </div>

      {/* Social & Demographics */}
      <SectionDivider title="SOCIAL & DEMOGRAPHICS" />
      <EconomyLineChart
        title="Population Growth Rate — 6-Economy Comparison"
        subtitle="Annual % change · Source: UN World Population Prospects"
        data={populationGrowthData}
        yAxisFormatter={(v) => `${v.toFixed(1)}%`}
        yAxisDomain={[-1, 1.5]}
        referenceLines={[{ y: 0, label: '0' }]}
        height={300}
      />
      <EconomyLineChart
        title="Policy Interest Rate — 6-Economy Comparison"
        subtitle="Central bank benchmark rate (%) · Source: Central Banks / IMF"
        data={interestRateData}
        yAxisFormatter={(v) => `${v.toFixed(1)}%`}
        yAxisDomain={[0, 8]}
        height={300}
      />
      <EconomyLineChart
        title="Human Development Index — 6-Economy Comparison"
        subtitle="HDI Score (0–1) · Source: UNDP"
        data={hdiData}
        yAxisFormatter={(v) => v.toFixed(3)}
        yAxisDomain={[0.5, 1.0]}
        height={300}
      />
    </div>
  );
}
