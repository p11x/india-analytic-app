import { useRef, useEffect } from 'react';
import * as echarts from 'echarts';
import { DataPoint } from '../../hooks/useEconomicDataSimple';
import { ECONOMY_COLORS, ECONOMIES } from './EconomyLineChart';
import { useTimeRange } from '../../context/TimeRangeContext';
import { filterDataByTimeRange } from './EconomyLineChart';

interface MultiCountryLineChartProps {
  data: Record<string, DataPoint[]>;
  title: string;
  subtitle: string;
  yLabel: string;
  height?: number;
  showDataButton?: boolean;
}

export default function MultiCountryLineChart({
  data,
  title,
  subtitle,
  yLabel,
  height = 300,
  showDataButton = true,
}: MultiCountryLineChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { timeRange } = useTimeRange();
  const filteredData = filterDataByTimeRange(data, timeRange);
  const allYears = [...new Set(Object.values(filteredData).flat().map((d: any) => d.year))].sort();

  useEffect(() => {
    if (!ref.current) return undefined;
    const chart = echarts.init(ref.current, 'dark');

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10, 14, 26, 0.98)',
        borderColor: 'rgba(0,212,255,0.2)',
        borderWidth: 1,
        textStyle: { color: '#f1f5f9', fontSize: 12, fontFamily: 'Inter' },
        padding: [10, 14],
        formatter: (params: any[]) => {
          let s = `<div style="font-weight:600;margin-bottom:6px;color:#f1f5f9">${params[0]?.axisValue}</div>`;
          params.forEach(p => {
            const val = p.value;
            const display = val != null ? `${Number(val).toFixed(2)}${yLabel}` : 'No data';
            s += `<div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
              <span style="width:8px;height:8px;border-radius:50%;background:${p.color}"></span>
              ${p.seriesName}: <b style="color:#f1f5f9">${display}</b></div>`;
          });
          return s;
        },
      },
      legend: {
        data: ECONOMIES,
        textStyle: { color: '#94a3b8', fontSize: 11 },
        bottom: 0,
        itemGap: 16,
      },
      grid: { top: 40, left: 60, right: 20, bottom: 50, containLabel: false },
      xAxis: {
        type: 'category',
        data: allYears,
        axisLine: { lineStyle: { color: '#1e2d4a' } },
        axisLabel: { color: '#64748b', fontSize: 11 },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#64748b', fontSize: 11, formatter: (v: number) => `${v}${yLabel}` },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
        axisLine: { show: false },
      },
      series: ECONOMIES.map((name) => {
        const codeMap: Record<string, string> = {
          India: 'IND',
          USA: 'USA',
          China: 'CHN',
          Germany: 'DEU',
          Japan: 'JPN',
          UK: 'GBR',
        };
        const code = codeMap[name];
        return {
          name,
          type: 'line',
          smooth: true,
          data: allYears.map(y => filteredData[code]?.find((d: any) => d.year === y)?.value ?? null),
          lineStyle: {
            color: ECONOMY_COLORS[name],
            width: name === 'India' ? 3 : 1.5,
          },
          itemStyle: { color: ECONOMY_COLORS[name] },
          areaStyle: name === 'India'
            ? {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: `${ECONOMY_COLORS[name]}20` },
                  { offset: 1, color: `${ECONOMY_COLORS[name]}00` },
                ]),
              }
            : undefined,
          symbol: 'circle',
          symbolSize: name === 'India' ? 6 : 4,
          connectNulls: true,
        };
      }),
    });
    chart.resize();

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current!);
    return () => { chart.dispose(); ro.disconnect(); };
  }, [filteredData, yLabel]);

  return (
    <div
      style={{
        background: '#0f1629',
        border: '1px solid #1e2d4a',
        borderRadius: '12px',
        padding: '24px',
        marginBottom: '20px',
      }}
    >
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>{title}</h3>
            <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0', letterSpacing: '0.02em' }}>{subtitle}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {showDataButton && (
              <button
                onClick={() => {}}
                style={{
                  fontSize: '10px',
                  color: '#475569',
                  background: 'transparent',
                  border: '1px solid #1e2d4a',
                  borderRadius: '4px',
                  padding: '3px 8px',
                  cursor: 'pointer',
                }}
              >
                View Full Data
              </button>
            )}
            <span style={{ fontSize: '10px', color: '#475569', background: '#141d35', padding: '3px 8px', borderRadius: '4px', border: '1px solid #1e2d4a' }}>
              {timeRange[0]}–{timeRange[1]}
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} style={{ height: `${height}px`, width: '100%' }} />
    </div>
  );
}
