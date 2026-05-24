import React, { useMemo, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
  ColumnDef,
  ColumnPinningState,
  VisibilityState,
  SortingState,
} from '@tanstack/react-table';
import * as XLSX from 'xlsx';
import Sparkline from './Sparkline';
import { ChevronUp, ChevronDown, Eye, EyeOff, Download, FileSpreadsheet } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';

type DataRow = {
  id: string;
  country: string;
  indicator: string;
  values: Array<{ year: number; value: number }>;
};

interface EnhancedDataTableProps {
  data: DataRow[];
  title?: string;
}

const EnhancedDataTable: React.FC<EnhancedDataTableProps> = ({ data, title }) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    left: ['country', 'indicator'],
  });
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [formatRules, setFormatRules] = useState<Record<string, { type: 'threshold'; min?: number; max?: number; color: string }>>({});

  if (!data || data.length === 0) return <EmptyState message="No data available" />;

  // Generate year columns from data (range 2026–2075)
  const years = useMemo(() => {
    const ys = new Set<number>();
    (data || []).forEach(row => row.values?.forEach(v => ys.add(v.year)));
    return Array.from(ys).sort();
  }, [data]);

  const columns: ColumnDef<DataRow>[] = useMemo(() => [
    {
      accessorKey: 'country',
      header: 'Country',
      size: 120,
      pinning: 'left',
      enableHiding: false,
    },
    {
      accessorKey: 'indicator',
      header: 'Indicator',
      size: 180,
      pinning: 'left',
      enableHiding: false,
    },
    ...years.map(year => ({
      accessorKey: `year_${year}`,
      header: `${year}`,
      size: 100,
      enableHiding: true,
      cell: (info) => {
        const row = info.row.original;
        const point = row.values.find(v => v.year === year);
        const prevPoint = row.values.find(v => v.year === year - 5); // 5-year delta
        const delta = prevPoint ? ((point?.value || 0) - prevPoint.value) / prevPoint.value * 100 : 0;
        const formatRule = formatRules[`year_${year}`];

        let cellStyle: React.CSSProperties = {};
        if (formatRule && point) {
          if (formatRule.min !== undefined && point.value < formatRule.min) {
            cellStyle.color = formatRule.color;
          }
        }

        return (
          <div className="flex flex-col" style={cellStyle}>
            <span className="font-medium">
              {point?.value.toLocaleString(undefined, { maximumFractionDigits: 2 }) ?? '-'}
            </span>
            {prevPoint && (
              <span className={`text-xs ${delta >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
              </span>
            )}
          </div>
        );
      },
    })),
    {
      id: 'sparkline',
      header: 'Trend',
      size: 150,
      pinning: 'right',
      cell: (info) => {
        const row = info.row.original;
        const sorted = [...row.values].sort((a, b) => a.year - b.year);
        return <Sparkline data={sorted.map(v => v.value)} width={120} height={30} />;
      },
    },
  ], [years, formatRules]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnPinning, columnVisibility, globalFilter },
    onSortingChange: setSorting,
    onColumnPinningChange: setColumnPinning,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableColumnPinning: true,
    enableSorting: true,
    enableGlobalFilter: true,
  });

  // Summary row calculations
  const summaryRow = useMemo(() => {
    const numericCols = columns.filter(c => c.id?.startsWith('year_'));
    return numericCols.map(col => {
      const values = data.map(row => {
        const year = parseInt(col.id!.replace('year_', ''));
        const pt = row.values.find(v => v.year === year);
        return pt?.value || 0;
      });
      const avg = values.reduce((a, b) => a + b, 0) / values.length;
      return avg.toFixed(2);
    });
  }, [data, columns]);

  // Export functions
  const exportToCSV = () => {
    const headers = ['Country', 'Indicator', ...years.map(y => y.toString()), 'Trend'];
    const rows = data.map(row => [
      row.country,
      row.indicator,
      ...years.map(y => {
        const pt = row.values.find(v => v.year === y);
        return pt?.value?.toString() ?? '';
      }),
      row.values.map(v => v.value).join(';'),
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'table'}.csv`;
    a.click();
  };

   const exportToXLSX = () => {
     interface XlsxRow {
       Country: string;
       Indicator: string;
       [year: string]: number | string | undefined;
     }
     const wsData: XlsxRow[] = data.map(row => {
       const obj: XlsxRow = { Country: row.country, Indicator: row.indicator };
       years.forEach(y => {
         const pt = row.values.find(v => v.year === y);
         obj[y.toString()] = pt?.value;
       });
       return obj;
     });
     const ws = XLSX.utils.json_to_sheet(wsData);
     const wb = XLSX.utils.book_new();
     XLSX.utils.book_append_sheet(wb, ws, 'Data');
     XLSX.writeFile(wb, `${title || 'table'}.xlsx`);
   };

  // Conditional formatting dialog
  const openFormatWizard = (columnId: string) => {
    const min = prompt('Min threshold (green above this):');
    const max = prompt('Max threshold (red above this):');
    if (min !== null) {
      setFormatRules(prev => ({
        ...prev,
        [columnId]: { type: 'threshold', min: parseFloat(min), max: parseFloat(max || ''), color: '#22c55e' },
      }));
    }
  };

  return (
    <div className="overflow-hidden border border-[rgba(255,255,255,0.1)] rounded-lg">
      {/* Toolbar */}
      <div className="p-3 border-b border-[rgba(255,255,255,0.06)] flex items-center gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Search..."
          value={globalFilter}
          onChange={e => setGlobalFilter(e.target.value)}
          className="px-3 py-1.5 bg-[var(--panel-hover)] rounded text-sm"
        />
        <button onClick={exportToCSV} className="px-3 py-1.5 bg-[var(--panel-hover)] rounded text-sm flex items-center gap-1">
          <Download className="w-3 h-3" /> CSV
        </button>
        <button onClick={exportToXLSX} className="px-3 py-1.5 bg-[var(--panel-hover)] rounded text-sm flex items-center gap-1">
          <FileSpreadsheet className="w-3 h-3" /> XLSX
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="border-b border-[rgba(255,255,255,0.06)]">
                {headerGroup.headers.map(header => {
                  const isPinned = header.column.getIsPinned();
                  const leftOffset = isPinned === 'left' ? header.getStart() : undefined;
                  const rightOffset = isPinned === 'right' ? header.getStart() : undefined;
                  
                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      className={`p-3 text-left font-semibold sticky top-0 bg-[var(--card-bg)] transition-all ${
                        isPinned ? 'shadow-lg z-10' : ''
                      }`}
                      style={{
                        left: leftOffset,
                        right: rightOffset,
                        minWidth: header.getSize(),
                      }}
                    >
                      <div className="flex items-center gap-2">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <button onClick={header.column.getToggleSortingHandler()}>
                            {header.column.getIsSorted() === 'asc' ? <ChevronUp className="w-3 h-3" /> : 
                             header.column.getIsSorted() === 'desc' ? <ChevronDown className="w-3 h-3" /> : null}
                          </button>
                        )}
                        <button
                          onClick={() => {
                            const vis = { ...columnVisibility };
                            vis[header.column.id] = !vis[header.column.id];
                            setColumnVisibility(vis);
                          }}
                          className="opacity-50 hover:opacity-100"
                          title="Toggle column"
                        >
                          {columnVisibility[header.column.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => openFormatWizard(header.column.id)}
                          className="opacity-50 hover:opacity-100 text-xs"
                          title="Conditional format"
                        >
                          🎨
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const isHighlighted = globalFilter && row.getVisibleCells().some(cell =>
                String(cell.getValue()).toLowerCase().includes(globalFilter.toLowerCase())
              );
              return (
                <tr
                  key={row.id}
                  className={`border-b border-[rgba(255,255,255,0.03)] transition-colors ${
                    isHighlighted ? 'bg-yellow-500/30' : 'hover:bg-[var(--panel-hover)]/50'
                  }`}
                >
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="p-3 align-top">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
          <tfoot className="sticky bottom-0 bg-[var(--card-bg)] font-semibold border-t border-[rgba(255,255,255,0.1)] z-10">
            <tr>
              {table.getHeaderGroups()[0].headers.map((header, i) => {
                // Only show summary for numeric year columns
                if (header.id.startsWith('year_') && i < summaryRow.length + 2) {
                  const colIndex = i - 2; // offset by first two pinned columns
                  const summaryValue = colIndex >= 0 ? summaryRow[colIndex] : '';
                  return (
                    <td key={header.id} className="p-3 text-sm text-[#a855f7]">
                      {summaryValue}
                    </td>
                  );
                }
                return <td key={header.id} />;
              })}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Pagination */}
      <div className="p-3 border-t border-[rgba(255,255,255,0.06)] flex items-center gap-2">
        <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-3 py-1 bg-[var(--panel-hover)] rounded disabled:opacity-50">Prev</button>
        <span className="text-sm">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </span>
        <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-3 py-1 bg-[var(--panel-hover)] rounded disabled:opacity-50">Next</button>
      </div>
    </div>
  );
};

export default React.memo(EnhancedDataTable);
