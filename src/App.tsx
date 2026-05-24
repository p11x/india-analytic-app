import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Sidebar from './components/layout/Sidebar';
import TopHeader from './components/layout/TopHeader';
import PageSkeleton from './components/ui/PageSkeleton';
import { OfflineBanner } from './components/ui/OfflineBanner';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import React, { Suspense, useState, useEffect } from 'react';
import { lazyWithRetry } from './utils/lazyWithRetry';
import { SEED_DATA } from './data/seedData';
import { runValidationAndLog } from './utils/dataValidator';
import { useUIStore } from './store/useUIStore';
import { TimeRangeProvider } from './context/TimeRangeContext';

// ── ACTIVE VIEW COMPONENTS (10 sidebar items) ───────────────────────────
const DashboardOverview = lazyWithRetry(() => import('./pages/DashboardOverview'));
const EconomicSnapshot   = lazyWithRetry(() => import('./views/EconomicSnapshotView'));
const Scorecard          = lazyWithRetry(() => import('./views/ScorecardView'));
const GDPGrowthView      = lazyWithRetry(() => import('./views/GDPGrowthView'));
const FiscalDeficitView  = lazyWithRetry(() => import('./views/FiscalDeficitView'));
const CurrentAccountView = lazyWithRetry(() => import('./views/CurrentAccountView'));
const MonetaryPolicyView = lazyWithRetry(() => import('./views/MonetaryPolicyView'));
const TradeBalanceView   = lazyWithRetry(() => import('./views/TradeBalanceView'));
const FDIInflowView      = lazyWithRetry(() => import('./views/FDIInflowView'));
const ExportCompositionView = lazyWithRetry(() => import('./views/ExportCompositionView'));
const ImportAnalysisView = lazyWithRetry(() => import('./views/ImportAnalysisView'));
const RankTrackerView    = lazyWithRetry(() => import('./views/RankTrackerView'));

// Additional utility pages
const ReportBuilder = lazyWithRetry(() => import('./pages/ReportBuilder'));
const GlobalMapView = lazyWithRetry(() => import('./pages/GlobalMapView'));
const LandingPage  = lazyWithRetry(() => import('./pages/LandingPage'));

// ── SAFE PAGE WRAPPER ─────────────────────────────────────────────────
function SafePage({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary fallback={
      <div style={{
        padding:'60px 40px', background:'#0a0a0f', minHeight:'100vh',
        fontFamily:"'Inter',sans-serif",
      }}>
        <div style={{
          maxWidth:'480px', margin:'0 auto',
          background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.3)',
          borderRadius:'16px', padding:'32px', textAlign:'center',
        }}>
          <div style={{fontSize:'40px',marginBottom:'16px'}}>⚠️</div>
          <div style={{fontSize:'18px',fontWeight:700,color:'#fff',marginBottom:'8px'}}>
            Page Error
          </div>
          <div style={{fontSize:'14px',color:'#64748b',marginBottom:'24px'}}>
            This page failed to load. Other pages are unaffected.
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{background:'linear-gradient(135deg,#a855f7,#7c3aed)',
              border:'none',borderRadius:'999px',padding:'10px 24px',
              color:'#fff',fontWeight:600,cursor:'pointer',fontSize:'14px'}}>
            Reload Page
          </button>
        </div>
      </div>
    }>
      {children}
    </ErrorBoundary>
  )
}

const App: React.FC = () => {
  const { theme } = useUIStore()
  const [showShortcuts, setShowShortcuts] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
      }
      if (e.key === 'Escape' && showShortcuts) {
        setShowShortcuts(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showShortcuts]);

  useEffect(() => {
    const handler = () => setShowShortcuts(true);
    window.addEventListener('open-keyboard-shortcuts', handler);
    return () => window.removeEventListener('open-keyboard-shortcuts', handler);
  }, []);

  useEffect(() => {
    runValidationAndLog(SEED_DATA);
  }, []);

  const isLandingPage = location.pathname === '/';

  return (
    <TimeRangeProvider>
      <div className="dark min-h-screen bg-[var(--bg-primary)]" data-theme={theme}>
        <div id="tsparticles" className="fixed inset-0 z-[-1]" aria-hidden="true" />
        <OfflineBanner />
        {isLandingPage ? (
          <main className="min-h-screen">
            <Suspense fallback={<PageSkeleton />}>
              <LandingPage />
            </Suspense>
          </main>
        ) : (
          <div className="flex min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            <Sidebar />
            <div className="flex-1 ml-[220px]">
              <TopHeader />
              <main
                className="flex-1 overflow-hidden"
                style={{ minHeight: 'calc(100vh - 56px)', background: 'var(--bg-primary)', overflowY: 'auto', overflowX: 'hidden' }}
              >
                <ErrorBoundary>
                <AnimatePresence mode="wait">
                  <Routes>
                    {/* Dashboard Summary (landing after login) */}
                    <Route path="/dashboard" element={<Suspense fallback={<PageSkeleton />}><SafePage><DashboardOverview /></SafePage></Suspense>} />

                    {/* Overview group */}
                    <Route path="/overview/snapshot" element={<Suspense fallback={<PageSkeleton />}><SafePage><EconomicSnapshot /></SafePage></Suspense>} />
                    <Route path="/overview/scorecard" element={<Suspense fallback={<PageSkeleton />}><SafePage><Scorecard /></SafePage></Suspense>} />

                    {/* Macroeconomic */}
                    <Route path="/gdp" element={<Suspense fallback={<PageSkeleton />}><SafePage><GDPGrowthView /></SafePage></Suspense>} />
                    <Route path="/finance/fiscal" element={<Suspense fallback={<PageSkeleton />}><SafePage><FiscalDeficitView /></SafePage></Suspense>} />
                    <Route path="/finance/current-account" element={<Suspense fallback={<PageSkeleton />}><SafePage><CurrentAccountView /></SafePage></Suspense>} />
                    <Route path="/inflation" element={<Suspense fallback={<PageSkeleton />}><SafePage><MonetaryPolicyView /></SafePage></Suspense>} />

                    {/* Trade & Investment */}
                    <Route path="/trade/balance" element={<Suspense fallback={<PageSkeleton />}><SafePage><TradeBalanceView /></SafePage></Suspense>} />
                    <Route path="/trade/fdi" element={<Suspense fallback={<PageSkeleton />}><SafePage><FDIInflowView /></SafePage></Suspense>} />
                    <Route path="/exports" element={<Suspense fallback={<PageSkeleton />}><SafePage><ExportCompositionView /></SafePage></Suspense>} />
                    <Route path="/trade/imports" element={<Suspense fallback={<PageSkeleton />}><SafePage><ImportAnalysisView /></SafePage></Suspense>} />

                    {/* Summaries */}
                    <Route path="/compare/rank" element={<Suspense fallback={<PageSkeleton />}><SafePage><RankTrackerView /></SafePage></Suspense>} />

                    {/* Additional pages */}
                    <Route path="/global" element={<Suspense fallback={<PageSkeleton />}><SafePage><GlobalMapView /></SafePage></Suspense>} />
                    <Route path="/report-builder" element={<Suspense fallback={<PageSkeleton />}><SafePage><ReportBuilder /></SafePage></Suspense>} />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate replace to="/dashboard" />} />
                  </Routes>
                </AnimatePresence>
                </ErrorBoundary>
              </main>
            </div>
          </div>
        )}
      </div>
    </TimeRangeProvider>
  );
};

export default App;