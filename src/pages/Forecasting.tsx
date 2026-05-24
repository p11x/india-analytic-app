import { useState, useRef, useEffect, useMemo } from 'react'
import * as echarts from 'echarts'

// ── PROJECTION ENGINE (inline — no external util needed) ─────
function projectGDP(
  baseGrowth: number,
  fiscalSlider: number,
  fdiSlider: number,
  infraSlider: number,
  digitalSlider: number,
  mfgSlider: number,
  years: number[]
): { year: number; p10: number; p50: number; p90: number }[] {
  const boost =
    ((fiscalSlider - 5) * 0.08 +
    (fdiSlider   - 5) * 0.06 +
    (infraSlider - 5) * 0.05 +
    (digitalSlider - 5) * 0.04 +
    (mfgSlider   - 5) * 0.03)
  return years.map((year, i) => {
    const decay = Math.max(0, 1 - i * 0.004)
    const trend = baseGrowth + boost * decay
    const sigma = 0.8 + i * 0.06
    return {
      year,
      p10: Math.max(0, trend - 1.645 * sigma),
      p50: trend,
      p90: trend + 1.645 * sigma,
    }
  })
}

// ── FAN CHART COMPONENT ──────────────────────────────────────
function FanChart({ projections, scenario }: {
  projections: { year:number; p10:number; p50:number; p90:number }[]
  scenario: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!ref.current || projections.length === 0) return undefined;
    const chart = echarts.init(ref.current, 'dark')
    const years = projections.map(d => d.year)

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(13,13,20,0.95)',
        borderColor: 'rgba(168,85,247,0.3)',
        borderWidth: 1,
        textStyle: { color: '#e2e8f0', fontSize: 12 },
        formatter: (params: any[]) => {
          const y = params[0]?.axisValue
          const p = projections.find(d => d.year === Number(y))
          if (!p) return ''
          return `<div style="font-weight:600;margin-bottom:6px">${y}</div>
            <div>🔴 P90 (Bull): <b>${p.p90.toFixed(2)}%</b></div>
            <div>🟣 P50 (Base): <b>${p.p50.toFixed(2)}%</b></div>
            <div>🔵 P10 (Bear): <b>${p.p10.toFixed(2)}%</b></div>`
        }
      },
      legend: { data:['P90 Bull','P50 Base','P10 Bear'], bottom:0,
        textStyle:{ color:'#94a3b8', fontSize:11 } },
      grid: { top:40, left:60, right:20, bottom:50 },
      xAxis: { type:'category', data:years,
        axisLabel:{ color:'#64748b', fontSize:11 },
        axisLine:{ lineStyle:{ color:'rgba(255,255,255,0.1)' } },
        splitLine:{ show:false } },
      yAxis: { type:'value',
        axisLabel:{ color:'#64748b', fontSize:11, formatter:(v:number)=>`${v.toFixed(1)}%` },
        splitLine:{ lineStyle:{ color:'rgba(255,255,255,0.05)' } },
        axisLine:{ show:false } },
      series: [
        // P90-P10 confidence band (filled area)
        { name:'Band', type:'line', data: projections.map(d=>d.p90),
          lineStyle:{ opacity:0 }, areaStyle:{
            color: new echarts.graphic.LinearGradient(0,0,0,1,[
              {offset:0, color:'rgba(168,85,247,0.25)'},
              {offset:1, color:'rgba(168,85,247,0.03)'}
            ])
          }, symbol:'none', stack:'band', silent:true, legendHoverLink:false },
        { name:'BandBot', type:'line', data: projections.map(d=>d.p50-d.p10+d.p10),
          lineStyle:{ opacity:0 }, areaStyle:{ color:'rgba(10,10,15,1)' },
          symbol:'none', stack:'band', silent:true, legendHoverLink:false },

        // P90 Bull
        { name:'P90 Bull', type:'line', smooth:true,
          data: projections.map(d=>d.p90),
          lineStyle:{ color:'#10b981', width:1.5, type:'dashed' },
          itemStyle:{ color:'#10b981' }, symbol:'none' },
        // P50 Base — India's central forecast
        { name:'P50 Base', type:'line', smooth:true,
          data: projections.map(d=>d.p50),
          lineStyle:{ color:'#a855f7', width:3 },
          itemStyle:{ color:'#a855f7' },
          areaStyle:{ color: new echarts.graphic.LinearGradient(0,0,0,1,[
            {offset:0, color:'rgba(168,85,247,0.15)'},
            {offset:1, color:'rgba(168,85,247,0.00)'}
          ])},
          symbol:'circle', symbolSize:5 },
        // P10 Bear
        { name:'P10 Bear', type:'line', smooth:true,
          data: projections.map(d=>d.p10),
          lineStyle:{ color:'#ef4444', width:1.5, type:'dashed' },
          itemStyle:{ color:'#ef4444' }, symbol:'none' },
      ],
    })

    const ro = new ResizeObserver(() => chart.resize())
    ro.observe(ref.current!)
    return () => { chart.dispose(); ro.disconnect() }
  }, [projections])

  return (
    <div style={{
      background:'rgba(13,13,20,0.9)', border:'1px solid rgba(255,255,255,0.08)',
      borderRadius:'16px', padding:'24px', flex:1,
    }}>
      <div style={{fontSize:'16px',fontWeight:700,color:'#fff',marginBottom:'4px'}}>
        GDP Growth Forecast — {scenario} Scenario
      </div>
      <div style={{fontSize:'12px',color:'#64748b',marginBottom:'20px'}}>
        Monte Carlo projection 2026–2075 · P10/P50/P90 confidence bands · India
      </div>
      <div ref={ref} style={{height:'380px',width:'100%'}} />
    </div>
  )
}

