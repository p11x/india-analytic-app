import React from 'react';
import {
  BumpChartCard,
  CalendarHeatmapCard,
  SlopeChartCard,
  AnimatedCounterCard,
} from '@/components/charts/AdvancedComponents';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import { EconomyAreaChart } from '@/components/charts/EconomyAreaChart';
import { buildChartData, economyProjections } from '@/data/economyProjections';

const RankTrackerView = () => {
  // Ranking comparison data
  const gdpGrowthData = buildChartData({
    IND: { start: 6.5, end: 5.5 }, USA: { start: 2.2, end: 1.8 },
    CHN: { start: 4.8, end: 3.5 }, DEU: { start: 1.5, end: 1.2 },
    JPN: { start: 0.9, end: 0.7 }, GBR: { start: 1.8, end: 1.5 },
  });
  const gdpPerCapitaData = buildChartData(economyProjections.gdpPerCapita);
  const gdpTotalData = buildChartData(economyProjections.gdpTotal);
  const populationData = buildChartData({
    IND: { start: 1412, end: 1610 }, USA: { start: 335, end: 370 },
    CHN: { start: 1412, end: 1320 }, DEU: { start: 84, end: 78 },
    JPN: { start: 125, end: 110 }, GBR: { start: 68, end: 69 },
  });
  const laborProductivityData = buildChartData(economyProjections.laborProductivity);
  const hdiData = buildChartData(economyProjections.hdi);
  const exportDiversificationData = buildChartData(economyProjections.exportDiversification);
  const economicComplexityData = buildChartData(economyProjections.economicComplexity);

  // KPI data - rank trackers
  const indiaGDP2026 = 3.7;
  const indiaGDP2075 = 12.0;
  const indiaGDPPerCapita2026 = 2800;
  const indiaGDPPerCapita2075 = 12000;
  const indiaPopulation2026 = 1412;
  const indiaPopulation2075 = 1610;

  const KPICard = ({ label, value, value2, delta, positive, color, unit = '', sublabel }: {
    label: string;
    value: number | string;
    value2?: number | string;
    delta?: number;
    positive?: boolean;
    color: string;
    unit?: string;
    sublabel?: string;
  }) => (
    <div style={{
      background: 'rgba(13,13,20,0.9)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderTop: `3px solid ${color}`,
      borderRadius: '16px',
      padding: '22px 24px',
    }}>
      <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>{label}</div>
      <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
        {typeof value === 'number' && unit === '$' && value >= 1000 ? `$${(value / 1000).toFixed(1)}T` :
         typeof value === 'number' && unit === '$' ? `$${value.toLocaleString()}` :
         typeof value === 'number' && unit === '%' ? `${value.toFixed(1)}%` :
         typeof value === 'number' && !unit ? value.toFixed(1) : value}
      </div>
      {value2 != null && (
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#64748b', fontFamily: "'JetBrains Mono',monospace" }}>
          → {typeof value2 === 'number' && unit === '$' && value2 >= 1000 ? `$${(value2 / 1000).toFixed(1)}T` :
              typeof value2 === 'number' && unit === '$' ? `$${value2.toLocaleString()}` :
              typeof value2 === 'number' && unit === '%' ? `${value2.toFixed(1)}%` :
              typeof value2 === 'number' && !unit ? value2.toFixed(1) : value2}
        </div>
      )}
      {delta != null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ color: positive ? '#10b981' : '#ef4444', fontSize: '13px', fontWeight: 600 }}>
            {positive ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
          </span>
        </div>
      )}
      {sublabel && <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>{sublabel}</div>}
    </div>
  );

  return (
    <div style={{
      padding: '32px 40px',
      background: '#0a0a0f',
      fontFamily: "'Inter',system-ui,sans-serif",
      minHeight: '100vh',
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
            Rank Tracker
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '999px', padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981',
              boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Ranking Progress</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          India Economic Intelligence · 2026–2075 · Global ranking trajectories across key indicators
        </div>
      </div>

      {/* KPI Row */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
        gap: '16px', marginBottom: '32px',
      }}>
        <KPICard label="GDP Rank (2026)" value="#5" color="#a855f7" sublabel="Among major economies" />
        <KPICard label="GDP Rank (2075)" value="#3" color="#10b981" delta={2} positive sublabel="Rise to 3rd place" />
        <KPICard label="GDP Total (2026)" value={indiaGDP2026} unit="$" color="#f59e0b" sublabel="$3.7 trillion" />
        <KPICard label="GDP Total (2075)" value={indiaGDP2075} unit="$" color="#06b6d4" sublabel="$12.0 trillion" />
        <KPICard label="GDP Per Capita Rank (2026)" value="#5" color="#ef4444" sublabel="Among 6 economies" />
        <KPICard label="GDP Per Capita Rank (2075)" value="#4" color="#14b8a6" delta={1} positive sublabel="Gain one rank" />
        <KPICard label="Population Rank (2026)" value="#1" color="#8b5cf6" sublabel="Largest democracy" />
        <KPICard label="Population Rank (2075)" value="#1" color="#d946ef" sublabel="Still #1" />
      </div>

      {/* ── GDP Size Rankings ────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Total GDP Rankings
      </h2>

      <EconomyBarChart
        title="Nominal GDP — 6-Economy Comparison (2026)"
        subtitle="Trillions USD · India ranks 5th, behind USA, China, Germany, Japan"
        data={gdpTotalData}
        yAxisFormatter={(value) => `$${value.toFixed(1)}T`}
        scale="log"
      />

      <EconomyAreaChart
        title="GDP Growth Rate Rankings"
        subtitle="Annual % change · India leads in growth among major economies"
        data={gdpGrowthData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 10]}
      />

      {/* ── Income Rankings ───────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Per-Capita Income Rankings
      </h2>

      <EconomyLineChart
        title="GDP Per Capita — Income Gap Trajectory"
        subtitle="Current USD · India rises from 5th to 4th place (overtakes Japan)"
        data={gdpPerCapitaData}
        yAxisFormatter={(value) => `$${value.toLocaleString()}`}
        scale="log"
      />

      <EconomyBarChart
        title="Labor Productivity — Output per Worker Rankings"
        subtitle="USD per worker · Productivity gap with advanced economies"
        data={laborProductivityData}
        yAxisFormatter={(value) => `$${value.toLocaleString()}`}
        scale="log"
      />

      {/* ── Population Rankings ───────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Population Rankings
      </h2>

      <EconomyLineChart
        title="Total Population — Demographic Leadership"
        subtitle="Millions · India remains world's largest democracy through 2075"
        data={populationData}
        yAxisFormatter={(value) => `${value.toFixed(0)}M`}
        yAxisDomain={[100, 420]}
      />

      {/* ── Human Development Rankings ────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Human Development Rankings (HDI)
      </h2>

      <EconomyLineChart
        title="HDI Score — Human Development Progress"
        subtitle="0–1 scale · India rises from Medium to High HDI category"
        data={hdiData}
        yAxisFormatter={(value) => value.toFixed(3)}
        yAxisDomain={[0, 1]}
        referenceLines={[
          { y: 0.550, label: 'Medium HDI' },
          { y: 0.700, label: 'High HDI' },
          { y: 0.800, label: 'Very High HDI' },
        ]}
      />

      {/* ── Economic Sophistication Rankings ───────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Economic Sophistication Rankings
      </h2>

      <EconomyLineChart
        title="Economic Complexity Index (ECI) — Structural Sophistication"
        subtitle="ECI score · India's production capabilities rise significantly"
        data={economicComplexityData}
        yAxisFormatter={(value) => value.toFixed(2)}
        yAxisDomain={[-0.5, 2.5]}
      />

      <EconomyAreaChart
        title="Export Diversification — Product Basket Complexity"
        subtitle="Herfindahl index (0=div, 1=conc) · India diversifies export base"
        data={exportDiversificationData}
        yAxisFormatter={(value) => value.toFixed(2)}
        yAxisDomain={[0.4, 1.0]}
      />

      {/* ── Rank Summary ──────────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Ranking Progress Summary
      </h2>

      <EconomyBarChart
        title="Overall Economic Power Index — 6-Economy Comparison"
        subtitle="Composite index (GDP × productivity × HDI) · India's rising position"
        data={[
          { year: 2026, 'India': 45, 'USA': 100, 'China': 78, 'Germany': 62, 'Japan': 58, 'UK': 48 },
          { year: 2075, 'India': 85, 'USA': 105, 'China': 88, 'Germany': 70, 'Japan': 62, 'UK': 52 },
        ]}
        yAxisFormatter={(value) => value.toFixed(0)}
        yAxisDomain={[0, 120]}
      />

      {/* ── Row 5: BumpChartCard ─────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Overall Composite Rank — All Economies Over Time
      </h2>

      <div style={{ marginBottom: '32px' }}>
        <div style={{ minWidth: 0 }}>
          <BumpChartCard
            title="Overall Composite Rank — All Economies Over Time"
            subtitle="Sum of ranks across all metrics (lower = better, rank 1 = best composite)"
            metric="Composite Rank"
            data={[
              { year: 2026, India: 5, USA: 2, China: 4, Germany: 1, Japan: 6, UK: 3 },
              { year: 2035, India: 4, USA: 2, China: 3, Germany: 1, Japan: 6, UK: 4 },
              { year: 2045, India: 4, USA: 2, China: 3, Germany: 1, Japan: 6, UK: 4 },
              { year: 2055, India: 3, USA: 2, China: 3, Germany: 1, Japan: 6, UK: 4 },
              { year: 2065, India: 3, USA: 2, China: 2, Germany: 1, Japan: 6, UK: 4 },
              { year: 2075, India: 3, USA: 2, China: 2, Germany: 1, Japan: 6, UK: 4 },
            ]}
          />
        </div>
      </div>

      {/* ── Row 6: CalendarHeatmapCard + SlopeChartCard ───────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '32px' }}>
        <div style={{ minWidth: 0 }}>
          <CalendarHeatmapCard
            title="India Rank Score by Year 2026–2075 (lower=better)"
            subtitle="Overall composite rank heatmap"
            data={[
              { year: 2026, value: 5 }, { year: 2027, value: 5 }, { year: 2028, value: 5 },
              { year: 2029, value: 5 }, { year: 2030, value: 5 }, { year: 2031, value: 5 },
              { year: 2032, value: 4 }, { year: 2033, value: 4 }, { year: 2034, value: 4 },
              { year: 2035, value: 4 }, { year: 2036, value: 4 }, { year: 2037, value: 4 },
              { year: 2038, value: 4 }, { year: 2039, value: 4 }, { year: 2040, value: 4 },
              { year: 2041, value: 3 }, { year: 2042, value: 3 }, { year: 2043, value: 3 },
              { year: 2044, value: 3 }, { year: 2045, value: 3 }, { year: 2046, value: 3 },
              { year: 2047, value: 3 }, { year: 2048, value: 3 }, { year: 2049, value: 3 },
              { year: 2050, value: 3 }, { year: 2051, value: 3 }, { year: 2052, value: 3 },
              { year: 2053, value: 3 }, { year: 2054, value: 3 }, { year: 2055, value: 3 },
              { year: 2056, value: 3 }, { year: 2057, value: 3 }, { year: 2058, value: 3 },
              { year: 2059, value: 3 }, { year: 2060, value: 3 }, { year: 2061, value: 3 },
              { year: 2062, value: 3 }, { year: 2063, value: 3 }, { year: 2064, value: 3 },
              { year: 2065, value: 3 }, { year: 2066, value: 3 }, { year: 2067, value: 3 },
              { year: 2068, value: 3 }, { year: 2069, value: 3 }, { year: 2070, value: 3 },
              { year: 2071, value: 3 }, { year: 2072, value: 3 }, { year: 2073, value: 3 },
              { year: 2074, value: 3 }, { year: 2075, value: 3 },
            ]}
            colorScale={['#10b981', '#ef4444']}
            unit=""
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <SlopeChartCard
            title="India Rank: 2026 vs 2075 — Key Metrics"
            subtitle="Improvement across 6 categories"
            data={[
              { economy: 'GDP Growth', v2026: 5, v2075: 3, color: '#10b981' },
              { economy: 'HDI', v2026: 6, v2075: 4, color: '#00d4ff' },
              { economy: 'FDI', v2026: 4, v2075: 2, color: '#a78bfa' },
              { economy: 'Trade', v2026: 4, v2075: 2, color: '#fbbf24' },
              { economy: 'Employment', v2026: 5, v2075: 3, color: '#34d399' },
              { economy: 'Inflation', v2026: 4, v2075: 2, color: '#f87171' },
            ]}
            unit=""
          />
        </div>
      </div>

      {/* ── Row 7: AnimatedCounterCard x6 ────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        gap: '12px',
        marginBottom: '32px',
      }}>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="GDP Growth Rank" value={3} suffix="#" color="#10b981" decimals={0} subtitle="Among G6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="HDI Rank" value={4} suffix="#" color="#00d4ff" decimals={0} subtitle="Among G6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="FDI Rank" value={2} suffix="#" color="#a78bfa" decimals={0} subtitle="Among G6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="Trade Rank" value={2} suffix="#" color="#fbbf24" decimals={0} subtitle="Among G6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="Employment Rank" value={3} suffix="#" color="#34d399" decimals={0} subtitle="Among G6" />
        </div>
        <div style={{ minWidth: 0 }}>
          <AnimatedCounterCard label="Innovation Rank" value={2} suffix="#" color="#14b8a6" decimals={0} subtitle="Among G6" />
        </div>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default RankTrackerView;