import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  TrendingDown,
  LineChart,
  Users,
  Landmark,
  Search,
  BarChart2,
  GitCompare,
  Target,
  Settings,
  Newspaper,
  Moon,
  Sun,
} from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { useTimeRange } from '../../context/TimeRangeContext';

const Sidebar: React.FC = () => {
  const theme = useThemeStore(state => state.theme);
  const toggleTheme = useThemeStore(state => state.toggleTheme);
  const location = useLocation();
  const { setTimeRange } = useTimeRange();
  const [newsOpen, setNewsOpen] = useState(false);

  const navGroups = [
    {
      title: 'OVERVIEW',
      items: [
        { icon: LayoutDashboard, label: 'Dashboard Summary', path: '/dashboard' },
        { icon: Search, label: 'Economic Snapshot', path: '/overview/snapshot' },
        { icon: BarChart2, label: 'Scorecard', path: '/overview/scorecard' },
      ],
    },
    {
      title: 'MACROECONOMIC',
      items: [
        { icon: TrendingUp, label: 'GDP & Growth Rate', path: '/gdp' },
        { icon: TrendingDown, label: 'Fiscal Deficit', path: '/finance/fiscal' },
        { icon: DollarSign, label: 'Current Account', path: '/finance/current-account' },
        { icon: Landmark, label: 'Monetary Policy', path: '/inflation' },
      ],
    },
    {
      title: 'TRADE & INVESTMENT',
      items: [
        { icon: TrendingDown, label: 'Trade Balance', path: '/trade/balance' },
        { icon: DollarSign, label: 'FDI Inflow', path: '/trade/fdi' },
        { icon: BarChart2, label: 'Export Composition', path: '/exports' },
        { icon: Search, label: 'Import Analysis', path: '/trade/imports' },
      ],
    },
    {
      title: 'SOCIAL & DEMOGRAPHICS',
      items: [
        { icon: Users, label: 'Population Growth', path: '/demographics/population' },
        { icon: LineChart, label: 'Urbanization', path: '/demographics/urbanization' },
        { icon: Target, label: 'Human Development Index', path: '/social/hdi' },
        { icon: TrendingUp, label: 'Employment Rate', path: '/social/employment' },
      ],
    },
    {
      title: 'PROJECTIONS & MODELS',
      items: [
        { icon: LineChart, label: 'Growth Projections', path: '/forecast/projections' },
        { icon: Target, label: 'Scenario Builder', path: '/forecast/scenario' },
        { icon: GitCompare, label: 'Regression Models', path: '/forecast/regression' },
      ],
    },
    {
      title: 'COMPARISONS',
      items: [
        { icon: GitCompare, label: 'vs Top 5 Economies', path: '/compare/top5' },
        { icon: BarChart2, label: 'Rank Tracker', path: '/compare/rank' },
      ],
    },
  ];

  return (
    <aside
      className="fixed top-0 left-0 h-screen w-[220px] bg-[var(--bg-primary)] border-r border-[var(--border)] flex flex-col z-50 overflow-y-auto custom-scrollbar"
    >
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-[var(--border)] flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-cyan)] to-[var(--accent-purple)] flex items-center justify-center">
          <span className="text-white font-bold text-xs">IA</span>
        </div>
        <span className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
          India Analytics
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-4">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-muted)] px-3 py-2">
              {group.title}
            </h3>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-[rgba(0,212,255,0.08)] text-[var(--accent-cyan)] border-l-2 border-[var(--accent-cyan)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span className="text-sm truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom: User + Theme Toggle */}
      <div className="p-4 border-t border-[var(--border)] flex-shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent-cyan)] to-[var(--accent-green)] flex items-center justify-center text-white font-semibold text-xs">
            U
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-[var(--text-primary)] font-medium truncate">
              Guest User
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] animate-pulse" />
              <span className="text-[10px] text-[var(--text-muted)] font-mono">Live Data</span>
            </div>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-all duration-200"
        >
          {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  );
};

export default React.memo(Sidebar);
