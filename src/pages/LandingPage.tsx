import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Feature cards configuration (3x2 grid)
const featureCards = [
  {
    icon: '📊',
    title: 'Dashboard Overview',
    description: 'KPI tracking across 20+ economic indicators with real-time updates',
    route: '/dashboard',
    color: '#00d4ff',
  },
  {
    icon: '📈',
    title: 'GDP Analytics',
    description: 'Real GDP growth with multi-decade projections and trend analysis',
    route: '/gdp-analytics',
    color: '#a78bfa',
  },
  {
    icon: '🌐',
    title: 'Trade Flows',
    description: 'Import/export patterns compared against Top 5 economies',
    route: '/trade-flows',
    color: '#34d399',
  },
  {
    icon: '👥',
    title: 'Demographics',
    description: 'Population tracking, urbanization trends, and HDI indicators',
    route: '/demographics',
    color: '#fbbf24',
  },
  {
    icon: '🤖',
    title: 'AI-Powered Queries',
    description: 'Natural language economic insights with instant visualizations',
    route: '/ai-queries',
    color: '#f87171',
  },
  {
    icon: '🎯',
    title: 'Scenario Builder',
    description: 'Create optimistic, base, and pessimistic economic projections',
    route: '/scenario-builder',
    color: '#60a5fa',
  },
];

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update timestamp every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden">
      {/* ── HERO SECTION ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Radial gradient background */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(circle at 50% 50%, rgba(0,212,255,0.06) 0%, transparent 60%)',
          }}
        />

        {/* Subtle grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }}
        />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
          {/* Live data indicator pill */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] bg-[rgba(16,185,129,0.08)] mb-12">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-green)] animate-pulse" />
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              Live Data Connected
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              {formatTime(currentTime)}
            </span>
          </div>

          {/* Label */}
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-cyan)] mb-6">
            India Economic Intelligence Platform
          </div>

          {/* Hero heading */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-tight tracking-tight mb-6">
            <span className="text-[var(--text-primary)]">India</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-purple)]">
              Economic Intelligence
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-[var(--text-secondary)] max-w-2xl mx-auto mb-12 leading-relaxed">
            Comprehensive economic analytics, real-time data, and AI-powered insights for the world's fastest-growing major economy.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 sm:px-12 py-3 rounded-lg bg-[var(--accent-cyan)] text-[var(--bg-primary)] font-semibold shadow-lg hover:shadow-[rgba(0,212,255,0.3)] transition-all duration-300 hover:scale-[1.02]"
            >
              Explore Dashboard →
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 sm:px-12 py-3 rounded-lg border border-[var(--border)] text-[var(--text-primary)] font-medium hover:bg-[var(--bg-secondary)] transition-all duration-300"
            >
              View Data
            </button>
          </div>

          {/* Stats Bar — KPI Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              { value: '$3.7T+', label: 'GDP (Nominal)' },
              { value: '6.5%', label: 'Growth Rate' },
              { value: '1.44B', label: 'Population' },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="bg-[var(--bg-secondary)] border border-[var(--border)] border-t-2 border-t-[var(--accent-cyan)] rounded-lg px-6 py-4"
              >
                <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] kpi-value mb-1">
                  {stat.value}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section id="features" className="py-20 bg-[var(--bg-secondary)]">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Comprehensive Economic Intelligence
            </h2>
            <p className="text-[var(--text-secondary)] max-w-xl mx-auto">
              From macro trends to micro insights, access everything you need to understand India's economy
            </p>
          </div>

          {/* 3x2 Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featureCards.map((card, idx) => (
              <div
                key={idx}
                onClick={() => navigate(card.route)}
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = card.color;
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = `0 12px 32px rgba(0,0,0,0.3)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1e2d4a';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                className="group bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl p-6 hover:border-[var(--accent-cyan)] transition-all duration-300 hover:shadow-lg hover:shadow-[rgba(0,212,255,0.1)]"
              >
                {/* Top accent line */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: `linear-gradient(to right, ${card.color}, transparent)`,
                    borderRadius: '14px 14px 0 0',
                  }}
                />

                {/* Icon */}
                <div
                  style={{
                    fontSize: 32,
                    marginBottom: 16,
                    width: 52,
                    height: 52,
                    borderRadius: 12,
                    background: `rgba(${hexToRgb(card.color)}, 0.1)`,
                    border: `1px solid rgba(${hexToRgb(card.color)}, 0.2)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {card.icon}
                </div>

                {/* Title */}
                <h3
                  className="text-lg font-bold text-[var(--text-primary)] mb-2"
                  style={{ margin: 0, marginBottom: 8 }}
                >
                  {card.title}
                </h3>

                {/* Description */}
                <p
                  className="text-sm text-[var(--text-secondary)] leading-relaxed"
                  style={{ margin: 0, marginBottom: 16, lineHeight: 1.5 }}
                >
                  {card.description}
                </p>

                {/* CTA */}
                <div
                  style={{
                    fontSize: 12,
                    color: card.color,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  Explore →
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ── */}
      <section className="py-20 bg-[var(--bg-primary)]">
        <div className="max-w-4xl mx-auto px-6">
          <div
            className="bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl p-10 text-center"
            style={{
              borderTop: '3px solid transparent',
              backgroundImage: 'linear-gradient(var(--bg-secondary), var(--bg-secondary)), linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
              backgroundOrigin: 'border-box',
              backgroundClip: 'padding-box, border-box',
            }}
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Ready to Explore India's Economy?
            </h2>
            <p className="text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto">
              Dive into comprehensive analytics, interactive visualizations, and AI-powered insights. Start your journey now.
            </p>
            <button
              onClick={() => navigate('/overview')}
              className="px-10 py-3 rounded-lg bg-[var(--accent-cyan)] text-[var(--bg-primary)] font-bold shadow-lg hover:shadow-[rgba(0,212,255,0.3)] transition-all duration-300 hover:scale-[1.02]"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[var(--border)] py-6 bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-cyan)] to-[var(--accent-purple)] flex items-center justify-center">
              <span className="text-white font-bold text-sm">IA</span>
            </div>
            <span className="text-sm font-medium text-[var(--text-primary)]">
              India Analytics
            </span>
          </div>

          {/* Copyright */}
          <p className="text-xs text-[var(--text-muted)] font-mono">
            © 2026 India Economic Analytics Platform. All rights reserved.
          </p>

          {/* Data source */}
          <p className="text-xs text-[var(--text-muted)]">
            Built with IMF & World Bank data
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
