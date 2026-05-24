import React, { useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';

import { buildChartData, gdpPerCapitaData, gdpGrowthData } from '@/data/economyProjections';
import { CustomTooltip, Card, KPICard, GaugeCard } from '@/components/charts/SharedComponents';
import {
  CalendarHeatmapCard,
  SlopeChartCard,
  TreemapCard,
  FunnelChartCard,
  BulletChartCard,
  RangeBarCard,
  SankeyFlowCard,
  BumpChartCard,
  AnimatedCounterCard,
  WaterfallChartCard,
} from '@/components/charts';

const ECONOMY_COLORS = {
  India: '#00d4ff',
  USA: '#ef4444',
  China: '#10b981',
  Germany: '#a855f7',
  Japan: '#f59e0b',
  UK: '#3b82f6',
};

const ECONOMIES = ['India', 'USA', 'China', 'Germany', 'Japan', 'UK'] as const;

const GDPGrowthView = () => {
  // Base growth rate data
  const gdpGrowthData = useMemo(() => buildChartData({
    IND: { start: 6.5, end: 5.5 },
    USA: { start: 2.2, end: 1.8 },
    CHN: { start: 4.8, end: 3.5 },
    DEU: { start: 1.5, end: 1.2 },
    JPN: { start: 0.9, end: 0.7 },
    GBR: { start: 1.8, end: 1.5 },
  }), []);

  // GDP Total data for stacked area
  const gdpTotalData = useMemo(() => buildChartData({
    IND: { start: 3.7, end: 12.0 },
    USA: { start: 27.4, end: 48.0 },
    CHN: { start: 17.7, end: 35.0 },
    DEU: { start: 4.3, end: 8.5 },
    JPN: { start: 4.2, end: 7.0 },
    GBR: { start: 3.1, end: 6.5 },
  }), []);

  // GDP Per Capita data
  const gdpPerCapitaData = useMemo(() => buildChartData({
    IND: { start: 2800, end: 12000 },
    USA: { start: 82000, end: 130000 },
    CHN: { start: 13500, end: 35000 },
    DEU: { start: 55000, end: 80000 },
    JPN: { start: 34000, end: 45000 },
    GBR: { start: 48000, end: 70000 },
  }), []);

  // R&D Spending data
  const researchSpendingData = useMemo(() => buildChartData({
    IND: { start: 0.7, end: 2.0 },
    USA: { start: 3.1, end: 3.4 },
    CHN: { start: 2.4, end: 3.0 },
    DEU: { start: 3.2, end: 3.5 },
    JPN: { start: 3.4, end: 3.8 },
    GBR: { start: 2.8, end: 3.2 },
  }), []);

  // Decade averages for bar chart
  const decadeAvgs = useMemo(() => [
    { decade: '2026-35', India: 6.8, USA: 2.1, China: 4.2, Germany: 1.3, Japan: 0.9, UK: 1.9 },
    { decade: '2036-45', India: 6.5, USA: 2.0, China: 3.8, Germany: 1.2, Japan: 0.9, UK: 1.8 },
    { decade: '2046-55', India: 6.2, USA: 1.9, China: 3.4, Germany: 1.2, Japan: 0.9, UK: 1.8 },
    { decade: '2056-65', India: 5.9, USA: 1.9, China: 3.0, Germany: 1.2, Japan: 0.9, UK: 1.7 },
    { decade: '2066-75', India: 5.6, USA: 1.8, China: 2.6, Germany: 1.2, Japan: 0.9, UK: 1.7 },
   ], []);

   // Area Spark Card
  const AreaSparkCard = ({ data, color, title }: { data: any[]; color: string; title: string }) => (
    <Card borderTopColor={color} style={{ height: '140px', padding: '16px 20px' }}>
      <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#64748b', marginBottom: '12px' }}>
        {title}
      </div>
      <ResponsiveContainer width="100%" height={80}>
        <AreaChart data={data} margin={{ top: 10, right: 0, left: -30, bottom: 0 }}>
          <defs>
            <linearGradient id={`sparkGradient${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="India"
            stroke={color}
            strokeWidth={2}
            fill={`url(#sparkGradient${color.replace('#', '')})`}
            dot={false}
          />
          <XAxis dataKey="year" hide />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );

  return (
    <div style={{
      padding: '24px',
      background: '#0a0a0f',
      fontFamily: "'Inter',system-ui,sans-serif",
      minHeight: '100vh',
    }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
            GDP Growth Analysis
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '999px', padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Projections</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          India Economic Intelligence · 2026–2075 · GDP growth trajectories and economic expansion
        </div>
      </div>

      {/* Row 1: GaugeCard col-3 | GaugeCard col-3 | AreaSparkCard col-3 | AreaSparkCard col-3 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '20px',
      }}>
        <GaugeCard
          value={6.5}
          max={10}
          label="India GDP Growth Rate"
          color="#10b981"
          unit="%"
        />
        <GaugeCard
          value={3.4}
          max={15}
          label="India GDP Per Capita"
          color="#00d4ff"
          unit="$"
        />
        <AreaSparkCard
          title="India GDP Growth Trajectory"
          color="#10b981"
          data={gdpGrowthData}
        />
        <AreaSparkCard
          title="Total GDP (Trillions USD)"
          color="#a855f7"
          data={gdpTotalData}
        />
      </div>

      {/* Row 2: AreaChart col-12 row-2 */}
      <Card borderTopColor="#00d4ff" style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#64748b', marginBottom: '16px' }}>
          GDP Total — Stacked Area 2026–2075
        </div>
        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '20px' }}>
          Nominal GDP in trillion USD · Six-economy comparison (stacked)
        </div>
        <ResponsiveContainer width="100%" height={360}>
          <AreaChart data={gdpTotalData} margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
            <defs>
              {Object.entries(ECONOMY_COLORS).map(([key, color]) => (
                <linearGradient key={key} id={`gradientArea${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.05} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,73,0.3)" />
            <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} tickFormatter={(v) => `$${v}T`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            <Area type="monotone" dataKey="India" stackId="1" stroke="#00d4ff" fill="url(#gradientAreaIndia)" fillOpacity={1} strokeWidth={2} />
            <Area type="monotone" dataKey="USA" stackId="1" stroke="#ef4444" fill="url(#gradientAreaUSA)" fillOpacity={1} strokeWidth={2} />
            <Area type="monotone" dataKey="China" stackId="1" stroke="#10b981" fill="url(#gradientAreaChina)" fillOpacity={1} strokeWidth={2} />
            <Area type="monotone" dataKey="Germany" stackId="1" stroke="#a855f7" fill="url(#gradientAreaGermany)" fillOpacity={1} strokeWidth={2} />
            <Area type="monotone" dataKey="Japan" stackId="1" stroke="#f59e0b" fill="url(#gradientAreaJapan)" fillOpacity={1} strokeWidth={2} />
            <Area type="monotone" dataKey="UK" stackId="1" stroke="#3b82f6" fill="url(#gradientAreaUK)" fillOpacity={1} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Row 4: LineChart col-8 | BarChart col-4 */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px',
        marginBottom: '20px',
      }}>
        <Card borderTopColor="#00d4ff">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#64748b', marginBottom: '12px' }}>
            GDP Growth Rate — 2026–2075
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '20px' }}>
            Annual real GDP growth % · India leading trajectory through 2075
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={gdpGrowthData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,73,0.3)" />
              <XAxis dataKey="year" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} tickFormatter={(v) => `${v.toFixed(1)}%`} domain={[0, 10]} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={6.5} stroke="#10b981" strokeDasharray="5 5" strokeWidth={1} />
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {Object.entries(ECONOMY_COLORS).map(([key, color]) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={color}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: color, strokeWidth: 0 }}
                  activeDot={{ r: 6, stroke: color, strokeWidth: 2, fill: '#0a0a0f' }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card borderTopColor="#f59e0b">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#64748b', marginBottom: '12px' }}>
            Decade Average GDP Growth
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '20px' }}>
            5-decade averages 2026–2075 · Growth in %
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={decadeAvgs} margin={{ top: 10, right: 10, left: 0, bottom: 20 }} barSize={36} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,73,0.3)" />
              <XAxis dataKey="decade" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 8]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="India" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="USA" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="China" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.6} />
              <Bar dataKey="Germany" fill="#a855f7" radius={[4, 4, 0, 0]} opacity={0.6} />
              <Bar dataKey="Japan" fill="#f59e0b" radius={[4, 4, 0, 0]} opacity={0.6} />
              <Bar dataKey="UK" fill="#3b82f6" radius={[4, 4, 0, 0]} opacity={0.6} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ── ADVANCED ANALYTICS SECTION ── */}
      <div style={{ padding: '0 24px 32px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          margin: '32px 0 20px',
        }}>
          <span style={{
            fontSize: 10, fontWeight: 700, color: '#475569',
            letterSpacing: '0.12em', textTransform: 'uppercase',
          }}>
            GROWTH DEEP DIVE
          </span>
          <div style={{ flex: 1, height: '1px', background: '#1e2d4a' }} />
        </div>

        {/* Counter row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 14, marginBottom: 18,
        }}>
          <AnimatedCounterCard
            value={6.5}
            label="India GDP Growth Rate"
            suffix="%"
            color="#00d4ff"
            decimals={1}
            subtitle="Annual real GDP growth 2026"
          />
          <AnimatedCounterCard
            value={3.5}
            label="India GDP Size"
            prefix="$"
            suffix="T"
            color="#a78bfa"
            decimals={1}
            subtitle="Nominal GDP in USD Trillions"
          />
        </div>

        {/* 2-col: Treemap + Slope */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16, marginBottom: 16,
          alignItems: 'start',
        }}>
          <div style={{ height: 320 }}>
            <TreemapCard
              title="India GDP Sector Breakdown 2026"
              subtitle="Contribution by economic sector"
              data={[
                { name: 'Services', value: 55, color: '#00d4ff' },
                { name: 'Manufacturing', value: 17, color: '#a78bfa' },
                { name: 'Agriculture', value: 15, color: '#34d399' },
                { name: 'Construction', value: 8, color: '#fbbf24' },
                { name: 'Mining & Others', value: 5, color: '#475569' },
              ]}
            />
          </div>
          <div style={{ height: 320 }}>
            <SlopeChartCard
              title="GDP Per Capita: 2026 vs 2075"
              subtitle="USD — convergence trajectory"
              unit="K"
              data={[
                { economy: 'India', v2026: 2.8, v2075: 28.0, color: '#00d4ff' },
                { economy: 'USA', v2026: 82.0, v2075: 130.0, color: '#a78bfa' },
                { economy: 'China', v2026: 13.5, v2075: 35.0, color: '#f87171' },
                { economy: 'Germany', v2026: 55.0, v2075: 80.0, color: '#fbbf24' },
                { economy: 'Japan', v2026: 34.0, v2075: 45.0, color: '#34d399' },
                { economy: 'UK', v2026: 48.0, v2075: 70.0, color: '#60a5fa' },
              ]}
            />
          </div>
        </div>

        {/* 2-col: Funnel + Calendar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16, marginBottom: 16,
          alignItems: 'start',
        }}>
          <div style={{ height: 320 }}>
            <FunnelChartCard
              title="India GDP Growth Pathway 2026"
              subtitle="From FDI input to GDP output"
              unit=""
              stages={[
                { label: 'FDI Inflow', sublabel: '$85B · 2.1% GDP', value: 100, color: '#00d4ff' },
                { label: 'Capital Formation', sublabel: '+$320B investment', value: 78, color: '#a78bfa' },
                { label: 'Employment Effect', sublabel: '+1.2M jobs', value: 56, color: '#34d399' },
                { label: 'GDP Output', sublabel: '$3.5T total', value: 38, color: '#10b981' },
              ]}
            />
          </div>
          <div style={{ height: 320 }}>
            <CalendarHeatmapCard
              title="India GDP Growth — Year by Year"
              subtitle="50-year trajectory 2026–2075"
              data={gdpGrowthData.map(d => ({ year: d.year, value: d.India }))}
              unit="%"
              colorScale={['#1e2d4a', '#00d4ff']}
            />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse{
          0%,100%{opacity:1}
          50%{opacity:0.4}
        }
      `}</style>
    </div>
  );
};

export default GDPGrowthView;