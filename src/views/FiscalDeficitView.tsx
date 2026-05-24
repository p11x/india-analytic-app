import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ComposedChart, Bar, Area, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { EconomyLineChart } from '@/components/charts/EconomyLineChart';
import { EconomyBarChart } from '@/components/charts/EconomyBarChart';
import {
  WaterfallChartCard,
  RangeBarCard,
  CalendarHeatmapCard,
} from '@/components/charts/AdvancedComponents';

// ── Data Structures ────────────────────────────────────────────────────────

type TrendingDataPoint = {
  year: number;
  IND_fiscal: number;
  USA_fiscal: number;
  CHN_fiscal: number;
  DEU_fiscal: number;
  JPN_fiscal: number;
  GBR_fiscal: number;
};

type TaxDebtDataPoint = {
  metric: string;
  IND: number;
  USA: number;
  CHN: number;
  DEU: number;
  JPN: number;
  GBR: number;
};

type StackedRevExpDataPoint = {
  year: number;
  Revenue: number;
  Expenditure: number;
};

type WaterfallDataPoint = {
  year: number;
  taxRevenue: number;
  govExpenditure: number;
  deficit: number;
  interest: number;
};

const trendingData: TrendingDataPoint[] = [
  { year: 2026, IND_fiscal: 5.8, USA_fiscal: 6.2, CHN_fiscal: 3.8, DEU_fiscal: 2.5, JPN_fiscal: 2.9, GBR_fiscal: 4.2 },
  { year: 2030, IND_fiscal: 5.0, USA_fiscal: 6.0, CHN_fiscal: 3.5, DEU_fiscal: 2.3, JPN_fiscal: 2.7, GBR_fiscal: 3.8 },
  { year: 2035, IND_fiscal: 4.4, USA_fiscal: 5.8, CHN_fiscal: 3.2, DEU_fiscal: 2.2, JPN_fiscal: 2.5, GBR_fiscal: 3.6 },
  { year: 2040, IND_fiscal: 4.2, USA_fiscal: 5.5, CHN_fiscal: 3.0, DEU_fiscal: 2.1, JPN_fiscal: 2.4, GBR_fiscal: 3.4 },
  { year: 2045, IND_fiscal: 4.1, USA_fiscal: 5.3, CHN_fiscal: 2.8, DEU_fiscal: 2.0, JPN_fiscal: 2.2, GBR_fiscal: 3.2 },
  { year: 2050, IND_fiscal: 4.0, USA_fiscal: 5.1, CHN_fiscal: 2.6, DEU_fiscal: 1.9, JPN_fiscal: 2.0, GBR_fiscal: 3.0 },
  { year: 2055, IND_fiscal: 4.0, USA_fiscal: 5.0, CHN_fiscal: 2.5, DEU_fiscal: 1.8, JPN_fiscal: 1.9, GBR_fiscal: 2.9 },
  { year: 2060, IND_fiscal: 4.0, USA_fiscal: 4.9, CHN_fiscal: 2.4, DEU_fiscal: 1.7, JPN_fiscal: 1.8, GBR_fiscal: 2.8 },
  { year: 2065, IND_fiscal: 4.0, USA_fiscal: 4.8, CHN_fiscal: 2.3, DEU_fiscal: 1.6, JPN_fiscal: 1.7, GBR_fiscal: 2.7 },
  { year: 2075, IND_fiscal: 4.0, USA_fiscal: 4.7, CHN_fiscal: 2.2, DEU_fiscal: 1.5, JPN_fiscal: 1.6, GBR_fiscal: 2.6 },
];

const taxDebtData: TaxDebtDataPoint[] = [
  { metric: 'Tax Revenue % GDP', IND: 17.5, USA: 27.0, CHN: 16.0, DEU: 25.0, JPN: 20.0, GBR: 28.0 },
  { metric: 'Govt Debt % GDP',   IND: 84.0, USA: 180.0, CHN: 75.0, DEU: 65.0, JPN: 260.0, GBR: 100.0 },
  { metric: 'Interest % GDP',    IND: 2.8, USA: 3.5, CHN: 2.0, DEU: 1.2, JPN: 1.0, GBR: 2.5 },
  { metric: 'Primary Balance % GDP', IND: -2.2, USA: -2.6, CHN: -1.5, DEU: -0.8, JPN: -1.6, GBR: -1.9 },
];

