import React from 'react';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyAreaChart } from '@/components/charts/EconomyAreaChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import { buildChartData, economyProjections } from '@/data/economyProjections';
import {
  RangeBarCard,
  BulletChartCard,
  CalendarHeatmapCard,
  AnimatedCounterCard,
} from '@/components/charts/AdvancedComponents';

const MonetaryPolicyView = () => {
  const interestRateData = buildChartData(economyProjections.interestRate);
  const inflationData = buildChartData(economyProjections.inflation);
  const currentAccountData = buildChartData(economyProjections.currentAccount);
  const fiscalDeficitData = buildChartData(economyProjections.fiscalDeficit);
   const foreignReservesData = buildChartData(economyProjections.fxReserves);
  const exchangeRateProxy = buildChartData({
    IND: { start: 82.5, end: 78.0 }, USA: { start: 1.0, end: 1.0 },
    CHN: { start: 7.2, end: 6.8 }, DEU: { start: 0.92, end: 0.88 },
    JPN: { start: 151, end: 145 }, GBR: { start: 0.79, end: 0.76 },
  });

  const rateTrendingData = buildChartData({
    IND: { start: 6.5, end: 4.5 }, USA: { start: 4.3, end: 3.5 },
    CHN: { start: 2.8, end: 2.0 }, DEU: { start: 2.5, end: 1.5 },
    JPN: { start: 0.5, end: 0.1 }, GBR: { start: 4.0, end: 3.0 },
  });

  // KPI data
  const indiaRepoCurrent = 6.5;
  const indiaRepoProjected = 4.5;
  const indiaInflationCurrent = 5.5;
  const indiaInflationProjected = 4.0;
  const realInterestRateCurrent = 1.0;
  const realInterestRateProjected = 0.5;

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
            Monetary Policy & Price Stability
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '999px', padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981',
              boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Projections</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          India Economic Intelligence · 2026–2075 · Central banking and inflation management
        </div>
      </div>

      {/* KPI Row */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
        gap: '16px', marginBottom: '32px',
      }}>
        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #a855f7', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Policy Rate (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaRepoCurrent}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#a855f7', fontSize: '13px', fontWeight: 600 }}>
              ─ Current
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #06b6d4', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Policy Rate (2075)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaRepoProjected}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>
              ▲ Lower
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #f59e0b', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Inflation (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaInflationCurrent}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: 600 }}>
              ─ Current
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #10b981', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Inflation (2075)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaInflationProjected}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>
              ▲ Anchored
            </span>
          </div>
        </div>
      </div>

      {/* ── Interest Rates ───────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Policy Rate Trajectories
      </h2>

      <EconomyLineChart
        title="Policy Interest Rate — Central Bank Stance"
        subtitle="Policy rate % · Monetary policy accommodation path"
        data={interestRateData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 8]}
        referenceLines={[{ y: 2, label: 'Neutral rate estimate' }]}
      />

      <EconomyAreaChart
        title="Inflation Rate — Price Stability"
        subtitle="CPI annual % change · Price dynamics and central bank targets"
        data={inflationData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 8]}
        referenceLines={[
          { y: 4, label: 'India target ±2%' },
          { y: 2, label: 'Developed markets target' },
        ]}
      />

      {/* ── External Sector ───────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        External Sector Impact
      </h2>

      <EconomyLineChart
        title="Current Account — External Balance"
        subtitle="% of GDP · Capital account openness and BOP position"
        data={currentAccountData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[-4.5, 5]}
      />

      <EconomyBarChart
        title="Foreign Reserves — External Buffer"
        subtitle="USD billions · Reserve adequacy and FX intervention capacity"
        data={foreignReservesData}
        yAxisFormatter={(value) => `$${value.toFixed(0)}B`}
        scale="log"
      />

      {/* ── Exchange Rate Context ─────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Exchange Rate & Competitiveness
      </h2>

      <EconomyLineChart
        title="Effective Exchange Rate Proxy — INR Trajectory"
        subtitle="Indexed value · Currency strength and export competitiveness"
        data={exchangeRateProxy}
        yAxisFormatter={(value) => value.toFixed(1)}
        yAxisDomain={[70, 160]}
      />

      {/* ── Fiscal-Monetary Interaction ──────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Fiscal-Monetary Nexus
      </h2>

      <EconomyAreaChart
        title="Fiscal Deficit — Debt Sustainability"
        subtitle="% of GDP · Fiscal dominance and central bank independence"
        data={fiscalDeficitData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 10]}
      />

      <EconomyLineChart
        title="Real Interest Rate — Inflation-Adjusted"
        subtitle="Nominal rate minus inflation · Policy accommodation measure"
        data={interestRateData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[-2, 6]}
        referenceLines={[{ y: 0, label: 'Zero real rate' }]}
      />

      {/* ── MONETARY INDICATORS ───────────────────────────────────────────── */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00d4ff' }}>
            MONETARY INDICATORS
          </div>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, #00d4ff40, transparent)' }} />
        </div>

        {/* Row 1: Counter cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))',
          gap: '16px',
          marginBottom: '24px',
          alignItems: 'start',
        }}>
          <AnimatedCounterCard
            label="Policy Rate"
            value={6.5}
            suffix="%"
            color="#a855f7"
          />
          <AnimatedCounterCard
            label="Real Rate"
            value={1.7}
            suffix="%"
            color="#06b6d4"
          />
          <AnimatedCounterCard
            label="M2 Growth"
            value={10.5}
            suffix="%"
            color="#10b981"
          />
        </div>

        {/* Row 2: RangeBarCard + BulletChartCard */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
          gap: '20px',
          marginBottom: '20px',
          alignItems: 'start',
        }}>
          <RangeBarCard
            title="Interest Rate Range 2026–2075 — All Six Economies"
            subtitle="Historical min/max with current 2026 baseline"
            data={[
              { economy: 'India', min: 4.5, max: 6.5, current: 6.5, color: '#00d4ff' },
              { economy: 'USA', min: 3.5, max: 5.0, current: 4.3, color: '#3b82f6' },
              { economy: 'China', min: 2.5, max: 3.8, current: 2.8, color: '#fbbf24' },
              { economy: 'Germany', min: 1.5, max: 3.0, current: 2.5, color: '#a855f7' },
              { economy: 'Japan', min: 0.1, max: 1.5, current: 0.5, color: '#f97316' },
              { economy: 'UK', min: 3.0, max: 5.0, current: 4.0, color: '#ec4899' },
            ]}
            unit="%"
          />
          <BulletChartCard
            title="Monetary Targets — India"
            subtitle="Actual vs target performance"
            data={[
              { label: 'Inflation Target', actual: 5.5, target: 4.0, max: 8.0, color: '#f59e0b', unit: '%' },
              { label: 'Growth Target', actual: 6.0, target: 7.0, max: 10.0, color: '#10b981', unit: '%' },
              { label: 'Employment Target', actual: 92, target: 95, max: 100, color: '#06b6d4', unit: '%' },
            ]}
          />
        </div>

        {/* Row 3: Full-width CalendarHeatmapCard */}
        <CalendarHeatmapCard
          title="Policy Rate by Year 2026–2075"
          subtitle="Interest rate % (darker purple = higher rate)"
          data={rateTrendingData ? rateTrendingData.map((d: any) => ({ year: d.year, value: d.IND })) : []}
          unit="%"
          colorScale={['#1e1b4b', '#a855f7']}
        />
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default MonetaryPolicyView;
