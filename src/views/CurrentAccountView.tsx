import React from 'react';
import { Card, KPICard, CustomTooltip } from '@/components/charts/SharedComponents';
import {
  SankeyFlowCard,
  SlopeChartCard,
  RangeBarCard,
} from '@/components/charts/AdvancedComponents';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import { ECONOMY_COLORS } from '@/lib/designSystem';
import { buildChartData } from '@/data/economyProjections';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';

const CurrentAccountView = () => {
  // ── Base trend data ──────────────────────────────────────────────
  const caTrendData = buildChartData({
    IND: { start: -1.5, end: -0.5 },
    USA: { start: -3.5, end: -3.2 },
    CHN: { start: 1.5, end: 0.5 },
    DEU: { start: 4.0, end: 2.0 },
    JPN: { start: 2.5, end: 1.5 },
    GBR: { start: -3.0, end: -2.8 },
  });

  // Exports vs Imports (grouped bars) — 2026–2075
  const years = Array.from({ length: 50 }, (_, i) => 2026 + i);
  const exportsImportsData = years.map((year, idx) => {
    const t = idx / 49;
    const lerp = (s: number, e: number) => s + (e - s) * t;
    const exp = lerp(21, 32);
    const imp = lerp(25, 33);
    return { year, Exports: exp, Imports: imp, Balance: exp - imp };
  });

  // India Current Account composition (absolute basis for pie area)
  const caComposition = [
    { name: 'Merchandise Deficit', value: 8.5, sign: -1, color: '#ef4444' },
    { name: 'Services Surplus',     value: 4.2, sign: +1, color: '#10b981' },
    { name: 'Remittances',          value: 3.0, sign: +1, color: '#fbbf24' },
    { name: 'Investment Income',    value: 2.2, sign: -1, color: '#f87171' },
  ];

  // FX Reserves (USD B) — 2026–2075
  const fxReservesData = buildChartData({
    IND: { start: 600, end: 800 },
    USA: { start: 140, end: 180 },
    CHN: { start: 3200, end: 4000 },
    DEU: { start: 200, end: 250 },
    JPN: { start: 1300, end: 1600 },
    GBR: { start: 200, end: 220 },
  });

  // Services Balance (% of GDP) — 2026–2075
  const servicesBalanceData = buildChartData({
    IND: { start: 4.5, end: 5.5 },
    USA: { start: 3.2, end: 3.6 },
    CHN: { start: 1.0, end: 1.4 },
    DEU: { start: 5.0, end: 5.2 },
    JPN: { start: 1.8, end: 2.0 },
    GBR: { start: 4.8, end: 5.0 },
  });

  // KPI values (latest year = 2026)
  const kpiCA   = -0.5;
  const kpiTB   = -1.2;
  const kpiRem  = 120;

  // Economy color map (from designSystem)
  const economyColors = ECONOMY_COLORS;

  // ── Pie Tooltip ──────────────────────────────────────────────────
  const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload.length) return null;
    const { name, value, color } = payload[0].payload;
    const sign = (payload[0].payload as any).sign;
    const signStr = sign > 0 ? '+' : '';
    return (
      <div style={{
        background: 'rgba(15,22,41,0.95)', border: '1px solid #1e2d4a',
        borderRadius: '8px', padding: '8px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}>
        <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>{name}</p>
        <p style={{ color, fontSize: '12px', fontWeight: 600 }}>
          {signStr}{value.toFixed(1)}% of GDP
        </p>
      </div>
    );
  };

  // ── Render ───────────────────────────────────────────────────────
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
            Current Account & External Sector
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '999px', padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981',
              boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Projections</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          India Economic Intelligence · 2026–2075 · External balance and cross-border flows
        </div>
      </div>

      {/* ── Row 1 — KPI Cards ──────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px',
        marginBottom: '24px',
      }}>
        <KPICard
          label="Current Account Balance"
          value={`${kpiCA}%`}
          delta={0.5}
          isUp={kpiCA < 0}
          color={economyColors.India}
          subtitle="2026 · % of GDP"
        />
        <KPICard
          label="Trade Balance"
          value={`${kpiTB}%`}
          delta={0.6}
          isUp={kpiTB < 0}
          color={economyColors.USA}
          subtitle="2026 · % of GDP"
        />
        <KPICard
          label="Remittances"
          value={`$${kpiRem}B`}
          delta={5.5}
          isUp={true}
          color={economyColors.China}
          subtitle="2026 · Inward flows"
        />
      </div>

      {/* ── Row 2 — Current Account Multi-Country Line Chart ───────── */}
      <div style={{ marginBottom: '24px' }}>
        <EconomyLineChart
          title="Current Account Balance — Comparative Trajectories"
          subtitle="% of GDP · India vs G6 economies (zero reference line)"
          data={caTrendData}
          yAxisFormatter={(v) => `${v.toFixed(1)}%`}
          yAxisDomain={[-5, 6]}
          referenceLines={[{ y: 0, label: 'Break-even' }]}
        />
      </div>

      {/* ── Row 3 — Exports vs Imports (Bar) | CA Composition (Pie) ─ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '24px',
      }}>
        {/* Exports vs Imports grouped bar */}
        <Card style={{ padding: 0, background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px' }}>
          <div style={{ padding: '20px 24px 0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              India Trade: Exports vs Imports
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0', letterSpacing: '0.02em' }}>
              % of GDP · Grouped annual comparison
            </p>
          </div>
          <div style={{ padding: '16px 24px 24px' }}>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={exportsImportsData} margin={{ top: 12, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="year" stroke="#64748b" fontSize={11} tick={{ fill: '#64748b' }} interval={4} />
                <YAxis stroke="#64748b" fontSize={11} tick={{ fill: '#64748b' }} tickFormatter={(v) => `${v}%`} domain={[10, 45]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="top" height={36} iconType="square" wrapperStyle={{ paddingTop: '0', color: '#94a3b8', fontSize: '12px' }} />
                <Bar dataKey="Exports" fill={economyColors.India} radius={[4, 4, 0, 0]} />
                <Bar dataKey="Imports" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* CA Composition Pie (donut) */}
        <Card style={{ padding: 0, background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px' }}>
          <div style={{ padding: '20px 24px 0' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              India Current Account Composition
            </h3>
            <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0', letterSpacing: '0.02em' }}>
              % of GDP · Absolute wedge size, sign in tooltip
            </p>
          </div>
          <div style={{ padding: '8px 0' }}>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={caComposition}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  innerRadius={75}
                  paddingAngle={2}
                  stroke="rgba(10,10,15,0.8)"
                  strokeWidth={3}
                >
                  {caComposition.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend
                  verticalAlign="middle"
                  align="right"
                  layout="vertical"
                  iconType="square"
                  wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingLeft: '16px' }}
                  formatter={(value: string, entry: any) => {
                    const signStr = entry.payload.sign > 0 ? '+' : '';
                    const pct = (entry.payload.value / caComposition.reduce((s, d) => s + d.value, 0) * 100).toFixed(1);
                    return `${value} ${signStr}${entry.payload.value.toFixed(1)}% · ${pct}%`;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

{/* ── EXTERNAL BALANCE ─────────────────────────────────────────────── */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00d4ff' }}>
            EXTERNAL BALANCE
          </div>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, #00d4ff40, transparent)' }} />
        </div>

        {/* Row 1: SankeyFlowCard + SlopeChartCard */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
          gap: '20px',
          marginBottom: '20px',
          alignItems: 'start',
        }}>
          <SankeyFlowCard
            title="Current Account Flow — India"
            subtitle="USD billions · Trade, services, remittances, income"
            flows={[
              { from: 'Exports', to: 'Trade Balance', value: 280, color: '#10b981' },
              { from: 'Imports', to: 'Trade Balance', value: -250, color: '#ef4444' },
              { from: 'Services', to: 'Services Surplus', value: 80, color: '#06b6d4' },
              { from: 'Remittances', to: 'Inflow', value: 120, color: '#f59e0b' },
            ]}
          />
          <SlopeChartCard
            title="Current Account Balance — Slope"
            subtitle="% of GDP · 2026 to 2075 trajectory"
            data={[
              { economy: 'India', v2026: -1.5, v2075: -0.5, color: '#00d4ff' },
              { economy: 'USA', v2026: -3.5, v2075: -3.2, color: '#3b82f6' },
              { economy: 'China', v2026: 1.5, v2075: 0.5, color: '#fbbf24' },
              { economy: 'Germany', v2026: 4.0, v2075: 2.0, color: '#a855f7' },
              { economy: 'Japan', v2026: 2.5, v2075: 1.5, color: '#f97316' },
              { economy: 'UK', v2026: -3.0, v2075: -2.8, color: '#ec4899' },
            ]}
            unit="%"
          />
        </div>

        {/* Row 2: Full-width RangeBarCard */}
        <RangeBarCard
          title="Current Account Range 2026–2075 — All Six Economies"
          subtitle="Historical min/max with current 2026 baseline"
          data={[
            { economy: 'India', min: -2.5, max: 0.5, current: -0.5, color: '#00d4ff' },
            { economy: 'USA', min: -4.5, max: -3.0, current: -3.5, color: '#3b82f6' },
            { economy: 'China', min: -0.5, max: 2.0, current: 1.5, color: '#fbbf24' },
            { economy: 'Germany', min: 1.5, max: 4.5, current: 4.0, color: '#a855f7' },
            { economy: 'Japan', min: 1.0, max: 3.0, current: 2.5, color: '#f97316' },
            { economy: 'UK', min: -4.0, max: -2.5, current: -3.0, color: '#ec4899' },
          ]}
          unit="%"
        />
      </div>

      {/* ── Pulse Animation ──────────────────────────────────────────────────── */}
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default CurrentAccountView;
