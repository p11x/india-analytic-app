import React from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  title: string;
  onHome?: () => void;
}

const PageNavbar: React.FC<Props> = ({ title, onHome }) => {
  const navigate = useNavigate();
  const handleHome = onHome ?? (() => navigate('/'));

  return (
    <nav
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: '#0a0e1a',
        borderBottom: '1px solid #1e2d4a',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 16,
      }}
    >
      {/* Home button */}
      <button
        onClick={handleHome}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(0,212,255,0.08)',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 8,
          padding: '6px 12px',
          color: '#00d4ff',
          fontSize: 13,
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.15s',
          textDecoration: 'none',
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

      {/* Separator */}
      <div style={{ width: 1, height: 20, background: '#1e2d4a' }} />

      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: 'linear-gradient(135deg,#00d4ff,#7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 12,
            fontWeight: 800,
            color: '#fff',
          }}
        >
          IA
        </div>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500 }}>
          India Analytics
        </span>
      </div>

      {/* Separator */}
      <div style={{ width: 1, height: 20, background: '#1e2d4a' }} />

      {/* Page title */}
      <span style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>{title}</span>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Live data badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 20,
          padding: '4px 10px',
        }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)] animate-pulse" />
        <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>
          Live Data
        </span>
      </div>

      {/* Dashboard link */}
      <button
        onClick={() => navigate('/overview')}
        style={{
          background: '#00d4ff',
          color: '#0a0e1a',
          border: 'none',
          borderRadius: 8,
          padding: '6px 14px',
          fontSize: 12,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        Dashboard →
      </button>
    </nav>
  );
};

export default PageNavbar;
