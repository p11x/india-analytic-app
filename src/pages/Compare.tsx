import React from 'react';
import { motion } from 'framer-motion';
import V7RadarChart from '../components/charts/V7RadarChart';
import V5GDPHeatmapChart from '../components/charts/V5GDPHeatmapChart';
import V14BulletChart from '../components/charts/V14BulletChart';
import EconomicDataTable from '../components/table/EconomicDataTable';

export const Compare: React.FC = () => {
  const [activeView, setActiveView] = React.useState<'chart' | 'table'>('chart');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8 }}
    >
      <div className="space-y-8">
        <h1 className="text-[36px] font-bold text-[var(--text-primary)]">
          Compare (Top 5 Economies)
        </h1>
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveView('chart')}
              className={activeView === 'chart' 
                ? 'bg-[var(--bg-card-hover)] border border-[var(--border-accent)] text-[var(--text-primary)] px-4 py-2 rounded-full text-sm font-medium'
                : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-4 py-2 rounded-full text-sm font-medium hover:bg-[var(--bg-card-hover)]'
              }
            >
              Charts
            </button>
            <button
              onClick={() => setActiveView('table')}
              className={activeView === 'table' 
                ? 'bg-[var(--bg-card-hover)] border border-[var(--border-accent)] text-[var(--text-primary)] px-4 py-2 rounded-full text-sm font-medium'
                : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-4 py-2 rounded-full text-sm font-medium hover:bg-[var(--bg-card-hover)]'
              }
            >
              Data Table
            </button>
          </div>
          
          <div className="bg-[var(--accent-purple)]/20 text-[var(--accent-purple)] px-3 py-1 rounded-full text-sm">
            Rank Tracker
          </div>
        </div>

        {activeView === 'chart' ? (
          <div className="grid gap-6 md:grid-cols-2">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
            >
              <div className="bg-[var(--bg-card)] rounded-lg border border-[var(--border-subtle)] backdrop-blur-[12px]">
              {/* @ts-expect-error component props mismatch */}
               <V7RadarChart />
              {/* @ts-expect-error component props mismatch */}
               <V5GDPHeatmapChart />
              {/* @ts-expect-error component props mismatch */}
               <V14BulletChart />
              </div>
            </motion.div>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.5 }}
          >
            <div className="bg-[var(--bg-card)] rounded-lg border border-[var(--border-subtle)] backdrop-blur-[12px] p-6">
              <h2 className="text-[20px] font-semibold text-[var(--text-primary)] mb-4">
                Comparative Indicators
              </h2>
              <EconomicDataTable />
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
    );
};

export default Compare;