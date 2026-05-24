import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Card, KPICard, StatCard, CustomTooltip
} from '@/components/charts/SharedComponents';
import {
  TreemapCard,
  BulletChartCard,
  SlopeChartCard,
  CalendarHeatmapCard,
  BumpChartCard,
  AnimatedCounterCard,
  WaterfallChartCard,
  FunnelChartCard,
  RangeBarCard,
  SankeyFlowCard,
} from '@/components/charts';
import { ECONOMY_COLORS, ECONOMIES, getRankBg } from '@/lib/designSystem';
import { buildChartData, economyProjections, gdpGrowthData } from '@/data/economyProjections';

const EconomicSnapshotView = () => {
  const snapshotBarData = [
    { metric: 'GDP Growth (%)', IND: 6.5, USA: 2.0, CHN: 4.5, DEU: 1.3, JPN: 0.9, GBR: 1.8 },
    { metric: 'Inflation (%)', IND: 4.3, USA: 2.8, CHN: 2.1, DEU: 2.2, JPN: 1.8, GBR: 2.9 },
    { metric: 'FDI (% GDP)', IND: 2.8, USA: 1.9, CHN: 0.9, DEU: 1.6, JPN: 1.2, GBR: 2.6 },
    { metric: 'Trade Balance (% GDP)', IND: -1.3, USA: -3.0, CHN: 0.8, DEU: 2.5, JPN: 0.5, GBR: -2.5 },
    { metric: 'Fiscal Deficit (% GDP)', IND: 4.8, USA: 5.5, CHN: 4.0, DEU: 2.2, JPN: 5.0, GBR: 4.3 },
  ];

  const radarData = [
    { metric: 'GDP Growth', fullMark: 10, IND: 8.5, USA: 2.5, CHN: 6.5, DEU: 2.0, JPN: 1.5, GBR: 2.2 },
    { metric: 'HDI', fullMark: 10, IND: 7.5, USA: 9.8, CHN: 8.5, DEU: 9.7, JPN: 9.6, GBR: 9.5 },
    { metric: 'Trade', fullMark: 10, IND: 4.5, USA: 6.5, CHN: 8.0, DEU: 9.0, JPN: 5.0, GBR: 7.5 },
    { metric: 'FDI', fullMark: 10, IND: 6.0, USA: 8.0, CHN: 3.0, DEU: 7.0, JPN: 4.0, GBR: 8.5 },
    { metric: 'Employment', fullMark: 10, IND: 6.5, USA: 9.5, CHN: 8.0, DEU: 9.0, JPN: 8.5, GBR: 9.0 },
    { metric: 'Innovation', fullMark: 10, IND: 4.0, USA: 9.5, CHN: 7.0, DEU: 9.0, JPN: 9.2, GBR: 8.5 },
  ];

  const gdpAreaData = buildChartData(economyProjections.gdpTotal);

  const statBadges = ECONOMIES.map(economy => ({
    country: economy,
    value: economy === 'India' ? '$3.5T' :
           economy === 'USA' ? '$28.0T' :
           economy === 'China' ? '$22.0T' :
           economy === 'Germany' ? '$4.0T' :
           economy === 'Japan' ? '$4.2T' : '$3.3T',
    color: ECONOMY_COLORS[economy as keyof typeof ECONOMY_COLORS],
    growth: economy === 'India' ? '+6.5%' :
            economy === 'USA' ? '+2.0%' :
            economy === 'China' ? '+4.5%' :
            economy === 'Germany' ? '+1.3%' :
            economy === 'Japan' ? '+0.9%' : '+1.8%',
  }));

  const createSpark = (base: number) =>
    Array.from({ length: 10 }, () => ({ value: base + Math.random() * 3 }));

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a', paddingBottom: '40px' }}>
      <div style={{ padding: '24px 40px 32px', borderBottom: '1px solid #1e2d4a', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>
            Economic Snapshot
          </h1>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(0,212,255,0.1)',
            border: '1px solid rgba(0,212,255,0.3)',
            borderRadius: '999px',
            padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#00d4ff', boxShadow: '0 0 8px #00d4ff' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#00d4ff' }}>2026 Baseline</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          6-Economy Comparative Analysis · Key Economic Indicators
        </div>
      </div>

      <div className="bento-grid">
        {/* Row 1: 6 Stat Badges */}
        {statBadges.map((stat, i) => (
          <StatCard
            key={stat.country}
            label={stat.country}
            value={stat.value}
            growth={`${stat.growth} YoY`}
            color={stat.color}
          />
        ))}

        {/* Row 2: Grouped Bar Chart (full width) */}
        <Card style={{ gridColumn: 'span 12', padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e2d4a' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
              Multi-Metric Economic Comparison
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0' }}>
              5 key indicators across all 6 economies (2026 forecast)
            </p>
          </div>
          <div style={{ padding: '20px' }}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={snapshotBarData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                <XAxis dataKey="metric" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {ECONOMIES.map(e => (
                  <Bar
                    key={e}
                    dataKey={e === 'USA' ? 'USA' : e === 'China' ? 'CHN' : e === 'India' ? 'IND' : e === 'Germany' ? 'DEU' : e === 'Japan' ? 'JPN' : 'GBR'}
                    fill={ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Row 3: Radar + HeatmapTable */}
        <Card style={{ gridColumn: 'span 6', padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e2d4a' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
              6-Economy Profile Radar
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0' }}>
              Multi-dimensional economic performance
            </p>
          </div>
          <div style={{ padding: '16px' }}>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#1e2d4a" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 11 }} />
                {ECONOMIES.map(e => (
                  <Radar
                    key={e}
                    name={e}
                    dataKey={e}
                    stroke={ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]}
                    fill={ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]}
                    fillOpacity={0.08}
                    strokeWidth={1.5}
                  />
                ))}
                <Legend iconType="circle" iconSize={8} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card style={{ gridColumn: 'span 6', padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e2d4a' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
              Scorecard Heatmap
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0' }}>
              India performance across metrics
            </p>
          </div>
          <div style={{ padding: '20px' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e2d4a' }}>
                    <th style={{ color: '#64748b', textAlign: 'left', padding: '8px 4px', fontSize: '10px' }}>Metric</th>
                    {ECONOMIES.map(e => (
                      <th key={e} style={{ color: ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS], padding: '8px 4px', fontSize: '10px' }}>{e}</th>
                    ))}
                    <th style={{ color: '#64748b', padding: '8px 4px', fontSize: '10px' }}>Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshotBarData.map((row, i) => {
                    const indValue = row.IND;
                    const values = Object.entries(row).filter(([k]) => k !== 'metric' && k !== 'indiaRank');
                    const sorted = values.sort((a, b) => (a[1] as number) - (b[1] as number)) as [string, number][];
                    const rank = sorted.findIndex(v => v[0] === 'IND') + 1;
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid #0a0e1a' }}>
                        <td style={{ color: '#94a3b8', padding: '8px 4px', fontSize: '10px' }}>{row.metric}</td>
                        {ECONOMIES.map(e => (
                          <td key={e} style={{
                            color: e === 'India' ? '#00d4ff' : '#f1f5f9',
                            fontWeight: e === 'India' ? 700 : 400,
                            padding: '8px 4px',
                            textAlign: 'center',
                            fontSize: '10px',
                            background: e === 'India' ? 'rgba(0,212,255,0.1)' : 'transparent',
                          }}>
                            {row[e as keyof typeof row] as number}
                          </td>
                        ))}
                        <td style={{ textAlign: 'center', padding: '8px 4px' }}>
                          <span style={{
                            background: getRankBg(rank),
                            color: '#fff',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            fontSize: '9px',
                            fontWeight: 700,
                          }}>
                            #{rank}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        {/* Row 4: Stacked Area Chart */}
        <Card style={{ gridColumn: 'span 12', padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #1e2d4a' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#f1f5f9', margin: 0 }}>
              GDP Total — Stacked Area Projection
            </h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0' }}>
              Cumulative GDP in trillions USD · 2026–2075
            </p>
          </div>
          <div style={{ padding: '20px' }}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={gdpAreaData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" />
                <XAxis dataKey="year" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${v}T`} domain={[0, 50]} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {ECONOMIES.map(e => (
                  <Area
                    key={e}
                    type="monotone"
                    dataKey={e}
                    stackId="1"
                    stroke={ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]}
                    fill={ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]}
                    fillOpacity={0.7}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Row 5: BulletChartCard + RangeBarCard */}
        <BulletChartCard
          title="Actual vs Target — Key Indicators"
          subtitle="India 2026 performance against 2030 targets"
          data={[
            { label: 'GDP Growth', actual: 6.5, target: 7.0, max: 10, unit: '%', color: '#10b981' },
            { label: 'Inflation', actual: 4.3, target: 4.0, max: 8, unit: '%', color: '#f59e0b' },
            { label: 'FDI Inflow', actual: 2.1, target: 3.0, max: 6, unit: '%', color: '#a78bfa' },
            { label: 'Unemployment', actual: 7.8, target: 5.5, max: 15, unit: '%', color: '#f87171' },
            { label: 'Fiscal Deficit', actual: 4.8, target: 3.5, max: 10, unit: '%', color: '#ef4444' },
            { label: 'Current Account', actual: -1.5, target: -0.5, max: 5, unit: '%', color: '#00d4ff' },
          ]}
        />

        {/* Additional rows continue in bento-grid */}
        <div style={{ padding: '0 24px 32px' }}>
          {/* Section header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            margin: '32px 0 20px',
          }}>
            <span style={{
              fontSize: 10, fontWeight: 700, color: '#475569',
              letterSpacing: '0.12em', textTransform: 'uppercase',
            }}>
              COMPARATIVE ANALYTICS
            </span>
            <div style={{ flex: 1, height: '1px', background: '#1e2d4a' }} />
          </div>

          {/* BulletChartCard + RangeBarCard */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16, marginBottom: 16,
            alignItems: 'start',
          }}>
            <BulletChartCard
              title="Actual vs Target — Key Indicators"
              subtitle="India 2026 performance vs IMF targets"
              data={[
                { label: 'GDP Growth', actual: 6.5, target: 7.0, max: 10, color: '#00d4ff', unit: '%' },
                { label: 'Inflation', actual: 4.8, target: 4.0, max: 12, color: '#fbbf24', unit: '%' },
                { label: 'FDI Inflow', actual: 2.1, target: 3.0, max: 6, color: '#10b981', unit: '%GDP' },
                { label: 'Unemployment', actual: 7.8, target: 5.0, max: 15, color: '#ef4444', unit: '%' },
              ]}
            />
            <RangeBarCard
              title="GDP Growth Rate Range 2026–2075"
              subtitle="Min / Max / Current per economy"
              unit="%"
              data={ECONOMIES.map(e => ({
                economy: e,
                min: Math.min(...gdpGrowthData.map((d: any) => d[e] ?? 0)),
                max: Math.max(...gdpGrowthData.map((d: any) => d[e] ?? 0)),
                current: gdpGrowthData[0]?.[e] ?? 0,
                color: ECONOMY_COLORS[e as keyof typeof ECONOMY_COLORS]
              }))}
            />
          </div>

          {/* TreemapCard */}
          <TreemapCard
            title="Economic Sector Contribution — India 2026"
            subtitle="% of GDP by sector"
            data={[
              { name: 'Services 55%', value: 55, color: '#00d4ff' },
              { name: 'Manufacturing 17%', value: 17, color: '#a78bfa' },
              { name: 'Agriculture 15%', value: 15, color: '#34d399' },
              { name: 'Construction 8%', value: 8, color: '#fbbf24' },
              { name: 'Mining 5%', value: 5, color: '#f87171' },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export default EconomicSnapshotView;