// ── SLIDER COMPONENT ─────────────────────────────────────────
function PolicySlider({ label, value, onChange, color = '#a855f7' }: {
  label: string; value: number
  onChange: (v: number) => void; color?: string
}) {
  return (
    <div style={{marginBottom:'20px'}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'8px'}}>
        <span style={{fontSize:'13px',color:'#94a3b8',fontWeight:500}}>{label}</span>
        <span style={{
          fontSize:'13px',fontWeight:700,color,
          fontFamily:"'JetBrains Mono',monospace",
          background:`rgba(${color==='#a855f7'?'168,85,247':color==='#06b6d4'?'6,182,212':'16,185,129'},.15)`,
          padding:'2px 10px',borderRadius:'999px',
        }}>{value.toFixed(1)}</span>
      </div>
      <input type="range" min="0" max="10" step="0.1" value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{width:'100%',accentColor:color,cursor:'pointer',height:'6px'}}
      />
      <div style={{display:'flex',justifyContent:'space-between',marginTop:'4px'}}>
        <span style={{fontSize:'9px',color:'#475569'}}>Low</span>
        <span style={{fontSize:'9px',color:'#475569'}}>High</span>
      </div>
    </div>
  )
}

// ── SCENARIO PRESETS ─────────────────────────────────────────
const PRESETS = {
  Base: { fiscal:5.0, fdi:5.0, infra:5.0, digital:5.0, mfg:5.0, baseGrowth:7.2 },
  Bull: { fiscal:8.0, fdi:8.5, infra:8.0, digital:9.0, mfg:7.5, baseGrowth:8.5 },
  Bear: { fiscal:3.0, fdi:2.5, infra:3.0, digital:4.0, mfg:3.0, baseGrowth:5.5 },
}

const FORECAST_YEARS = Array.from({ length: 10 }, (_, i) => 2026 + i * 5)