const stackedRevExpData: StackedRevExpDataPoint[] = [
  { year: 2026, Revenue: 22.0, Expenditure: 30.0 },
  { year: 2030, Revenue: 23.5, Expenditure: 28.5 },
  { year: 2035, Revenue: 24.5, Expenditure: 28.9 },
  { year: 2040, Revenue: 25.0, Expenditure: 29.2 },
  { year: 2045, Revenue: 25.5, Expenditure: 29.6 },
  { year: 2050, Revenue: 26.0, Expenditure: 30.0 },
  { year: 2055, Revenue: 26.0, Expenditure: 30.0 },
  { year: 2060, Revenue: 26.0, Expenditure: 30.0 },
  { year: 2065, Revenue: 26.0, Expenditure: 30.0 },
  { year: 2075, Revenue: 26.0, Expenditure: 30.0 },
];

const waterfallData: WaterfallDataPoint[] = [
  { year: 2026, taxRevenue: 22.0, govExpenditure: 25.2, interest: 2.8, deficit: 5.8 },
  { year: 2030, taxRevenue: 23.5, govExpenditure: 25.0, interest: 2.5, deficit: 4.0 },
  { year: 2035, taxRevenue: 24.5, govExpenditure: 25.7, interest: 2.2, deficit: 3.4 },
  { year: 2040, taxRevenue: 25.0, govExpenditure: 26.0, interest: 2.2, deficit: 3.2 },
  { year: 2045, taxRevenue: 25.5, govExpenditure: 26.4, interest: 2.2, deficit: 3.1 },
  { year: 2050, taxRevenue: 26.0, govExpenditure: 26.8, interest: 2.2, deficit: 3.0 },
  { year: 2055, taxRevenue: 26.0, govExpenditure: 26.8, interest: 2.0, deficit: 2.8 },
  { year: 2060, taxRevenue: 26.0, govExpenditure: 27.0, interest: 2.0, deficit: 2.8 },
  { year: 2065, taxRevenue: 26.0, govExpenditure: 27.0, interest: 2.0, deficit: 2.8 },
  { year: 2075, taxRevenue: 26.0, govExpenditure: 27.0, interest: 2.0, deficit: 2.8 },
];

const COLORS = {
  IND: '#00d4ff',
  Revenue: '#10b981',
  Expenditure: '#ef4444',
  interest: '#f97316',
  deficit: '#991b1b',
};

// ── MiniChart Components ───────────────────────────────────────────────────

const MiniLineChart: React.FC<{ data: TrendingDataPoint[]; color: string }> = ({ data, color }) => (
  <ResponsiveContainer width="100%" height={200}>
    <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
      <XAxis dataKey="year" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={v => `${v}%`} domain={[0, 8]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip
        formatter={(value: number) => [`${value}%`, 'India']}
        contentStyle={{
          backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px',
          color: '#fff', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
        }}
        labelStyle={{ color: '#9ca3af' }}
      />
      <Line type="monotone" dataKey="IND_fiscal" name="India Deficit % GDP" stroke={color} strokeWidth={3} dot={false} activeDot={{ r: 5, fill: color, stroke: '#fff', strokeWidth: 2 }} />
    </LineChart>
  </ResponsiveContainer>
);

const WaterfallBarChart: React.FC<{ data: WaterfallDataPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={240}>
    <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
      <XAxis dataKey="year" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={v => `${Math.abs(v)}%`} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip
        formatter={(value: number, name: string) => [`${Math.abs(value)}%`, name]}
        contentStyle={{
          backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px',
          color: '#fff', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
        }}
      />
      {/* Stacked positive bar: Tax Revenue */}
      <Bar dataKey="taxRevenue" name="Tax Revenue" fill={COLORS.Revenue} stackId="a" radius={[0, 4, 0, 0]} />
      {/* Negative bars (expenditure components) */}
       <Bar dataKey="govExpenditure" name="Govt Expenditure" fill={COLORS.Expenditure} stackId="b" radius={0} />
       <Bar dataKey="interest" name="Interest Payments" fill={COLORS.interest} stackId="b" radius={0} />
      {/* Deficit bar (bottom negative) */}
      <Bar dataKey="deficit" name="Fiscal Deficit" fill={COLORS.deficit} stackId="b" radius={[0, 0, 4, 0]} />
    </ComposedChart>
  </ResponsiveContainer>
);

const GroupedBarChart: React.FC<{ data: TaxDebtDataPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={220}>
    <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
      <XAxis dataKey="metric" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} interval={0} angle={-10} textAnchor="end" height={40} />
      <YAxis tickFormatter={v => `${v}%`} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip
        formatter={(value: number) => [`${value}%`, '']}
        contentStyle={{
          backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px',
          color: '#fff', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
        }}
      />
      <Bar dataKey="IND" name="India" fill={COLORS.IND} radius={[4, 4, 0, 0]} barSize={32} />
      <Bar dataKey="USA" name="USA" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
      <Bar dataKey="CHN" name="China" fill="#eab308" radius={[4, 4, 0, 0]} barSize={32} />
      <Bar dataKey="DEU" name="Germany" fill="#a855f7" radius={[4, 4, 0, 0]} barSize={32} />
      <Bar dataKey="JPN" name="Japan" fill="#f97316" radius={[4, 4, 0, 0]} barSize={32} />
      <Bar dataKey="GBR" name="UK" fill="#ec4899" radius={[4, 4, 0, 0]} barSize={32} />
    </ComposedChart>
  </ResponsiveContainer>
);

