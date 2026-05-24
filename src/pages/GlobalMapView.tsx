import React from 'react';
import { motion } from 'framer-motion';
import V11TradeMapChart from '../components/charts/V11TradeMapChart';
import EconomicDataTable from '../components/table/EconomicDataTable';

export const GlobalMapView: React.FC = () => {
  const [activeView, setActiveView] = React.useState<'chart' | 'table'>('chart');
  const [mapType, setMapType] = React.useState('trade'); // trade, fdi, gdp
  const [year, setYear] = React.useState(2026);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.8 }}
    >
      <div className="space-y-8">
        <h1 className="text-[36px] font-bold text-[var(--text-primary)]">
          Global Map View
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
              Map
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
          
          <div className="bg-[var(--accent-cyan)]/20 text-[var(--accent-cyan)] px-3 py-1 rounded-full text-sm">
            {year}
          </div>
        </div>

        {activeView === 'chart' ? (
          <div className="space-y-6">
            {/* Map Type Selector */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setMapType('trade')}
                className={mapType === 'trade' 
                  ? 'bg-[var(--bg-card-hover)] border border-[var(--border-accent)] text-[var(--text-primary)] px-3 py-1 rounded-full text-sm font-medium'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-3 py-1 rounded-full text-sm font-medium hover:bg-[var(--bg-card-hover)]'
                }
              >
                Trade Volume
              </button>
              <button
                onClick={() => setMapType('fdi')}
                className={mapType === 'fdi' 
                  ? 'bg-[var(--bg-card-hover)] border border-[var(--border-accent)] text-[var(--text-primary)] px-3 py-1 rounded-full text-sm font-medium'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-3 py-1 rounded-full text-sm font-medium hover:bg-[var(--bg-card-hover)]'
                }
              >
                FDI Flow
              </button>
              <button
                onClick={() => setMapType('gdp')}
                className={mapType === 'gdp' 
                  ? 'bg-[var(--bg-card-hover)] border border-[var(--border-accent)] text-[var(--text-primary)] px-3 py-1 rounded-full text-sm font-medium'
                  : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-3 py-1 rounded-full text-sm font-medium hover:bg-[var(--bg-card-hover)]'
                }
              >
                GDP Size
              </button>
            </div>

            {/* Year Slider */}
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[var(--text-secondary)]">
                <span>2026</span>
                <span>2075</span>
              </div>
              <input
                type="range"
                min={2026}
                max={2075}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-center text-[var(--text-secondary)]">
                Selected Year: {year}
              </div>
            </div>

            {/* Map Chart */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
            >
              <div className="bg-[var(--bg-card)] rounded-lg border border-[var(--border-subtle)] backdrop-blur-[12px]">
                <V11TradeMapChart 
                  mapType={mapType} 
                  selectedYear={year} 
                />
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
                Global Map Data
              </h2>
              <EconomicDataTable />
            </div>
          </motion.div>
        )}
      </div>
        </motion.div>
  );
};

export default GlobalMapView;