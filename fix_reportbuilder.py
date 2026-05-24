
import re

with open('src/pages/ReportBuilder.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# --- Fix imports: replace the current import block ---
old_import = """import React, { useState, useCallback } from 'react';
import Responsive from 'react-grid-layout';
import { WidthProvider } from 'react-grid-layout/legacy';
import type { Layout } from 'react-grid-layout';
import { useNavigate } from 'react-router-dom';"""

new_import = """import React, { useState, useCallback, useEffect } from 'react';
import ResponsiveGridLayout from 'react-grid-layout';
import { WidthProvider } from 'react-grid-layout/legacy';
import type { Layout, Breakpoint } from 'react-grid-layout';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Save, Download, Share2 } from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { Widget } from '../data/types';
import { KPIStatBlock } from '../components/kpi/KPIStatBlock';
import { Charts } from '../components/charts';"""

if old_import not in content:
    print("ERROR: Could not find old import block")
    print(repr(content[:500]))
else:
    content = content.replace(old_import, new_import)
    print("Imports fixed")

# --- Add TEMPLATES and TemplateKey before ReportBuilder ---
templates_code = """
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

"""

if 'const ReportBuilder' in content:
    content = content.replace('const ReportBuilder:', templates_code + 'const ReportBuilder:', 1)
    print("TEMPLATES added before ReportBuilder")
else:
    print("ERROR: Could not find const ReportBuilder")

# --- Fix duplicated state: lines with duplicates ---
# Remove duplicate state declarations (state declared twice)
# Pattern: find lines 18-21 that are duplicates of lines 10-13
old_dup = """  const [reportTitle, setReportTitle] = useState('');
  const [reportSubtitle, setReportSubtitle] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);

  const { saveLayout } = useWorkspaceStore();
  const navigate = useNavigate();

  const [reportTitle, setReportTitle] = useState('');
  const [reportSubtitle, setReportSubtitle] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);

  const handleLayoutChange = useCallback((newLayout: Layout, _layouts: any) => {
    setLayout(newLayout);
  }, []);"""

new_no_dup = """  const { saveLayout } = useWorkspaceStore();
  const navigate = useNavigate();

  const handleLayoutChange = useCallback((newLayout: Layout, _layouts: any) => {
    setLayout(newLayout);
  }, []);"""

if old_dup in content:
    content = content.replace(old_dup, new_no_dup)
    print("Duplicate state removed")
else:
    print("WARN: Duplicate pattern not found, trying alternative")
    # Try to find just the second occurrence
    pattern = "  const [reportTitle, setReportTitle] = useState('');"
    parts = content.split(pattern)
    if len(parts) > 2:
        # Keep first occurrence, remove second+
        content = parts[0] + parts[1] + pattern.join(parts[2:])
        print("Removed duplicate via parts split")

with open('src/pages/ReportBuilder.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
print("File written. Total length:", len(content))
