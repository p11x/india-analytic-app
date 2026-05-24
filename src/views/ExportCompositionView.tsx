import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line, ReferenceLine
} from 'recharts';
import { Card } from '@/components/charts/SharedComponents';
import { ECONOMY_COLORS } from '@/lib/designSystem';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15, 22, 41, 0.95)',
        border: '1px solid #1e2d4a',
        borderRadius: '8px',
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}>
        <p style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>{label}</p>
        {payload.map((entry: any, idx: number) => (
          <p key={idx} style={{ color: entry.color, fontSize: '12px', fontWeight: 600 }}>
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}{entry.name.includes('%') ? '%' : ''}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ExportCompositionView = () => {
  // Data structures per spec
  const exportMixData = [
    { name: 'Petroleum Products', value: 15, color: '#f87171' },
    { name: 'Gems & Jewelry', value: 12, color: '#fbbf24' },
    { name: 'IT Services', value: 18, color: '#00d4ff' },
    { name: 'Machinery', value: 10, color: '#a78bfa' },
    { name: 'Chemicals', value: 9, color: '#34d399' },
    { name: 'Other', value: 36, color: '#475569' }
  ];

  const indiaVsWorldData = [
    { name: 'India', value: 22, color: '#00d4ff' },
    { name: 'Rest of World', value: 78, color: '#1e2d4a' }
  ];

  const servicesExportSplit = [
    { name: 'IT & BPO', value: 55, color: '#00d4ff' },
    { name: 'Travel', value: 22, color: '#a78bfa' },
    { name: 'Transport', value: 12, color: '#34d399' },
    { name: 'Other', value: 11, color: '#fbbf24' }
  ];

  // Grouped sector bars (by sector across years)
  const sectorExportBars = [
    { year: '2025', Petroleum: 15, Gems: 12, IT: 18, Machinery: 10, Chemicals: 9 },
    { year: '2030', Petroleum: 14, Gems: 13, IT: 20, Machinery: 11, Chemicals: 10 },
    { year: '2035', Petroleum: 13, Gems: 14, IT: 22, Machinery: 12, Chemicals: 11 },
    { year: '2040', Petroleum: 12, Gems: 15, IT: 24, Machinery: 13, Chemicals: 12 },
    { year: '2045', Petroleum: 11, Gems: 16, IT: 26, Machinery: 14, Chemicals: 13 },
    { year: '2050', Petroleum: 10, Gems: 17, IT: 28, Machinery: 15, Chemicals: 14 }
  ];

  // Digital exports growth (line)
  const digitalExportsGrowth = Array.from({ length: 26 }, (_, i) => ({
    year: 2025 + i,
    Digital_Exports: 2.5 + i * 0.4 + Math.random() * 0.3
  }));

  // Export diversification index trends
  const exportDiversificationIndex = Array.from({ length: 51 }, (_, i) => ({
    year: 2025 + i,
    India: 0.45 + i * 0.0059 + Math.random() * 0.01
  }));

  // KPI values
  const totalExports = 21; // % of GDP (current)
  const growthPercent = 52; // % projected growth
  const servicesPercent = 54; // % services in exports
  const diversificationIndex = 0.45;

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
            Export Composition Dashboard
          </h1>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
            borderRadius: '999px', padding: '4px 12px',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981',
              boxShadow: '0 0 8px #10b981', animation: 'pulse 2s infinite'
            }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981' }}>Live</span>
          </div>
        </div>
        <div style={{ color: '#64748b', fontSize: '14px' }}>
          India Economic Intelligence · Export basket evolution and structure
        </div>
      </div>

      {/* Row 1: KPI Grid (4 columns) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '24px',
      }}>
        <Card borderTopColor="#06b6d4">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Total Exports
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {totalExports}% GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#06b6d4', fontSize: '13px', fontWeight: 600 }}>▲ Baseline</span>
          </div>
        </Card>

        <Card borderTopColor="#10b981">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Export Growth
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            +{growthPercent}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>By 2075</span>
          </div>
        </Card>

        <Card borderTopColor="#a78bfa">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Services Share
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {servicesPercent}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#a78bfa', fontSize: '13px', fontWeight: 600 }}>IT & BPO lead</span>
          </div>
        </Card>

        <Card borderTopColor="#f59e0b">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Diversification Index
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {diversificationIndex.toFixed(2)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: 600 }}>Concentrated → diverse</span>
          </div>
        </Card>
      </div>

      {/* Row 2: PieCharts (3 cols) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px',
        marginBottom: '24px',
      }}>
        {/* India Export Mix */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>India Export Mix</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Product composition {totalExports}% of GDP</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={exportMixData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {exportMixData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '8px' }}>
            {exportMixData.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: '#94a3b8' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                {item.name.split(' ')[0]}
              </div>
            ))}
          </div>
        </Card>

        {/* India vs World */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>India vs World</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Share of global exports projected</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={indiaVsWorldData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} startAngle={90} endAngle={-270}>
                {indiaVsWorldData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#00d4ff' }}>22%</div>
            <div style={{ fontSize: '10px', color: '#64748b' }}>India's global share</div>
          </div>
        </Card>

        {/* Services Export Split */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Services Export Split</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Modern services breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={servicesExportSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80}>
                {servicesExportSplit.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '8px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#00d4ff' }}>55%</div>
              <div style={{ fontSize: '9px', color: '#64748b' }}>IT & BPO</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#a78bfa' }}>22%</div>
              <div style={{ fontSize: '9px', color: '#64748b' }}>Travel</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Row 3: BarChart (col-8) + LineChart (col-4) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px',
        marginBottom: '24px',
      }}>
        {/* Sector Export Bars */}
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Export Mix by Sector</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Grouped bar: sector share across time periods</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={sectorExportBars} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="Petroleum" fill="#f87171" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Gems" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              <Bar dataKey="IT" fill="#00d4ff" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Machinery" fill="#a78bfa" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Chemicals" fill="#34d399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Digital Exports Growth */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Digital Exports Growth</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>IT & digital services CAGR</p>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={digitalExportsGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v.toFixed(1)}%`} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} formatter={(v: number) => [`${v.toFixed(1)}%`, 'Digital Exports']} />
              <Line type="monotone" dataKey="Digital_Exports" stroke="#00d4ff" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 4: Diversification Index LineChart (full-width) */}
      <div style={{ marginBottom: '24px' }}>
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Export Diversification Index Trends</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Herfindahl index (1 = concentrated, 0 = diverse) — improving over time</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={exportDiversificationIndex}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0.4, 0.8]} tickFormatter={(v) => v.toFixed(2)} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} formatter={(v: number) => [v.toFixed(3), 'Diversification']} />
              <ReferenceLine y={0.45} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Current', fill: '#f59e0b', fontSize: 10 }} />
              <ReferenceLine y={0.75} stroke="#10b981" strokeDasharray="4 4" label={{ value: 'Projected', fill: '#10b981', fontSize: 10 }} />
              <Line type="monotone" dataKey="India" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default ExportCompositionView;
