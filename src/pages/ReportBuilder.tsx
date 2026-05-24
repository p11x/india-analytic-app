import React, { useState, useCallback, useEffect } from 'react';
import ResponsiveGridLayout from 'react-grid-layout';
import type { Layout, Breakpoint } from 'react-grid-layout';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Save, Download, Share2 } from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { Widget } from '../data/types';
import KPIStatBlock from '../components/kpi/KPIStatBlock';
import { Charts } from '../components/charts';
import { useThemeStore } from '../store/themeStore';


type TemplateKey = 'executive' | 'policy' | 'research';

const TEMPLATES = {
  executive: {
    name: 'Executive Summary',
    widgets: [
      { id: 'chart-gdp', type: 'chart' as const, chartType: 'V1GrowthLineChart', x: 0, y: 0, w: 6, h: 5 },
      { id: 'chart-fdi', type: 'chart' as const, chartType: 'V3FDIBarChart', x: 6, y: 0, w: 6, h: 5 },
      { id: 'chart-trade', type: 'chart' as const, chartType: 'V9TradeSankeyChart', x: 0, y: 5, w: 8, h: 6 },
      { id: 'chart-forecast', type: 'chart' as const, chartType: 'V15MonteCarloFanChart', x: 8, y: 5, w: 4, h: 6 },
    ] as Widget[]
  },
  policy: {
    name: 'Policy Dashboard',
    widgets: [
      { id: 'chart-fiscal', type: 'chart' as const, chartType: 'V4TradeWaterfallChart', x: 0, y: 0, w: 6, h: 5 },
      { id: 'chart-inflation', type: 'chart' as const, chartType: 'V16FDIVsGrowthChart', x: 6, y: 0, w: 6, h: 5 },
      { id: 'chart-unemp', type: 'chart' as const, chartType: 'V2GDPCompositionChart', x: 0, y: 5, w: 6, h: 6 },
      { id: 'chart-monetary', type: 'chart' as const, chartType: 'V10ExchangeRateChart', x: 6, y: 5, w: 6, h: 6 },
    ] as Widget[]
  },
  research: {
    name: 'Research Deck',
    widgets: [
      { id: 'chart-all', type: 'chart' as const, chartType: 'V11TradeMapChart', x: 0, y: 0, w: 12, h: 8 },
      { id: 'table-all', type: 'table' as const, x: 0, y: 8, w: 12, h: 4 },
    ] as Widget[]
  }
} as const;

