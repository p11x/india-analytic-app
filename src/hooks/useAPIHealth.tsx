import { useState, useEffect, useCallback } from 'react'

interface APIStatus {
  worldbank: 'ok' | 'error' | 'checking'
  imf:       'ok' | 'error' | 'checking'
  lastCheck: Date | null
}

export function useAPIHealth() {
  const [status, setStatus] = useState<APIStatus>({
    worldbank: 'checking', imf: 'checking', lastCheck: null,
  })

  const checkHealth = useCallback(async () => {
    setStatus(prev => ({ ...prev, worldbank: 'checking', imf: 'checking' }))

    // Check World Bank
    const wbOk = await fetch(
      '/api/worldbank/country/IN/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=1&mrv=1',
      { signal: AbortSignal.timeout(5000) }
    ).then(r => r.ok).catch(() => false)

    // Check IMF
    const imfOk = await fetch(
      '/api/imf/NGDP_RPCH/IND?format=json',
      { signal: AbortSignal.timeout(5000) }
    ).then(r => r.ok).catch(() => false)

    setStatus({ worldbank: wbOk?'ok':'error', imf: imfOk?'ok':'error', lastCheck: new Date() })
  }, [])

  useEffect(() => {
    checkHealth()
    const interval = setInterval(checkHealth, 5 * 60 * 1000) // re-check every 5min
    return () => clearInterval(interval)
  }, [checkHealth])

  return {
    isLive:    status.worldbank === 'ok',
    isChecking:status.worldbank === 'checking',
    status,
    refetch:   checkHealth,
  }
}

// ── BANNER COMPONENT ───────────────────────────────────────────
export function APIStatusBanner() {
  const { isLive, isChecking } = useAPIHealth()
  if (isChecking) return (
    <div style={{
      position:'fixed', top:'12px', left:'50%', transform:'translateX(-50%)',
      background:'rgba(245,158,11,0.15)', border:'1px solid rgba(245,158,11,0.4)',
      borderRadius:'999px', padding:'8px 20px', zIndex:9999,
      display:'flex', alignItems:'center', gap:'8px',
      backdropFilter:'blur(12px)',
    }}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'#f59e0b',
        animation:'pulse 1s infinite'}}/>
      <span style={{color:'#f59e0b',fontSize:'13px',fontWeight:600}}>
        Connecting to live data...
      </span>
    </div>
  )
  if (!isLive) return (
    <div style={{
      position:'fixed', top:'12px', left:'50%', transform:'translateX(-50%)',
      background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.4)',
      borderRadius:'999px', padding:'8px 20px', zIndex:9999,
      display:'flex', alignItems:'center', gap:'8px',
      backdropFilter:'blur(12px)',
    }}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'#ef4444'}}/>
      <span style={{color:'#ef4444',fontSize:'13px',fontWeight:600}}>
        Offline — showing fallback data
      </span>
    </div>
  )
  return (
    <div style={{
      position:'fixed', top:'12px', left:'50%', transform:'translateX(-50%)',
      background:'rgba(16,185,129,0.15)', border:'1px solid rgba(16,185,129,0.4)',
      borderRadius:'999px', padding:'8px 20px', zIndex:9999,
      display:'flex', alignItems:'center', gap:'8px',
      backdropFilter:'blur(12px)',
    }}>
      <div style={{width:8,height:8,borderRadius:'50%',background:'#10b981',
        boxShadow:'0 0 8px #10b981', animation:'pulse 2s infinite'}}/>
      <span style={{color:'#10b981',fontSize:'13px',fontWeight:600}}>
        Live Data Connected
      </span>
    </div>
  )
}
