import React from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  LineChart, Line, ComposedChart, Area
} from 'recharts';
import { Card } from '@/components/charts/SharedComponents';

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
            {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ImportAnalysisView = () => {
  // Data structures per spec
  const importComposition = [
    { name: 'Crude Oil', value: 32, color: '#ef4444' },
    { name: 'Gold', value: 8, color: '#fbbf24' },
    { name: 'Electronics', value: 14, color: '#00d4ff' },
    { name: 'Machinery', value: 12, color: '#a78bfa' },
    { name: 'Chemicals', value: 8, color: '#34d399' },
    { name: 'Other', value: 26, color: '#475569' }
  ];

  // Import trends over years (absolute imports $B)
  const importTrendData = Array.from({ length: 26 }, (_, i) => ({
    year: 2025 + i,
    Imports: 25 + i * 0.32 + Math.random() * 0.5
  }));

  // Oil dependency (% of total imports)
  const oilDependencyData = Array.from({ length: 26 }, (_, i) => ({
    year: 2025 + i,
    'Oil %': 32 - i * 0.4 + Math.random() * 0.3
  }));

  // Import substitution progress (0-1 ratio)
  const substitutionIndexData = Array.from({ length: 26 }, (_, i) => ({
    year: 2025 + i,
    Substitution: 0.62 + i * 0.0069 + Math.random() * 0.01
  }));

  // Heatmap data: rows = categories, columns = years with intensity 0-100
  const heatmapData = {
    categories: ['Crude Oil', 'Gold', 'Electronics', 'Machinery', 'Chemicals', 'Other'],
    years: Array.from({ length: 11 }, (_, i) => 2025 + i * 5),
    values: [
      [95, 92, 88, 85, 82, 79, 76, 73, 70, 67, 64], // Crude Oil (high intensity)
      [60, 58, 55, 52, 50, 48, 46, 44, 42, 40, 38], // Gold
      [45, 48, 52, 55, 58, 62, 65, 68, 72, 75, 78], // Electronics (growing)
      [40, 42, 45, 47, 50, 52, 55, 57, 60, 62, 65], // Machinery
      [35, 37, 39, 42, 44, 46, 48, 50, 52, 54, 56], // Chemicals
      [25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 45]  // Other
    ]
  };

  // KPI values
  const totalImports = 25; // % of GDP (current)
  const tradeDeficit = -1.8; // % of GDP (current)
  const oilImportBill = 32; // % of import bill
  const importSubstitution = 0.62; // ratio (2026)

  // Get color intensity for heatmap based on value (0-100 → light to dark)
  const getHeatmapColor = (value: number) => {
    if (value >= 80) return 'rgba(239, 68, 68, 0.7)';     // red-500
    if (value >= 60) return 'rgba(249, 115, 22, 0.7)';   // orange-500
    if (value >= 40) return 'rgba(251, 191, 36, 0.7)';   // amber-500
    if (value >= 20) return 'rgba(234, 179, 8, 0.6)';    // yellow-500
    return 'rgba(148, 163, 184, 0.4)';                   // slate-400
  };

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
            Import Analysis Dashboard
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
          India Economic Intelligence · Import structure and substitution potential
        </div>
      </div>

      {/* Row 1: KPI Grid (4 columns) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '24px',
      }}>
        <Card borderTopColor="#a78bfa">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Total Imports
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {totalImports}% GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#a78bfa', fontSize: '13px', fontWeight: 600 }}>Baseline 2026</span>
          </div>
        </Card>

        <Card borderTopColor="#f87171">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Trade Deficit
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {tradeDeficit.toFixed(1)}% GDP
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#f87171', fontSize: '13px', fontWeight: 600 }}>Current account</span>
          </div>
        </Card>

        <Card borderTopColor="#ef4444">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Oil Import Bill
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {oilImportBill}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#ef4444', fontSize: '13px', fontWeight: 600 }}>of total imports</span>
          </div>
        </Card>

        <Card borderTopColor="#10b981">
          <div style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#475569', marginBottom: '10px' }}>
            Import Substitution
          </div>
          <div style={{ fontSize: '30px', fontWeight: 700, color: '#fff', fontFamily: "'JetBrains Mono',monospace", lineHeight: 1, marginBottom: '10px' }}>
            {(importSubstitution * 100).toFixed(0)}%
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: '#10b981', fontSize: '13px', fontWeight: 600 }}>Domestic share</span>
          </div>
        </Card>
      </div>

      {/* Row 2: ComposedChart (col-8) + PieChart (col-4) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '20px',
        marginBottom: '24px',
      }}>
        {/* Import Trends ComposedChart */}
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Import Volume & Composition</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Total imports timeline with breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={importTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v.toFixed(0)}%`} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Imports" fill="rgba(167, 139, 250, 0.2)" stroke="#a78bfa" strokeWidth={2} fillOpacity={0.3} />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>

        {/* Import Composition Pie */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Import Composition</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>By category {oilImportBill}% oil</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={importComposition} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={1}>
                {importComposition.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
            {importComposition.slice(0, 3).map((item, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: item.color }}>{item.value}%</div>
                <div style={{ fontSize: '9px', color: '#64748b' }}>{item.name.split(' ')[0]}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row 3: Oil Dependency Line (col-6) + Substitution Progress Bar (col-6) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px',
        marginBottom: '24px',
      }}>
        {/* Oil Dependency Line Chart */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Oil Dependency Trend</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Crude oil as % of total imports</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={oilDependencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <YAxis stroke="#64748b" fontSize={11} domain={[20, 40]} tickFormatter={(v) => `${v.toFixed(0)}%`} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} formatter={(v: number) => [`${v.toFixed(1)}%`, 'Oil Imports']} />
              <Line type="monotone" dataKey="Oil %" stroke="#ef4444" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Import Substitution Progress Bar Chart */}
        <Card>
          <div style={{ marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Substitution Progress</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Domestic production replacing imports</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={substitutionIndexData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2d4a" horizontal={false} />
              <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} domain={[0.5, 0.9]} />
              <YAxis dataKey="year" type="category" width={50} stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#1e2d4a' }} />
              <Tooltip content={<CustomTooltip />} formatter={(v: number) => [`${(v * 100).toFixed(1)}%`, 'Substitution']} />
              <Bar dataKey="Substitution" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Row 4: Heatmap Table (col-12) */}
      <div>
        <Card>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#fff', margin: 0 }}>Import Heatmap by Category & Year</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>Color intensity shows import volume (darker = higher)</p>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1e2d4a' }}>
                  <th style={{ color: '#64748b', textAlign: 'left', padding: '10px 12px', fontWeight: 600, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Category
                  </th>
                  {heatmapData.years.map(year => (
                    <th key={year} style={{ color: '#64748b', textAlign: 'center', padding: '10px 8px', fontWeight: 600, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{year}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmapData.categories.map((category, rowIdx) => (
                  <tr key={rowIdx} style={{ borderBottom: '1px solid #0a0e1a' }}>
                    <td style={{ color: '#94a3b8', padding: '12px', fontWeight: 500, fontSize: '12px' }}>
                      {category}
                    </td>
                    {heatmapData.values[rowIdx].map((val, colIdx) => (
                      <td
                        key={colIdx}
                        style={{
                          padding: '8px',
                          textAlign: 'center',
                          background: getHeatmapColor(val),
                          border: '1px solid rgba(15, 22, 41, 0.5)',
                          borderRadius: '2px',
                          color: val > 50 ? '#fff' : '#94a3b8',
                          fontWeight: val > 70 ? 700 : 400,
                        }}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '16px', justifyContent: 'flex-end' }}>
            <div style={{ fontSize: '11px', color: '#64748b' }}>
              <span style={{ fontWeight: 600 }}>Intensity:</span> Higher values = larger import bill
            </div>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span style={{ fontSize: '10px', color: '#64748b' }}>Low</span>
              <div style={{ display: 'flex', gap: 2 }}>
                {[20, 40, 60, 80].map(v => (
                  <div key={v} style={{ width: 16, height: 12, background: getHeatmapColor(v), borderRadius: 2 }} />
                ))}
              </div>
              <span style={{ fontSize: '10px', color: '#64748b' }}>High</span>
            </div>
          </div>
        </Card>
      </div>

      <style>{`
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>
    </div>
  );
};

export default ImportAnalysisView;
