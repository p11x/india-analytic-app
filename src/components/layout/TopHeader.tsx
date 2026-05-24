import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAPIHealth } from '../../hooks/useAPIHealth';
import { useTimeRange } from '../../context/TimeRangeContext';

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard Summary',
  '/gdp': 'GDP & Growth Rate',
  '/inflation': 'Monetary Policy',
  '/trade/balance': 'Trade Balance',
  '/trade/fdi': 'FDI Inflow',
  '/exports': 'Export Composition',
  '/trade/imports': 'Import Analysis',
  '/demographics/population': 'Population Growth',
  '/demographics/urbanization': 'Urbanization',
  '/social/hdi': 'Human Development Index',
  '/social/employment': 'Employment Rate',
  '/forecast/projections': 'Growth Projections',
  '/forecast/scenario': 'Scenario Builder',
  '/forecast/regression': 'Regression Models',
  '/compare/top5': 'vs Top 5 Economies',
  '/compare/rank': 'Rank Tracker',
  '/finance/fiscal': 'Fiscal Deficit',
  '/finance/current-account': 'Current Account',
};

const TopHeader: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLive } = useAPIHealth();
  const { timeRange, RANGES, setTimeRange } = useTimeRange();

  const getPageTitle = () => {
    const path = location.pathname;
    return routeTitles[path] || 'Dashboard';
  };

  // Get active range key
  const activeRangeKey = Object.entries(RANGES).find(([_, range]) =>
    range[0] === timeRange[0] && range[1] === timeRange[1]
  )?.[0] || '2026-2075';

  return (
    <header className="h-14 bg-[var(--bg-primary)] border-b border-[var(--border)] flex items-center justify-between px-6 sticky top-0 z-50" style={{ minHeight: '56px' }}>
      {/* Left: Home button + Breadcrumb */}
      <div className="flex items-center gap-3">
        {/* Home button */}
        <button
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(0,212,255,0.08)',
            border: '1px solid rgba(0,212,255,0.2)',
            borderRadius: 8,
            padding: '6px 12px',
            color: '#00d4ff',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0,212,255,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(0,212,255,0.08)';
          }}
        >
          ← Home
        </button>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[var(--text-secondary)] font-medium">Overview</span>
          <span className="text-[var(--text-muted)]">/</span>
          <span className="text-[var(--text-primary)] font-semibold">{getPageTitle()}</span>
        </div>
      </div>

      {/* Center: Page title (hidden on small screens) */}
      <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
        <h1 className="text-base font-bold text-[var(--text-primary)]">{getPageTitle()}</h1>
      </div>

      {/* Right: Status + Time Range */}
      <div className="flex items-center gap-4">
        <div className={`status-pill ${isLive ? 'live' : 'cached'}`}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" />
          {isLive ? <span>Live Data</span> : <span>Cached</span>}
        </div>

        <span className="text-[10px] text-[var(--text-muted)] font-mono hidden sm:inline-block">
          Updated just now
        </span>

        <div className="w-px h-4 bg-[var(--border)] hidden sm:block" />

        {/* Time Range Selector */}
        <div className="flex items-center gap-1 bg-[var(--bg-secondary)] rounded-lg p-1 border border-[var(--border)]">
          {Object.entries(RANGES).map(([key]) => (
            <button
              key={key}
              onClick={() => setTimeRange(RANGES[key])}
              className={`px-3 py-1 rounded text-xs font-medium transition-all duration-200 ${
                activeRangeKey === key
                  ? 'bg-[var(--accent-cyan)] text-[var(--bg-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