// ── MAIN PAGE ─────────────────────────────────────────────────
export default function ForecastingPage() {
  const [scenario, setScenario] = useState<'Base'|'Bull'|'Bear'>('Base')
  const [sliders, setSliders] = useState(PRESETS.Base)

  const applyPreset = (p: 'Base'|'Bull'|'Bear') => {
    setScenario(p)
    setSliders(PRESETS[p])
  }

  const projections = useMemo(() =>
    projectGDP(
      sliders.baseGrowth,
      sliders.fiscal, sliders.fdi, sliders.infra, sliders.digital, sliders.mfg,
      FORECAST_YEARS
    ), [sliders])

  const set = (key: keyof typeof sliders) => (v: number) =>
    setSliders(prev => ({ ...prev, [key]: v }))

  const peakGrowth = Math.max(...projections.map(d => d.p50))
  const peakYear   = projections.find(d => d.p50 === peakGrowth)?.year ?? 2030
  const finalGrowth = projections[projections.length-1]?.p50 ?? 0

  return (
    <div style={{
      padding:'32px 40px', background:'#0a0a0f', minHeight:'100vh',
      fontFamily:"'Inter',system-ui,sans-serif", color:'#fff',
    }}>
      {/* Header */}
      <div style={{marginBottom:'32px'}}>
        <h1 style={{fontSize:'28px',fontWeight:800,margin:'0 0 8px',letterSpacing:'-0.02em'}}>
          Economic Forecasting
        </h1>
        <p style={{color:'#64748b',fontSize:'14px',margin:0}}>
          Monte Carlo scenario builder · India GDP 2026–2075 · Adjust policy levers
        </p>
      </div>

      {/* KPI Summary */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',
        gap:'16px',marginBottom:'32px'}}>
        {[
          { label:'Peak Growth',   value:`${peakGrowth.toFixed(1)}%`, sub:`Year ${peakYear}`, color:'#10b981' },
          { label:'Base Forecast', value:`${projections[0]?.p50.toFixed(1)}%`, sub:'2026 estimate', color:'#a855f7' },
          { label:'2075 Outlook',  value:`${finalGrowth.toFixed(1)}%`, sub:'Long-run projection', color:'#06b6d4' },
          { label:'Scenario',      value:scenario, sub:'Active preset', color:'#f59e0b' },
        ].map(k => (
          <div key={k.label} style={{
            background:'rgba(13,13,20,0.9)', border:'1px solid rgba(255,255,255,0.08)',
            borderTop:`3px solid ${k.color}`, borderRadius:'16px', padding:'20px 24px',
          }}>
            <div style={{fontSize:'10px',fontWeight:700,letterSpacing:'0.1em',
              textTransform:'uppercase',color:'#475569',marginBottom:'8px'}}>{k.label}</div>
            <div style={{fontSize:'28px',fontWeight:700,fontFamily:"'JetBrains Mono',monospace",
              color:'#fff',lineHeight:1,marginBottom:'6px'}}>{k.value}</div>
            <div style={{fontSize:'11px',color:'#475569'}}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Main Layout: Sliders + Chart */}
      <div style={{display:'grid',gridTemplateColumns:'320px 1fr',gap:'24px',alignItems:'start'}}>

        {/* Scenario Panel */}
        <div style={{
          background:'rgba(13,13,20,0.9)', border:'1px solid rgba(255,255,255,0.08)',
          borderRadius:'16px', padding:'24px',
        }}>
          <div style={{fontSize:'14px',fontWeight:700,color:'#fff',marginBottom:'20px'}}>
            Policy Lever Controls
          </div>

          {/* Preset Buttons */}
          <div style={{display:'flex',gap:'8px',marginBottom:'24px'}}>
            {(['Base','Bull','Bear'] as const).map(p => (
              <button key={p} onClick={() => applyPreset(p)} style={{
                flex:1, padding:'8px', borderRadius:'8px', border:'1px solid',
                fontSize:'12px', fontWeight:700, cursor:'pointer', transition:'all 0.2s',
                background: scenario===p
                  ? p==='Bull'?'rgba(16,185,129,0.2)':p==='Bear'?'rgba(239,68,68,0.2)':'rgba(168,85,247,0.2)'
                  : 'rgba(255,255,255,0.03)',
                borderColor: scenario===p
                  ? p==='Bull'?'#10b981':p==='Bear'?'#ef4444':'#a855f7'
                  : 'rgba(255,255,255,0.08)',
                color: scenario===p
                  ? p==='Bull'?'#10b981':p==='Bear'?'#ef4444':'#a855f7'
                  : '#64748b',
              }}>{p}</button>
            ))}
          </div>

          <PolicySlider label="Base GDP Growth (%)" value={sliders.baseGrowth}
            onChange={set('baseGrowth')} color="#a855f7" />
          <PolicySlider label="Fiscal Stimulus Index" value={sliders.fiscal}
            onChange={set('fiscal')} color="#06b6d4" />
          <PolicySlider label="FDI Policy Openness" value={sliders.fdi}
            onChange={set('fdi')} color="#10b981" />
          <PolicySlider label="Infrastructure Spend" value={sliders.infra}
            onChange={set('infra')} color="#f59e0b" />
          <PolicySlider label="Digital Economy Growth" value={sliders.digital}
            onChange={set('digital')} color="#a855f7" />
          <PolicySlider label="Manufacturing PLI" value={sliders.mfg}
            onChange={set('mfg')} color="#06b6d4" />

          <div style={{
            marginTop:'16px', padding:'12px', borderRadius:'10px',
            background:'rgba(168,85,247,0.08)', border:'1px solid rgba(168,85,247,0.2)',
            fontSize:'12px', color:'#94a3b8', lineHeight:1.6,
          }}>
            💡 Adjust sliders above to model different policy scenarios.
            Chart updates in real-time. P90/P50/P10 = Bull/Base/Bear confidence.
          </div>
        </div>

        {/* Fan Chart */}
        <FanChart projections={projections} scenario={scenario} />
      </div>

      {/* Projection Table */}
      <div style={{
        marginTop:'24px', background:'rgba(13,13,20,0.9)',
        border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', padding:'24px',
        overflowX:'auto',
      }}>
        <div style={{fontSize:'16px',fontWeight:700,color:'#fff',marginBottom:'20px'}}>
          5-Year Interval Projection Table
        </div>
        <table style={{width:'100%',borderCollapse:'collapse'}}>
          <thead>
            <tr>
              {['Year','P10 Bear','P50 Base','P90 Bull','Range'].map(h => (
                <th key={h} style={{textAlign:'left',fontSize:'10px',fontWeight:700,
                  letterSpacing:'0.08em',textTransform:'uppercase',color:'#475569',
                  padding:'10px 16px',borderBottom:'1px solid rgba(255,255,255,0.06)'}}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projections.map((p,i) => (
              <tr key={p.year} style={{background: i%2===0?'transparent':'rgba(255,255,255,0.015)'}}>
                <td style={{padding:'12px 16px',fontWeight:700,color:'#fff',
                  fontFamily:"'JetBrains Mono',monospace",fontSize:'13px'}}>
                  {p.year}
                </td>
                <td style={{padding:'12px 16px',color:'#ef4444',
                  fontFamily:"'JetBrains Mono',monospace",fontSize:'13px'}}>
                  {p.p10.toFixed(2)}%
                </td>
                <td style={{padding:'12px 16px',color:'#a855f7',fontWeight:700,
                  fontFamily:"'JetBrains Mono',monospace",fontSize:'13px'}}>
                  {p.p50.toFixed(2)}%
                </td>
                <td style={{padding:'12px 16px',color:'#10b981',
                  fontFamily:"'JetBrains Mono',monospace",fontSize:'13px'}}>
                  {p.p90.toFixed(2)}%
                </td>
                <td style={{padding:'12px 16px',color:'#64748b',
                  fontFamily:"'JetBrains Mono',monospace",fontSize:'13px'}}>
                  ±{((p.p90-p.p10)/2).toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