const DebtTrajectoryLine: React.FC<{ data: TrendingDataPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={200}>
    <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
      <XAxis dataKey="year" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={v => `${v}%`} domain={[50, 160]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip
        formatter={(value: number) => [`${value}%`, 'India Debt']}
        contentStyle={{
          backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px',
          color: '#fff', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
        }}
      />
      <ReferenceLine y={84} stroke="#10b981" strokeDasharray="4 4" label={{ value: 'Current 84%', fill: '#10b981', fontSize: 10 }} />
      <ReferenceLine y={65} stroke="#10b981" strokeDasharray="4 4" label={{ value: 'Target 65%', fill: '#10b981', fontSize: 10 }} />
      <Line type="monotone" dataKey="IND_fiscal" name="Govt Debt % GDP" stroke={COLORS.IND} strokeWidth={3} dot={false} />
    </LineChart>
  </ResponsiveContainer>
);

const StackedAreaChart: React.FC<{ data: StackedRevExpDataPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={180}>
    <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
      <XAxis dataKey="year" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <YAxis tickFormatter={v => `${v}%`} domain={[0, 60]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
      <Tooltip
        formatter={(value: number) => [`${value}%`, '']}
        contentStyle={{
          backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '8px',
          color: '#fff', fontSize: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
        }}
      />
      <Area type="monotone" dataKey="Revenue" name="Revenue" stackId="1" fill={COLORS.Revenue} stroke={COLORS.Revenue} />
      <Area type="monotone" dataKey="Expenditure" name="Expenditure" stackId="1" fill={COLORS.Expenditure} stroke={COLORS.Expenditure} />
    </ComposedChart>
  </ResponsiveContainer>
);

// ── KPI Card ────────────────────────────────────────────────────────────────

const KPICard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
}> = ({ title, value, subtitle, color }) => (
  <div style={{
    background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
    borderTop: `3px solid ${color}`,
    borderRadius: '20px',
    padding: '20px',
  }}>
    <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
      {title}
    </div>
    <div style={{
      fontSize: '26px', fontWeight: 700, color: '#fff',
      fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px',
    }}>
      {value}
    </div>
    {subtitle && (
      <div style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280' }}>
        {subtitle}
      </div>
    )}
  </div>
);

// ── Main View ───────────────────────────────────────────────────────────────

const FiscalDeficitView: React.FC = () => {
  // KPI values
  const deficitCurrent = '5.8%';
  const deficitProjected = '4.0%';
  const debtCurrent = '84%';
  const debtProjected = '65%';
  const taxRevenueCurrent = '17.5%';
  const primaryBalance = '-2.2%';

  return (
    <div style={{
      padding: '32px 40px',
      background: '#0a0a0f',
      fontFamily: "'Inter',system-ui,sans-serif",
      minHeight: '100vh',
    }}>
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
            Fiscal Deficit Analysis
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
          India Economic Intelligence · 2026–2075 · Fiscal sustainability and budget balance
        </div>
      </div>

      {/* ── Row 1: KPI Cards ─────────────────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        <KPICard title="Fiscal Deficit %" value={deficitCurrent} color={COLORS.Expenditure} subtitle="Current (2026)" />
        <KPICard title="Fiscal Deficit %" value={deficitProjected} color="#10b981" subtitle="Projected (2075)" />
        <KPICard title="Govt Debt % GDP" value={debtCurrent} color="#06b6d4" subtitle="Current (2026)" />
        <KPICard title="Govt Debt % GDP" value={debtProjected} color="#a855f7" subtitle="Projection Target" />
      </div>

      {/* ── Row 2: Deficit Trends + India Waterfall ─────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(400px,1fr))',
        gap: '20px',
        marginBottom: '20px',
      }}>
        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px', padding: '20px',
        }}>
          <div style={{ marginBottom: '8px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>
              Multi-Country Deficit Trends
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0 0' }}>
              Fiscal deficit % GDP projection comparison across major economies
            </p>
          </div>
          <MiniLineChart data={trendingData} color="#00d4ff" />
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px', padding: '20px',
        }}>
          <div style={{ marginBottom: '8px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>
              India Fiscal Structure (Waterfall)
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0 0' }}>
              Deficit decomposition: revenue, expenditure components, interest
            </p>
          </div>
          <WaterfallBarChart data={waterfallData} />
        </div>
      </div>

      {/* ── Row 3: Grouped Bars + Debt Trajectory ───────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(400px,1fr))',
        gap: '20px',
        marginBottom: '20px',
      }}>
        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px', padding: '20px',
        }}>
          <div style={{ marginBottom: '8px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>
              Fiscal Metrics Comparison
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0 0' }}>
              Tax revenue, debt, interest & primary balance vs global peers
            </p>
          </div>
          <GroupedBarChart data={taxDebtData} />
        </div>

        <div style={{
          background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px', padding: '20px',
        }}>
          <div style={{ marginBottom: '8px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: 0 }}>
              Govt Debt Trajectory — India
            </h3>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '4px 0 0 0' }}>
              Debt-to-GDP path with consolidation target to 65% by 2075
            </p>
          </div>
          <DebtTrajectoryLine data={trendingData} />
        </div>
      </div>

      {/* ── Row 4: Stacked Revenue vs Expenditure ───────────────────────────── */}
      <div style={{
        background: 'rgba(13,13,20,0.9)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px', padding: '24px',
        marginBottom: '20px',
      }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', margin: 0 }}>
            India: Revenue vs Expenditure
          </h3>
          <p style={{ fontSize: '13px', color: '#6b7280', margin: '4px 0 0 0' }}>
            Stacked area chart showing fiscal expansion and consolidation dynamics
          </p>
        </div>
        <StackedAreaChart data={stackedRevExpData} />
      </div>

{/* ── FISCAL ANALYTICS ───────────────────────────────────────────── */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#00d4ff' }}>
            FISCAL ANALYTICS
          </div>
          <div style={{ flex: 1, height: '1px', background: 'linear-gradient(90deg, #00d4ff40, transparent)' }} />
        </div>

        {/* Row 1: WaterfallChartCard + RangeBarCard */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
          gap: '20px',
          marginBottom: '20px',
          alignItems: 'start',
        }}>
          <WaterfallChartCard
            title="India Fiscal Position Breakdown 2026"
            subtitle="Revenue & expenditure components as % of GDP"
            data={[
              { name: 'Tax Revenue', value: 17.5, cumulative: 17.5, type: 'positive' },
              { name: 'Non-Tax Revenue', value: 2.0, cumulative: 19.5, type: 'positive' },
              { name: 'Total Revenue', value: 19.5, cumulative: 19.5, type: 'total' },
              { name: 'Expenditure', value: -22.0, cumulative: -2.5, type: 'negative' },
              { name: 'Interest Payments', value: -3.5, cumulative: -6.0, type: 'negative' },
              { name: 'Fiscal Deficit', value: -5.9, cumulative: -5.9, type: 'total' },
            ]}
            unit="%"
          />
          <RangeBarCard
            title="Fiscal Deficit Range 2026–2075 — All Six Economies"
            subtitle="Historical min/max with current 2026 baseline"
            data={[
              { economy: 'India', min: 4.0, max: 6.5, current: 5.8, color: '#00d4ff' },
              { economy: 'USA', min: 5.0, max: 7.0, current: 5.5, color: '#a78bfa' },
              { economy: 'China', min: 3.5, max: 5.0, current: 3.8, color: '#f87171' },
              { economy: 'Germany', min: 2.0, max: 3.5, current: 2.5, color: '#fbbf24' },
              { economy: 'Japan', min: 4.0, max: 6.0, current: 4.5, color: '#34d399' },
              { economy: 'UK', min: 3.5, max: 5.0, current: 4.0, color: '#60a5fa' },
            ]}
            unit="%"
          />
        </div>

        {/* Row 2: Full-width CalendarHeatmapCard */}
        <CalendarHeatmapCard
          title="India Fiscal Deficit by Year 2026–2075"
          subtitle="Deficit as % of GDP (darker red = higher deficit)"
          data={trendingData.map(d => ({ year: d.year, value: Math.abs(d.IND_fiscal) }))}
          unit="%"
          colorScale={['#1e2d4a', '#ef4444']}
        />
      </div>

      {/* ── Pulse Animation ──────────────────────────────────────────────────── */}
      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default FiscalDeficitView;
