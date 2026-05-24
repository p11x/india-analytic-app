import React from 'react';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import { EconomyAreaChart } from '@/components/charts/EconomyAreaChart';
import {
  TreemapCard,
  SlopeChartCard,
  FunnelChartCard,
  WaterfallChartCard,
} from '@/components/charts/AdvancedComponents';
import { buildChartData, economyProjections } from '@/data/economyProjections';

const TradeBalanceView = () => {
  const tradeBalanceData = buildChartData(economyProjections.tradeBalance);
  const exportsData = buildChartData(economyProjections.exports);
  const importsData = buildChartData(economyProjections.imports);
  const termsOfTradeData = buildChartData(economyProjections.termsOfTrade);
  const exportDiversificationData = buildChartData(economyProjections.exportDiversification);
  const importSubstitutionData = buildChartData(economyProjections.importSubstitution);
  const manufacturingData = buildChartData(economyProjections.manufacturing);
  const servicesData = buildChartData(economyProjections.services);
  const currentAccountData = buildChartData(economyProjections.currentAccount);

  // KPI data
  const indiaTradeBalanceCurrent = -1.8;
  const indiaTradeBalanceProjected = -0.8;
  const indiaExportsCurrent = 21;
  const indiaExportsProjected = 32;
  const indiaImportsCurrent = 25;
  const indiaImportsProjected = 33;
  const indiaTermsOfTradeCurrent = 98;
  const indiaTermsOfTradeProjected = 108;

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
            Trade Balance Analysis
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
          India Economic Intelligence · 2026–2075 · Trade dynamics and external balance
        </div>
      </div>

      {/* KPI Row */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
        gap: '16px', marginBottom: '32px',
      }}>
        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #ef4444', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Trade Balance (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaTradeBalanceCurrent.toFixed(1)}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#ef4444', fontSize: '13px', fontWeight: 600 }}>
              ▼ Deficit
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #10b981', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Trade Balance (2075)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaTradeBalanceProjected.toFixed(1)}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>
              ▲ Improving
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #06b6d4', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Exports (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaExportsCurrent}% of GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#06b6d4', fontSize: '13px', fontWeight: 600 }}>
              ▲ Growing
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderTop: '3px solid #f59e0b', borderRadius: '16px', padding: '22px 24px',
        }}>
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Imports (2026)
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {indiaImportsCurrent}% of GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: 600 }}>
              ▲ Growing
            </span>
          </div>
        </div>
      </div>

      {/* ── Trade Balance ─────────────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Trade Balance & External Balance
      </h2>

      <EconomyLineChart
        title="Trade Balance — Net Exports Position"
        subtitle="% of GDP · Exports minus imports over time"
        data={tradeBalanceData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[-5, 6]}
        referenceLines={[{ y: 0, label: 'Zero balance' }]}
      />

      <EconomyAreaChart
        title="Current Account — Comprehensive External Position"
        subtitle="% of GDP · Trade + income + transfers balance"
        data={currentAccountData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[-4.5, 5]}
        referenceLines={[{ y: 0, label: 'Break-even' }]}
      />

      {/* ── Export-Import Dynamics ────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Export-Import Dynamics
      </h2>

      <EconomyBarChart
        title="Exports — Openness to Global Trade"
        subtitle="% of GDP · Export orientation and market access"
        data={exportsData}
        yAxisFormatter={(value) => `${value.toFixed(0)}%`}
        yAxisDomain={[10, 50]}
      />

      <EconomyLineChart
        title="Imports — Domestic Absorption"
        subtitle="% of GDP · Import content of domestic demand"
        data={importsData}
        yAxisFormatter={(value) => `${value.toFixed(0)}%`}
        yAxisDomain={[15, 45]}
      />

      {/* ── Trade Competitiveness ────────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Trade Competitiveness
      </h2>

      <EconomyAreaChart
        title="Terms of Trade — Relative Price Competitiveness"
        subtitle="Index (2025=100) · Export prices relative to import prices"
        data={termsOfTradeData}
        yAxisFormatter={(value) => value.toFixed(0)}
        yAxisDomain={[90, 115]}
        referenceLines={[{ y: 100, label: 'Base 2025' }]}
      />

      <EconomyLineChart
        title="Export Diversification — Product Basket"
        subtitle="Herfindahl index (0=div, 1=concentrated) · Export structure depth"
        data={exportDiversificationData}
        yAxisFormatter={(value) => value.toFixed(2)}
        yAxisDomain={[0.4, 1.0]}
      />

      <EconomyAreaChart
        title="Import Substitution — Domestic Production Share"
        subtitle="Index (0=all imported, 1=fully domestic) · Import replacement"
        data={importSubstitutionData}
        yAxisFormatter={(value) => value.toFixed(2)}
        yAxisDomain={[0.6, 1.0]}
      />

      {/* ── Sectoral Trade Structure ──────────────────────────────────── */}
      <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: '32px 0 16px 0' }}>
        Sectoral Trade Composition
      </h2>

      <EconomyBarChart
        title="Manufacturing — Tradeable Sector Share"
        subtitle="% of GDP · Manufacturing value-add in economy"
        data={manufacturingData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[15, 35]}
      />

      <EconomyLineChart
        title="Services — Modern Economy Share"
        subtitle="% of GDP · Services sector weight in GDP"
        data={servicesData}
        yAxisFormatter={(value) => `${value.toFixed(1)}%`}
        yAxisDomain={[50, 80]}
      />

      {/* ── Advanced Trade Analytics ──────────────────────────────────────── */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#fff', margin: 0 }}>
            TRADE ANALYTICS
          </h2>
        </div>

        {/* 2-col: TreemapCard + WaterfallChartCard */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px', marginBottom: '16px', alignItems: 'start'
        }}>
          <TreemapCard
            title="India Export Destinations by Value 2026"
            subtitle="Top export markets in $B"
            data={[
              { name: 'USA', value: 18, color: '#a78bfa' },
              { name: 'UAE', value: 8, color: '#fbbf24' },
              { name: 'China', value: 7, color: '#f87171' },
              { name: 'UK', value: 5, color: '#60a5fa' },
              { name: 'Germany', value: 3, color: '#fbbf24' },
              { name: 'Others', value: 59, color: '#475569' },
            ]}
          />
          <WaterfallChartCard
            title="India Trade Account Breakdown 2026"
            subtitle="Exports minus imports by category ($B)"
            data={[
              { name: 'Goods Export', value: 450, cumulative: 450, type: 'positive' },
              { name: 'Services Export', value: 150, cumulative: 600, type: 'positive' },
              { name: 'Goods Import', value: -530, cumulative: 70, type: 'negative' },
              { name: 'Services Import', value: -120, cumulative: -50, type: 'negative' },
              { name: 'Net Balance', value: -80, cumulative: -80, type: 'total' },
            ]}
            unit="$B"
          />
        </div>

        {/* 2-col: FunnelChartCard + SlopeChartCard */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px', marginBottom: '16px', alignItems: 'start'
        }}>
          <FunnelChartCard
            title="India Export Pipeline 2026"
            subtitle="From production to net revenue ($B)"
            stages={[
              { label: 'Gross Production', sublabel: '$800B', value: 100, color: '#00d4ff' },
              { label: 'Processed Goods', sublabel: '$600B', value: 75, color: '#a78bfa' },
              { label: 'Exported', sublabel: '$450B', value: 56, color: '#34d399' },
              { label: 'Net Revenue', sublabel: '$380B', value: 48, color: '#10b981' },
            ]}
          />
          <SlopeChartCard
            title="Trade Balance: 2026 vs 2075 Shift"
            subtitle="India trade balance trajectory $B"
            data={[
              { economy: 'India', v2026: -80, v2075: 20, color: '#00d4ff' },
              { economy: 'USA', v2026: -950, v2075: -980, color: '#a78bfa' },
              { economy: 'China', v2026: 400, v2075: 200, color: '#f87171' },
              { economy: 'Germany', v2026: 50, v2075: 30, color: '#fbbf24' },
              { economy: 'Japan', v2026: 30, v2075: 15, color: '#34d399' },
              { economy: 'UK', v2026: -60, v2075: -40, color: '#60a5fa' },
            ]}
            unit="B"
          />
        </div>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default TradeBalanceView;
