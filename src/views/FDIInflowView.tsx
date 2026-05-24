import React from 'react';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import { EconomyAreaChart } from '@/components/charts/EconomyAreaChart';
import {
  TreemapCard,
  BulletChartCard,
  SlopeChartCard,
  FunnelChartCard,
} from '@/components/charts/AdvancedComponents';
import { buildChartData, economyProjections } from '@/data/economyProjections';

const FDIInflowView = () => {
  const fdiInflowData = buildChartData(economyProjections.fdiInflow);
  const economicComplexityData = buildChartData(economyProjections.economicComplexity);
  const researchSpendingData = buildChartData(economyProjections.researchSpending);
  const capitalFormationData = buildChartData(economyProjections.capitalFormation);
  const foreignReservesData = buildChartData(economyProjections.fxReserves);
  const gdpPerCapitaData = buildChartData(economyProjections.gdpPerCapita);
  const manufacturingData = buildChartData(economyProjections.manufacturing);
  const servicesData = buildChartData(economyProjections.services);

  // KPI data
  const indiaFdiCurrent = 2.1;
  const indiaFdiProjected = 3.5;
  const indiaFdiAbsCurrent = 84;
  const indiaCapitalFormCurrent = 31;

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
            Foreign Direct Investment Analysis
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
          India Economic Intelligence · 2026–2075 · Capital inflows and investment climate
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
            FDI Inflow (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaFdiCurrent}% of GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#a855f7', fontSize: '13px', fontWeight: 600 }}>
              ─ Baseline
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #10b981', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            FDI Inflow (2075)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaFdiProjected}% of GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>
              ▲ 67% increase
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #06b6d4', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            FDI Inflow (2026) Abs.
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            ${indiaFdiAbsCurrent}B
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#06b6d4', fontSize: '13px', fontWeight: 600 }}>
              ─ Initial
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #f59e0b', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Capital Formation
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaCapitalFormCurrent}% of GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: 600 }}>
              ▲ Investment rate
            </span>
          </div>
        </div>
      </div>

      {/* ── FDI Trajectory ────────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        FDI Inflows & Investment Climate
      </h2>

      <EconomyLineChart
        title="FDI Inflow — Foreign Direct Investment % of GDP"
        subtitle="Cross-border investment flows · Capital account liberalization"
        data={fdiInflowData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 5]}
      />

      <EconomyBarChart
        title="Foreign Reserves — FX Buffer Capacity"
        subtitle="USD billions · Reserve adequacy and external stability"
        data={foreignReservesData}
        yAxisFormatter={(value) => `$${value.toFixed(0)}B`}
        scale="log"
      />

      {/* ── Structural Drivers ────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Structural Investment Drivers
      </h2>

      <EconomyAreaChart
        title="Capital Formation — Gross Fixed Investment"
        subtitle="% of GDP · Domestic investment intensity"
        data={capitalFormationData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[18, 45]}
      />

      <EconomyLineChart
        title="GDP Per Capita — Income Level & Market Size"
        subtitle="Current USD · Economic development attracting FDI"
        data={gdpPerCapitaData}
        yAxisFormatter={(value) => `$${value.toLocaleString()}`}
        scale="log"
      />

      {/* ── Competitiveness Factors ───────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Investment Competitiveness
      </h2>

      <EconomyLineChart
        title="Economic Complexity — Sophistication Index"
        subtitle="ECI score · Technological and institutional sophistication"
        data={economicComplexityData}
        yAxisFormatter={(value) => value.toFixed(2)}
        yAxisDomain={[-0.5, 2.5]}
      />

      <EconomyAreaChart
        title="R&D Spending — Innovation Ecosystem"
        subtitle="% of GDP · Research and development intensity"
        data={researchSpendingData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[0, 4.5]}
      />

      <EconomyBarChart
        title="Manufacturing Sector — Industrial Base"
        subtitle="% of GDP · Manufacturing capacity and scale"
        data={manufacturingData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[15, 35]}
      />

      <EconomyLineChart
        title="Services Sector — Knowledge Economy"
        subtitle="% of GDP · Services-led growth and digital economy"
        data={servicesData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[50, 80]}
      />

      {/* ── Advanced FDI Analytics ────────────────────────────────────── */}
      <div style={{ padding: '0 24px 32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
          INVESTMENT ANALYTICS
        </h2>

        {/* Row 1: 2-col (TreemapCard FDI by sector + BulletChartCard targets) */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: '16px', marginBottom: '24px', alignItems: 'start'
        }}>
          <TreemapCard
            title="FDI by Sector — India 2026"
            subtitle="% of total FDI inflows"
            data={[
              { name: 'Services', value: 45, color: '#00d4ff' },
              { name: 'Manufacturing', value: 28, color: '#a78bfa' },
              { name: 'Infrastructure', value: 15, color: '#34d399' },
              { name: 'Agriculture', value: 7, color: '#fbbf24' },
              { name: 'Other', value: 5, color: '#475569' },
            ]}
          />
          <BulletChartCard
            title="FDI Targets vs Actuals by Economy 2026"
            subtitle="Actual vs aspirational targets (% of GDP)"
            data={[
              { label: 'India', actual: 2.1, target: 3.0, max: 5, unit: '%', color: '#00d4ff' },
              { label: 'China', actual: 0.9, target: 1.5, max: 5, unit: '%', color: '#f87171' },
              { label: 'USA', actual: 1.8, target: 2.0, max: 5, unit: '%', color: '#a78bfa' },
              { label: 'Germany', actual: 1.6, target: 2.0, max: 5, unit: '%', color: '#fbbf24' },
              { label: 'Japan', actual: 1.2, target: 1.5, max: 5, unit: '%', color: '#34d399' },
              { label: 'UK', actual: 2.6, target: 3.0, max: 5, unit: '%', color: '#60a5fa' },
            ]}
          />
        </div>

        {/* Row 2: 2-col (SlopeChartCard FDI 2026→2075 + FunnelChartCard impact) */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: '16px', marginBottom: '16px', alignItems: 'start'
        }}>
          <SlopeChartCard
            title="FDI Inflow: 2026 vs 2075 Trajectory"
            subtitle="FDI as % of GDP projected path"
            data={[
              { economy: 'India', v2026: 2.1, v2075: 3.5, color: '#00d4ff' },
              { economy: 'USA', v2026: 1.8, v2075: 1.9, color: '#a78bfa' },
              { economy: 'China', v2026: 1.2, v2075: 0.8, color: '#f87171' },
              { economy: 'Germany', v2026: 1.5, v2075: 1.6, color: '#fbbf24' },
              { economy: 'Japan', v2026: 0.5, v2075: 1.2, color: '#34d399' },
              { economy: 'UK', v2026: 2.8, v2075: 2.6, color: '#60a5fa' },
            ]}
            unit="%"
          />
          <FunnelChartCard
            title="FDI to GDP Impact Pathway — India"
            subtitle="Causal chain from capital inflow to output"
            stages={[
              { label: 'FDI Inflow', sublabel: '2.1% GDP', value: 100, color: '#00d4ff' },
              { label: 'Capital Stock', sublabel: '+$85B', value: 72, color: '#a78bfa' },
              { label: 'New Jobs', sublabel: '+1.2M', value: 50, color: '#34d399' },
              { label: 'GDP Output', sublabel: '+0.8%', value: 32, color: '#10b981' },
            ]}
          />
        </div>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default FDIInflowView;