const ReportBuilder: React.FC = () => {
  const [widgets, setWidgets] = useState<Widget[]>(TEMPLATES.executive.widgets);
  const [layout, setLayout] = useState<Layout>([] as unknown as Layout);
  const [reportTitle, setReportTitle] = useState('');
  const [reportSubtitle, setReportSubtitle] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);

  const { saveLayout } = useWorkspaceStore();
  const navigate = useNavigate();
  const { theme: globalTheme } = useThemeStore();

  const handleLayoutChange = useCallback((newLayout: Layout) => {
    setLayout(newLayout);
  }, []);

  const addWidget = useCallback((type: Widget['type']) => {
    const newWidget: Widget = {
      id: `w-${Date.now()}`,
      type,
      x: 0,
      y: Infinity,
      w: type === 'kpi' ? 3 : 6,
      h: type === 'kpi' ? 2 : 5,
    };
    setWidgets(prev => [...prev, newWidget]);
  }, []);
  
  const removeWidget = useCallback((id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
    if (selectedWidget?.id === id) {
      setSelectedWidget(null);
    }
  }, [selectedWidget]);
  
  const updateWidget = useCallback((id: string, updates: Partial<Widget>) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
    if (selectedWidget?.id === id) {
      setSelectedWidget(prev => prev ? { ...prev, ...updates } : null);
    }
  }, [selectedWidget]);
  
  const exportToPDF = async () => {
    const input = document.getElementById('report-canvas');
    if (!input) return;
    
    try {
      const canvas = await html2canvas(input, { 
        backgroundColor: theme === 'dark' ? '#0a0a0f' : '#ffffff',
        scale: 2,
        useCORS: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const x = 0;
      const y = (pdfHeight - imgHeight * ratio) / 2;
      
      pdf.addImage(imgData, 'PNG', x, y, imgWidth * ratio, imgHeight * ratio);
      pdf.save(`${reportTitle || 'report'}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
    }
  };
  
  const shareReport = () => {
    const config = encodeURIComponent(JSON.stringify({ 
      widgets: layout.map((l: any) => {
        const widget = widgets.find(w => w.id === l.i);
        return widget ? { ...widget, x: l.x, y: l.y, w: l.w, h: l.h } : null;
      }).filter(Boolean), 
      title: reportTitle 
    }));
    const url = `${window.location.origin}/report-builder?config=${config}`;
    navigator.clipboard.writeText(url).then(() => {
      alert('Shareable URL copied to clipboard!');
    });
  };
  
  const loadTemplate = (templateKey: TemplateKey) => {
    setWidgets([...TEMPLATES[templateKey].widgets]);
    setSelectedWidget(null);
  };
  
  const getMockKPIData = (indicator?: string) => {
    const mockData: Record<string, { value: number | string; delta: number; sparklineData: number[] }> = {
      'GDP Growth Rate': { value: 6.8, delta: 0.5, sparklineData: [6.2, 6.4, 6.1, 6.3, 6.6, 6.8] },
      'Inflation Rate': { value: 5.1, delta: -0.8, sparklineData: [5.8, 5.6, 5.4, 5.2, 5.1, 5.1] },
      'FDI Inflow': { value: '$85.6B', delta: 12.3, sparklineData: [65, 68, 72, 78, 82, 85.6] },
      'Fiscal Deficit': { value: 4.8, delta: -1.2, sparklineData: [6.2, 5.8, 5.4, 5.1, 4.9, 4.8] },
    };
    return mockData[indicator || 'GDP Growth Rate'] || { value: 'N/A', delta: 0, sparklineData: [50, 50, 50, 50, 50] };
  };
  
  const renderWidgetContent = (widget: Widget) => {
    if (widget.type === 'kpi') {
      const data = getMockKPIData(widget.indicator);
      return (
        <KPIStatBlock
          label={widget.indicator || 'KPI'}
          value={data.value}
          delta={data.delta}
          sparklineData={data.sparklineData}
          lastUpdated="Updated live"
        />
      );
    }
    if (widget.type === 'chart' && widget.chartType) {
      const ChartComponent = (Charts as any)[widget.chartType];
      if (ChartComponent) {
        return (
          <div className="h-full flex items-center justify-center p-4">
            <div className="w-full h-full">
              <ChartComponent />
            </div>
          </div>
        );
      }
    }
    if (widget.type === 'table') {
      return (
        <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
          Data Table Widget
        </div>
      );
    }
    return null;
  };
  
  return (
    <div className="h-screen flex flex-col bg-[var(--bg-base)]" data-theme={theme}>
      {/* Header Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-[rgba(255,255,255,0.06)] flex-shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Report Builder</h1>
          <input
            type="text"
            value={reportTitle}
            onChange={e => setReportTitle(e.target.value)}
            placeholder="Report title..."
            className="bg-transparent border-b border-[rgba(255,255,255,0.2)] px-2 py-1 text-sm focus:border-[#a855f7] outline-none transition-colors"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex gap-1 mr-4">
            {(Object.keys(TEMPLATES) as TemplateKey[]).map(key => (
              <button
                key={key}
                onClick={() => loadTemplate(key)}
                className="px-3 py-1 text-xs bg-[var(--panel-hover)] rounded hover:bg-[#a855f7] hover:text-white transition-colors"
              >
                {TEMPLATES[key].name}
              </button>
            ))}
          </div>
          
          <button onClick={() => saveLayout && saveLayout({ widgets, layout: layout as any })} className="px-3 py-2 flex items-center gap-2 bg-[var(--panel-hover)] rounded hover:bg-[#a855f7] transition-colors">
            <Save className="w-4 h-4" /> Save
          </button>
          <button onClick={exportToPDF} className="px-3 py-2 flex items-center gap-2 bg-[var(--panel-hover)] rounded hover:bg-[#a855f7] transition-colors">
            <Download className="w-4 h-4" /> PDF
          </button>
          <button onClick={shareReport} className="px-3 py-2 flex items-center gap-2 bg-[var(--panel-hover)] rounded hover:bg-[#a855f7] transition-colors">
            <Share2 className="w-4 h-4" /> Share
          </button>
        </div>
      </div>
      
      {/* Main Canvas */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Palette */}
        <div className="w-64 bg-[var(--nav-panel-bg)] border-r border-[rgba(255,255,255,0.06)] p-4 overflow-y-auto flex-shrink-0">
          <h3 className="text-sm font-semibold mb-3">Components</h3>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => addWidget('kpi')} className="p-3 bg-[var(--card-bg)] rounded hover:border-2 hover:border-[#a855f7] transition-colors">
              KPI Card
            </button>
            <button onClick={() => addWidget('chart')} className="p-3 bg-[var(--card-bg)] rounded hover:border-2 hover:border-[#a855f7] transition-colors">
              Chart
            </button>
            <button onClick={() => addWidget('table')} className="p-3 bg-[var(--card-bg)] rounded hover:border-2 hover:border-[#a855f7] transition-colors">
              Table
            </button>
          </div>
          
          {/* Widget config panel */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-3">Selected Widget</h3>
            {selectedWidget && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Type</label>
                  <div className="text-sm">{selectedWidget.type}</div>
                </div>
                {selectedWidget.type === 'kpi' && (
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1">Indicator</label>
                    <select
                      value={selectedWidget.indicator || ''}
                      onChange={e => updateWidget(selectedWidget.id, { indicator: e.target.value })}
                      className="w-full p-1 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded text-sm"
                    >
                      <option value="GDP Growth Rate">GDP Growth Rate</option>
                      <option value="Inflation Rate">Inflation Rate</option>
                      <option value="FDI Inflow">FDI Inflow</option>
                      <option value="Fiscal Deficit">Fiscal Deficit</option>
                    </select>
                  </div>
                )}
                   {selectedWidget.type === 'chart' && (
                     <div>
                       <label className="block text-xs text-[var(--text-secondary)] mb-1">Chart Type</label>
                       <select
                         value={selectedWidget.chartType || ''}
                         onChange={e => updateWidget(selectedWidget.id, { chartType: e.target.value })}
                         className="w-full p-1 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded text-sm"
                       >
                         {Object.keys(Charts).map(key => (
                           <option key={key} value={key}>{key}</option>
                         ))}
                       </select>
                     </div>
                   )}
              </div>
            )}
          </div>
        </div>
        
        {/* Canvas Area */}
        <div className="flex-1 p-6 overflow-auto">
          <div id="report-canvas" className="bg-[var(--card-bg)] rounded-lg shadow-xl min-h-full p-6">
          <ResponsiveGridLayout
            // @ts-expect-error RGL v2 has `layouts` prop; `@types/react-grid-layout@1.3.6` types only expose `layout`
            layout={{ lg: layout }}
              breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
              cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
              rowHeight={30}
              onLayoutChange={handleLayoutChange}
              isDraggable={true}
              isResizable={true}
              useCSSTransforms={true}
              compactType="vertical"
              preventCollision={false}
              measureBeforeMount={false}
              cancel=".no-drag"
            >
              {widgets.map(widget => (
                <div 
                  key={widget.id}
                  onClick={() => setSelectedWidget(widget)}
                  className={`bg-[var(--panel-hover)] rounded-lg p-2 relative group cursor-pointer transition-colors ${selectedWidget?.id === widget.id ? 'ring-2 ring-[#a855f7]' : ''}`}
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); removeWidget(widget.id); }} className="p-1 bg-red-500/80 hover:bg-red-500 rounded text-white text-xs">×</button>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mb-2 no-drag">
                    {widget.type.toUpperCase()}
                  </div>
                  <div className="h-[calc(100%-24px)]">
                    {/* Widget content would render here */}
                  </div>
                </div>
              ))}
            </ResponsiveGridLayout>
          </div>
        </div>
        
        {/* Right Settings Panel */}
        <div className="w-80 bg-[var(--nav-panel-bg)] border-l border-[rgba(255,255,255,0.06)] p-4 flex-shrink-0">
          <h3 className="text-sm font-semibold mb-3">Page Settings</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Title</label>
              <input
                type="text"
                value={reportTitle}
                onChange={e => setReportTitle(e.target.value)}
                className="w-full p-2 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded text-sm"
                placeholder="Report title..."
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Subtitle</label>
              <input
                type="text"
                value={reportSubtitle}
                onChange={e => setReportSubtitle(e.target.value)}
                className="w-full p-2 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded text-sm"
                placeholder="Optional subtitle"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Theme</label>
              <select
                value={theme}
                onChange={e => setTheme(e.target.value as 'dark' | 'light')}
                className="w-full p-2 bg-[var(--bg-base)] border border-[rgba(255,255,255,0.1)] rounded text-sm"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-[rgba(255,255,255,0.06)]">
            <div className="text-xs text-[var(--text-secondary)] mb-2">Report Info</div>
            <div className="text-xs text-[var(--text-secondary)]">{widgets.length} widgets</div>
            <div className="text-xs text-[var(--text-secondary)]">{layout.length} positioned</div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.06)]">
            <button className="w-full py-2 text-sm bg-[var(--card-bg)] rounded hover:bg-[var(--panel-hover)] transition-colors" onClick={() => loadTemplate('executive')}>
              + New from Executive
            </button>
            <button className="w-full py-2 mt-2 text-sm bg-[var(--card-bg)] rounded hover:bg-[var(--panel-hover)] transition-colors" onClick={() => {
              setWidgets([]);
              setLayout([]);
              setReportTitle('');
              setReportSubtitle('');
            }}>
              Clear Canvas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportBuilder;