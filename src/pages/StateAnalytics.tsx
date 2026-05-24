import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import { SEED_DATA } from '../data/seedData';
import { useFilterStore } from '../store/useFilterStore';

// Topology type for TopoJSON data
interface Topology {
  type: string;
  objects: Record<string, any>;
  arcs: any[][];
}

// GeoJSON Feature type (minimal)
interface GeoFeature {
  type: string;
  id?: string | number;
  properties: Record<string, unknown>;
  geometry?: unknown;
}

// State-level economic data for all Indian states and union territories
// In production, this would come from API calls
const STATE_DATA: Record<string, Record<string, number>> = {
  'Maharashtra': { gsdp: 450, perCapita: 220000, unemployment: 4.2, fdi: 12000, literacy: 82, urbanization: 45 },
  'Uttar Pradesh': { gsdp: 320, perCapita: 95000, unemployment: 6.1, fdi: 3500, literacy: 70, urbanization: 22 },
  'Karnataka': { gsdp: 280, perCapita: 180000, unemployment: 3.8, fdi: 8500, literacy: 78, urbanization: 42 },
  'Tamil Nadu': { gsdp: 260, perCapita: 160000, unemployment: 4.5, fdi: 6200, literacy: 80, urbanization: 48 },
  'Gujarat': { gsdp: 240, perCapita: 170000, unemployment: 3.5, fdi: 7800, literacy: 79, urbanization: 44 },
  'West Bengal': { gsdp: 180, perCapita: 120000, unemployment: 5.2, fdi: 2800, literacy: 77, urbanization: 31 },
  'Rajasthan': { gsdp: 140, perCapita: 110000, unemployment: 5.0, fdi: 2100, literacy: 67, urbanization: 24 },
  'Madhya Pradesh': { gsdp: 130, perCapita: 100000, unemployment: 4.8, fdi: 1800, literacy: 71, urbanization: 28 },
  'Telangana': { gsdp: 150, perCapita: 140000, unemployment: 4.0, fdi: 4100, literacy: 72, urbanization: 39 },
  'Andhra Pradesh': { gsdp: 145, perCapita: 125000, unemployment: 4.3, fdi: 3200, literacy: 68, urbanization: 29 },
  'Odisha': { gsdp: 110, perCapita: 105000, unemployment: 4.5, fdi: 1500, literacy: 73, urbanization: 17 },
  'Kerala': { gsdp: 120, perCapita: 190000, unemployment: 3.2, fdi: 2200, literacy: 96, urbanization: 48 },
  'Bihar': { gsdp: 90, perCapita: 55000, unemployment: 6.5, fdi: 800, literacy: 64, urbanization: 12 },
  'Haryana': { gsdp: 100, perCapita: 155000, unemployment: 3.6, fdi: 3100, literacy: 76, urbanization: 35 },
  'Punjab': { gsdp: 95, perCapita: 140000, unemployment: 3.4, fdi: 1800, literacy: 76, urbanization: 38 },
  'Assam': { gsdp: 60, perCapita: 75000, unemployment: 5.8, fdi: 900, literacy: 73, urbanization: 16 },
  'Chhattisgarh': { gsdp: 70, perCapita: 85000, unemployment: 4.6, fdi: 1100, literacy: 71, urbanization: 24 },
  'Jharkhand': { gsdp: 65, perCapita: 80000, unemployment: 5.0, fdi: 1000, literacy: 67, urbanization: 24 },
  'Uttarakhand': { gsdp: 55, perCapita: 115000, unemployment: 3.8, fdi: 1300, literacy: 79, urbanization: 31 },
  'Himachal Pradesh': { gsdp: 40, perCapita: 130000, unemployment: 2.8, fdi: 400, literacy: 84, urbanization: 10 },
  'Goa': { gsdp: 30, perCapita: 210000, unemployment: 2.5, fdi: 800, literacy: 89, urbanization: 75 },
  'Manipur': { gsdp: 15, perCapita: 65000, unemployment: 5.5, fdi: 50, literacy: 80, urbanization: 32 },
  'Meghalaya': { gsdp: 12, perCapita: 75000, unemployment: 5.0, fdi: 30, literacy: 75, urbanization: 20 },
  'Tripura': { gsdp: 10, perCapita: 60000, unemployment: 5.2, fdi: 20, literacy: 88, urbanization: 20 },
  'Mizoram': { gsdp: 8, perCapita: 85000, unemployment: 3.5, fdi: 10, literacy: 91, urbanization: 52 },
  'Nagaland': { gsdp: 9, perCapita: 70000, unemployment: 4.2, fdi: 15, literacy: 80, urbanization: 29 },
  'Sikkim': { gsdp: 6, perCapita: 120000, unemployment: 2.8, fdi: 5, literacy: 82, urbanization: 25 },
  'Arunachal Pradesh': { gsdp: 7, perCapita: 80000, unemployment: 4.0, fdi: 8, literacy: 67, urbanization: 23 },
  'Delhi': { gsdp: 170, perCapita: 380000, unemployment: 3.2, fdi: 5500, literacy: 89, urbanization: 98 },
  'Puducherry': { gsdp: 8, perCapita: 105000, unemployment: 3.8, fdi: 50, literacy: 86, urbanization: 68 },
  'Chandigarh': { gsdp: 10, perCapita: 170000, unemployment: 2.8, fdi: 100, literacy: 86, urbanization: 97 },
  'Ladakh': { gsdp: 2, perCapita: 60000, unemployment: 3.5, fdi: 2, literacy: 72, urbanization: 22 },
  'Jammu & Kashmir': { gsdp: 25, perCapita: 75000, unemployment: 4.2, fdi: 200, literacy: 68, urbanization: 25 },
  'Dadra & Nagar Haveli and Daman & Diu': { gsdp: 5, perCapita: 90000, unemployment: 3.2, fdi: 150, literacy: 78, urbanization: 46 },
  'Lakshadweep': { gsdp: 1, perCapita: 85000, unemployment: 2.5, fdi: 1, literacy: 92, urbanization: 44 },
  'Andaman & Nicobar Islands': { gsdp: 3, perCapita: 95000, unemployment: 3.0, fdi: 5, literacy: 87, urbanization: 46 }
};

// Ordered list of all states/UTs for display
const STATE_LIST = Object.keys(STATE_DATA);

// Type for state indicator keys
type StateIndicator = keyof typeof STATE_DATA['Maharashtra'];

// Color scale for the choropleth map
const STATE_COLORS = [
  '#1e3a8a', '#1d4ed8', '#1e40af', '#2563eb', '#3b82f6',
  '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff'
];

// Light/dark theme adaptations for labels
const TEXT_COLOR_DARK = '#94a3b8';
const TEXT_COLOR_LIGHT = '#1f2937';
const STROKE_DARK = 'rgba(255,255,255,0.2)';
const STROKE_LIGHT = 'rgba(0,0,0,0.2)';

const INDICATOR_LABELS: Record<string, { label: string; unit: string; format: (v: number) => string }> = {
  gsdp: { label: 'GSDP (Nominal)', unit: 'B USD', format: v => `${v.toLocaleString()} B` },
  perCapita: { label: 'Per Capita Income', unit: 'USD', format: v => `$${v.toLocaleString()}` },
  unemployment: { label: 'Unemployment Rate', unit: '%', format: v => `${v.toFixed(1)}%` },
  fdi: { label: 'FDI Inflow', unit: 'M USD', format: v => `${v.toLocaleString()} M` },
  literacy: { label: 'Literacy Rate', unit: '%', format: v => `${v}%` },
  urbanization: { label: 'Urbanization', unit: '%', format: v => `${v}%` }
};

