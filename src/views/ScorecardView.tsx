import React from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ComposedChart
} from 'recharts';
import { Card, RankBadge, CustomTooltip } from '@/components/charts/SharedComponents';
import {
  TreemapCard,
  BulletChartCard,
  SlopeChartCard,
  CalendarHeatmapCard,
  BumpChartCard,
  WaterfallChartCard,
  FunnelChartCard,
  RangeBarCard,
  SankeyFlowCard,
} from '@/components/charts';
import { ECONOMY_COLORS, formatPercent, ECONOMIES, getRankBg } from '@/lib/designSystem';
import {
  gdpGrowthData, hdiData,
  gdpGrowthRanks, hdiRanks
} from '@/data/economyProjections';

const ScorecardView = () => {
  // ── Sample Scorecard Data ──────────────────────────────────────────
  const scorecardRows = [
    {
      metric: 'GDP Growth (2075)',
      India: 5.5, USA: 1.8, China: 3.5, Germany: 1.2, Japan: 0.7, UK: 1.5,
      indiaRank: 1
    },
    {
      metric: 'GDP Per Capita (2075)',
      India: 12000, USA: 85000, China: 32000, Germany: 78000, Japan: 72000, UK: 68000,
      indiaRank: 6
    },
    {
      metric: 'HDI Index',
      India: 0.800, USA: 0.926, China: 0.870, Germany: 0.942, Japan: 0.925, UK: 0.928,
      indiaRank: 6
    },
    {
      metric: 'Trade Balance',
      India: 450, USA: -890, China: 720, Germany: 310, Japan: -180, UK: -150,
      indiaRank: 2
    },
    {
      metric: 'FDI Inflow',
      India: 85, USA: 120, China: 95, Germany: 45, Japan: 12, UK: 65,
      indiaRank: 3
    },
    {
      metric: 'Innovation Index',
      India: 42, USA: 78, China: 65, Germany: 82, Japan: 74, UK: 76,
      indiaRank: 6
    }
  ];

  // ── Composite Scores Data (horizontal bar + donut) ─────────────────
  const compositeData = [
    { name: 'Economic', India: 78, USA: 92, China: 85, Germany: 88, Japan: 80, UK: 86 },
    { name: 'Human Dev', India: 72, USA: 95, China: 82, Germany: 94, Japan: 93, UK: 94 },
    { name: 'Innovation', India: 65, USA: 90, China: 78, Germany: 91, Japan: 85, UK: 88 },
    { name: 'Trade', India: 82, USA: 70, China: 88, Germany: 85, Japan: 75, UK: 72 },
    { name: 'Fiscal', India: 75, USA: 80, China: 72, Germany: 86, Japan: 82, UK: 84 }
  ];

  const donutData = [
    { name: 'India', value: 74.2, color: '#00d4ff' },
    { name: 'G6 Average', value: 86.1, color: '#64748b' }
  ];

  // ── Radar Data for 2026 vs 2075 ──────────────────────────────────
  const radarMetrics = ['Growth', 'Income', 'HDI', 'Trade', 'Innovation', 'Fiscal'];
  const radar2026 = [6.5, 30, 65, 50, 40, 55];
  const radar2075 = [5.5, 85, 95, 75, 70, 80];

  const radarData2026 = radarMetrics.map((metric, i) => ({
    metric,
    value: radar2026[i],
    fullMark: 100
  }));
  const radarData2075 = radarMetrics.map((metric, i) => ({
    metric,
    value: radar2075[i],
    fullMark: 100
  }));

  const getRankBgLocal = (rank: number) => {
    if (rank <= 2) return 'linear-gradient(135deg, #10b981, #059669)';
    if (rank === 3) return 'linear-gradient(135deg, #fbbf24, #f59e0b)';
    return 'linear-gradient(135deg, #ef4444, #dc2626)';
  };

  // ── Rank Badge Data ───────────────────────────────────────────────
  const rankBadges = scorecardRows.map(row => ({
    label: row.metric,
    rank: row.indiaRank,
    color: getRankBgLocal(row.indiaRank),
    value: row.India.toString()
  }));

  return (
    <div style={{
      padding: '24px',
      background: '#0a0a0f',
      fontFamily: "'Inter',system-ui,sans-serif",
      minHeight: '100vh',
      color: '#f1f5f9'
    }}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '24px', fontWeight: 800, color: '#f1f5f9',
          margin: 0, letterSpacing: '-0.02em'
        }}>
          India Economic Scorecard
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0' }}>
          2026–2075 Projections · G6 Economic Comparison
        </p>
      </div>

      {/* ── Bento Grid Layout ───────────────────────────────────────── */}
      <div className="bento-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridAutoRows: 'minmax(180px, auto)',
        gap: '16px',
        gridAutoFlow: 'dense'
      }}>

        {/* ── Row 1: Rank Badges (6 items) ───────────────────────────── */}
        {rankBadges.map((badge, idx) => (
          <div key={idx} className="col-3" style={{ gridColumn: 'span 3' }}>
            <RankBadge
              label={badge.label}
              rank={badge.rank}
              color={badge.color}
              value={badge.value}
            />
          </div>
        ))}

        {/* ── Row 2: Horizontal Bar Chart ─────────────────────────────── */}
        <div className="col-8" style={{ gridColumn: 'span 8', gridRow: 'span 1' }}>
          <Card borderTopColor="#00d4ff" title="Composite Scores by Category">
            <div style={{ height: '280px', width: '100%' }}>
              <ResponsiveContainer>
                <BarChart data={compositeData} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" horizontal={true} vertical={false} />
                  <XAxis type="number" domain={[0, 100]} stroke="#64748b" fontSize={11} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={75} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={24} />
                  {ECONOMIES.map(e => (
                    <Bar key={e} dataKey={e} fill={ECONOMY_COLORS[e]} radius={[0, 4, 4, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* ── Row 2: Donut Chart ──────────────────────────────────────── */}
        <div className="col-4" style={{ gridColumn: 'span 4', gridRow: 'span 1' }}>
          <Card borderTopColor="#a78bfa" title="Overall Composite Score">
            <div style={{ height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={donutData}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={30} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* ── Row 3: Radar Chart — 2026 ───────────────────────────────── */}
        <div className="col-6" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <Card borderTopColor="#f87171" title="India Performance — 2026 Baseline">
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer>
                <RadarChart data={radarData2026} outerRadius={90}>
                  <Radar name="India" dataKey="value" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.3} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* ── Row 3: Radar Chart — 2075 ───────────────────────────────── */}
        <div className="col-6" style={{ gridColumn: 'span 6', gridRow: 'span 1' }}>
          <Card borderTopColor="#34d399" title="India Performance — 2075 Projection">
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer>
                <RadarChart data={radarData2075} outerRadius={90}>
                  <Radar name="India" dataKey="value" stroke="#34d399" fill="#34d399" fillOpacity={0.3} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* ── Row 4: Data Table ───────────────────────────────────────── */}
        <div className="col-12" style={{ gridColumn: 'span 12', gridRow: 'span 1' }}>
          <Card borderTopColor="#60a5fa" title="Full Economic Scorecard">
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12px',
                color: '#f1f5f9'
              }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #1e2d4a' }}>
                    <th style={{ color: '#64748b', textAlign: 'left', padding: '10px 8px' }}>Metric</th>
                    {ECONOMIES.map(e => (
                      <th key={e} style={{ color: ECONOMY_COLORS[e], padding: '10px 8px' }}>{e}</th>
                    ))}
                    <th style={{ color: '#64748b', padding: '10px 8px' }}>India Rank</th>
                  </tr>
                </thead>
                <tbody>
                  {scorecardRows.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #0a0e1a' }}>
                      <td style={{ color: '#94a3b8', padding: '10px 8px' }}>{row.metric}</td>
                      {ECONOMIES.map(e => (
                        <td key={e} style={{
                          color: e === 'India' ? '#00d4ff' : '#f1f5f9',
                          fontWeight: e === 'India' ? 700 : 400,
                          padding: '10px 8px',
                          textAlign: 'center'
                        }}>
                          {typeof row[e] === 'number' && row[e] >= 1000
                            ? (row[e] / 1000).toFixed(1) + 'T'
                            : row[e]}
                        </td>
                      ))}
                      <td style={{ textAlign: 'center', padding: '10px 8px' }}>
                        <span style={{
                          background: getRankBgLocal(row.indiaRank),
                          color: '#fff',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          fontSize: '11px',
                          fontWeight: 600
                        }}>
                          #{row.indiaRank}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

      </div>

      {/* ── New visualization components section ─────────────────────── */}
      <div style={{ marginTop: '32px', padding: '0 24px' }}>
        <div style={{ marginBottom: '20px' }}>
          <BumpChartCard
            title="GDP Growth Rank Over Time — All 6 Economies"
            subtitle="Rank 1 = fastest growing. India rising."
            data={gdpGrowthRanks}
            metric="GDP Growth Rate"
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <BumpChartCard
            title="HDI Rank Over Time"
            subtitle="Rank 1 = highest human development"
            data={hdiRanks}
            metric="HDI Score"
          />
          <WaterfallChartCard
            title="India Composite Score Breakdown"
            subtitle="Points contribution to overall economic score"
            unit=" pts"
            data={[
              { name: 'GDP Growth', value: 25, cumulative: 25, type: 'positive' },
              { name: 'Trade', value: 18, cumulative: 43, type: 'positive' },
              { name: 'FDI', value: 15, cumulative: 58, type: 'positive' },
              { name: 'Inflation', value: -12, cumulative: 46, type: 'negative' },
              { name: 'Debt Load', value: -8, cumulative: 38, type: 'negative' },
              { name: 'Net Score', value: 38, cumulative: 38, type: 'total' },
            ]}
          />
        </div>
      </div>

      <style>{`
        .bento-grid > div {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .bento-grid > div:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
        }
        .rank-badge {
          transition: transform 0.2s ease;
        }
        .rank-badge:hover {
          transform: scale(1.03);
        }
      `}</style>
    </div>
  );
};

export default ScorecardView;