const StateAnalytics: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<[number, number]>([2010, 2026]);
  const [indicator, setIndicator] = useState<keyof typeof STATE_DATA['Maharashtra']>('gsdp');
  const [compareStates, setCompareStates] = useState<string[]>([]);
  const [topoData, setTopoData] = useState<Topology | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(true);
  const { setSelectedCountries } = useFilterStore();

  // Load TopoJSON on mount
  useEffect(() => {
    const loadTopoJSON = async () => {
      try {
        const res = await fetch('/data/india-states.topojson');
        if (!res.ok) throw new Error('TopoJSON not found');
        const data = await res.json();
        setTopoData(data);
      } catch (err) {
        setError('Map data not available. Place a valid TopoJSON at /data/india-states.topojson');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadTopoJSON();

    // Watch for theme changes
    const checkTheme = () => {
      const bgColor = getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-base').trim();
      setIsDark(bgColor === '#0a0a0f' || bgColor === 'rgb(10, 10, 15)');
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  // Update map when data or indicator changes
  const drawMap = useCallback((topology: Topology) => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const container = containerRef.current;
    const width = container?.clientWidth || 1200;
    const height = container?.clientHeight || 600;

    // Create projection centered on India
    const projection = d3.geoMercator()
      .center([80, 22])
      .scale(1000)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // Get color domain based on indicator
    const values = Object.values(STATE_DATA).map(d => d[indicator]);
    const colorDomain = d3.extent(values) as [number, number];
    const colorScale = d3.scaleLinear<string>()
      .domain(colorDomain)
      .range(STATE_COLORS)
      .clamp(true);

    // Draw states
    const statesLayer = svg.append('g').attr('class', 'states');

      const features = topology.objects.states.type === 'GeometryCollection'
        ? (topology.objects.states.geometries as unknown as any[])
        : (feature(topology as any, topology.objects.states as any) as any);

      statesLayer.selectAll('path')
        .data(features)
        .enter()
        .append('path')
        .attr('d', (d: any) => path(d))
       .attr('fill', (d: GeoFeature) => {
         const name = d.properties?.name as string || d.id as string || '';
         const val = STATE_DATA[name]?.[indicator];
         return val !== undefined ? colorScale(val) : '#333';
       })
       .attr('stroke', isDark ? STROKE_DARK : STROKE_LIGHT)
       .attr('stroke-width', 0.5)
       .attr('cursor', 'pointer')
       .on('click', (event: MouseEvent, d: GeoFeature) => {
         event.stopPropagation();
         const name = d.properties?.name as string || d.id as string || '';
        if (event.ctrlKey || event.metaKey) {
          setCompareStates(prev =>
            prev.includes(name)
              ? prev.filter(s => s !== name)
              : prev.length < 5 ? [...prev, name] : prev
          );
        } else {
          setSelectedState(name);
          setCompareStates([]);
        }
      })
      .on('mouseover', (event: MouseEvent) => {
        d3.select(event.currentTarget as any).attr('stroke', isDark ? '#fff' : '#000').attr('stroke-width', 1);
      })
      .on('mouseout', (event: MouseEvent) => {
        d3.select(event.currentTarget as any).attr('stroke', isDark ? STROKE_DARK : STROKE_LIGHT).attr('stroke-width', 0.5);
      });
  }, [indicator, isDark]);

  // Redraw when topology or indicator changes
  useEffect(() => {
    if (topoData) {
      drawMap(topoData);
    }
  }, [topoData, drawMap]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (topoData) drawMap(topoData);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [topoData, drawMap]);

   // Sync filter store when compare selection changes
   useEffect(() => {
     setSelectedCountries(compareStates.length > 0 ? compareStates as any : []);
   }, [compareStates, setSelectedCountries]);

  // Sort states for leaderboard
  const sortedStates = React.useMemo(() => {
    return [...STATE_LIST].sort((a, b) =>
      ((STATE_DATA[a]?.[indicator]) || 0) - ((STATE_DATA[b]?.[indicator]) || 0)
    );
  }, [indicator]);

  const top5 = sortedStates.slice(0, 5);
  const bottom5 = sortedStates.slice(-5).reverse();

  // Compute comparison stats
  const comparisonStats = React.useMemo(() => {
    if (compareStates.length === 0) return null;
    return compareStates.map(name => ({
      name,
      value: STATE_DATA[name]?.[indicator] || 0
    }));
  }, [compareStates, indicator]);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-[rgba(255,255,255,0.06)] flex items-center justify-between bg-[var(--bg-card)]">
        <div className="flex items-center gap-4 flex-wrap">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">State Analytics</h1>

          {/* Indicator selector */}
          <select
            value={indicator}
            onChange={e => setIndicator(e.target.value as StateIndicator)}
            className="bg-[var(--panel-hover)] px-3 py-1.5 rounded text-sm text-[var(--text-primary)] border border-[var(--border-subtle)]"
          >
            <option value="gsdp">GSDP (GDP)</option>
            <option value="perCapita">Per Capita Income</option>
            <option value="unemployment">Unemployment Rate</option>
            <option value="fdi">FDI Inflow</option>
            <option value="literacy">Literacy Rate</option>
            <option value="urbanization">Urbanization</option>
          </select>

          {/* Time range (visual only) */}
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <span>Time Range:</span>
            <input
              type="range"
              min="2010"
              max="2026"
              value={timeRange[1]}
              onChange={e => setTimeRange([2010, parseInt(e.target.value)])}
              className="w-32 accent-[accent-purple]"
            />
            <span className="w-16 text-[var(--text-primary)]">{timeRange[1]}</span>
          </div>
        </div>

        {/* Selected state indicator */}
        {selectedState && (
          <div className="text-sm text-[var(--text-secondary)] flex items-center gap-2">
            <span>Selected:</span>
            <span className="font-semibold text-[accent-purple]">{selectedState}</span>
            <button
              onClick={() => setSelectedState(null)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden relative bg-[var(--bg-base)]">
        {/* Map container */}
        <div ref={containerRef} className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-base)]/80 z-10">
              <div className="text-center">
                <div className="animate-spin w-10 h-10 border-2 border-[accent-purple] border-t-transparent rounded-full mx-auto mb-2" />
                <p className="text-[var(--text-secondary)] text-sm">Loading map data...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-base)] z-10">
              <div className="text-center p-6 bg-[var(--bg-card)] rounded-lg border border-[var(--border-subtle)] max-w-md">
                <div className="text-2xl mb-2">⚠️</div>
                <p className="text-[var(--text-primary)] font-semibold mb-2">Map Data Missing</p>
                <p className="text-[var(--text-secondary)] text-sm mb-4">{error}</p>
                <a
                  href="https://github.com/codeforgermany/click_that_hood"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[accent-cyan] hover:underline"
                >
                  Download India TopoJSON →
                </a>
              </div>
            </div>
          )}

          {/* SVG Map */}
          {!loading && !error && topoData && (
            <svg
              ref={svgRef}
              className="w-full h-full"
              style={{ cursor: 'grab' }}
            />
          )}

          {/* Selected state detail panel */}
          {selectedState && STATE_DATA[selectedState] && (
            <div className="absolute top-4 right-4 w-72 bg-[var(--bg-card)]/95 backdrop-blur rounded-lg shadow-xl border border-[var(--border-subtle)] p-4 z-5">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{selectedState}</h3>
                <button
                  onClick={() => setSelectedState(null)}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  ×
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(STATE_DATA[selectedState])
                  .filter(([key]) => INDICATOR_LABELS[key as keyof typeof INDICATOR_LABELS])
                  .slice(0, 6)
                  .map(([key, value]) => {
                    const meta = INDICATOR_LABELS[key as keyof typeof INDICATOR_LABELS];
                    return (
                      <div
                        key={key}
                        className="p-2 bg-[var(--panel-hover)] rounded text-center"
                      >
                        <div className="text-xs text-[var(--text-muted)] capitalize mb-1">
                          {meta.label}
                        </div>
                        <div className="text-lg font-bold text-[var(--text-primary)]">
                          {meta.format(value)}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="w-80 bg-[var(--nav-panel-bg)] border-l border-[rgba(255,255,255,0.06)] flex flex-col overflow-hidden">
          {/* Leaderboard section */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.06)] overflow-y-auto">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
              Top / Bottom 5 — {INDICATOR_LABELS[indicator]?.label || indicator}
            </h3>

            {/* Top 5 */}
            <div className="mb-4">
              <div className="text-xs text-[var(--accent-green)] mb-2 font-medium">TOP 5</div>
              <table className="w-full text-sm">
                <tbody>
                  {top5.map(state => (
                    <tr
                      key={state}
                      className={`cursor-pointer hover:bg-[var(--panel-hover)] transition-colors ${
                        selectedState === state ? 'bg-[var(--panel-hover)]' : ''
                      }`}
                      onClick={() => setSelectedState(state)}
                    >
                      <td className="py-1 text-[var(--text-secondary)]">{state}</td>
                      <td className="py-1 text-right font-mono text-[var(--text-primary)]">
                        {INDICATOR_LABELS[indicator].format(STATE_DATA[state][indicator])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom 5 */}
            <div>
              <div className="text-xs text-[var(--accent-red)] mb-2 font-medium">BOTTOM 5</div>
              <table className="w-full text-sm">
                <tbody>
                  {bottom5.map(state => (
                    <tr
                      key={state}
                      className={`cursor-pointer hover:bg-[var(--panel-hover)] transition-colors ${
                        selectedState === state ? 'bg-[var(--panel-hover)]' : ''
                      }`}
                      onClick={() => setSelectedState(state)}
                    >
                      <td className="py-1 text-[var(--text-secondary)]">{state}</td>
                      <td className="py-1 text-right font-mono text-[var(--text-primary)]">
                        {INDICATOR_LABELS[indicator].format(STATE_DATA[state][indicator])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Comparison panel */}
          {compareStates.length > 0 && (
            <div className="p-4 border-t border-[rgba(255,255,255,0.06)] flex-1 overflow-y-auto">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Compare ({compareStates.length}/5)
                </h3>
                <button
                  onClick={() => setCompareStates([])}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              </div>

                 {/* Bar chart comparison */}
               <div className="space-y-3">
                 {(comparisonStats || []).map(({ name, value }) => (
                   <div key={name} className="flex items-center gap-2">
                     <div className="w-28 text-xs text-[var(--text-secondary)] truncate" title={name}>
                       {name}
                     </div>
                     <div className="flex-1 h-6 bg-[var(--panel-hover)] rounded-full overflow-hidden relative">
                       <div
                         className="h-full bg-gradient-to-r from-[accent-purple] to-[accent-cyan)] transition-all duration-500"
                         style={{
                           width: `${(value / (Math.max(...(comparisonStats || []).map(s => s.value)) || 1)) * 100}%`
                         }}
                       />
                       <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-mono text-[var(--text-primary)]">
                         {INDICATOR_LABELS[indicator].format(value)}
                       </span>
                     </div>
                   </div>
                 ))}
               </div>

              {/* Instructions */}
              <div className="mt-4 p-3 bg-[var(--panel-hover)] rounded text-xs text-[var(--text-muted)]">
                <p className="mb-1"><strong>Tip:</strong> Ctrl+click states on map to add to compare.</p>
                <p>Max 5 states for comparison.</p>
              </div>
            </div>
          )}

          {/* Empty state for comparison panel */}
          {compareStates.length === 0 && (
            <div className="p-4 border-t border-[rgba(255,255,255,0.06)]">
              <div className="text-xs text-[var(--text-muted)] text-center">
                <p className="mb-2">Hold <kbd className="px-1 bg-[var(--panel-hover)] rounded">Ctrl</kbd> and click states on the map to compare them.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StateAnalytics;
