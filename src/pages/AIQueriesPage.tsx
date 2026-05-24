import React, { useState } from 'react';
import PageNavbar from '../components/ui/PageNavbar';

// Predefined query suggestions mapped to chart data insights
const SUGGESTED_QUERIES = [
  "What is India's GDP growth compared to China?",
  "Show India's HDI trend from 2026 to 2075",
  "How does India's trade balance compare to Germany?",
  "What are India's top export sectors?",
  "Compare unemployment rates across all 6 economies",
  "What is India's fiscal deficit projection?",
  "Show FDI inflow trends for India vs USA",
  "How does India's urbanization compare to top economies?",
];

const QUERY_RESPONSES: Record<string, { answer: string; insight: string; metric: string; value: string }> = {
  "india gdp china": {
    answer: "India's GDP growth rate of 6.5% significantly outpaces China's 4.5% in 2026, with India projected to maintain leadership through 2075 as China's growth moderates to ~2.5%.",
    insight: "India overtakes China in growth rate by 2028 and becomes the world's 3rd largest economy by 2050.",
    metric: "GDP Growth Gap",
    value: "+2.0% India advantage"
  },
  "hdi trend": {
    answer: "India's HDI improves from 0.644 in 2026 to 0.800 by 2075 — a 24.2% improvement driven by education expansion, healthcare investment, and rising per-capita income.",
    insight: "India moves from Low-Medium to High HDI category by 2045, crossing the 0.700 threshold.",
    metric: "HDI Improvement",
    value: "+0.156 over 50 years"
  },
  "trade balance germany": {
    answer: "Germany maintains a trade surplus of +4.5% GDP vs India's deficit of -1.8% GDP in 2026. India's deficit narrows to -0.8% by 2075 as export competitiveness improves.",
    insight: "India's services exports (IT, consulting) are the key driver of trade balance improvement.",
    metric: "Trade Balance Difference",
    value: "6.3% GDP gap in 2026"
  },
  "export sectors": {
    answer: "India's top exports: IT Services (18%), Petroleum Products (15%), Gems & Jewelry (12%), Machinery (10%), Chemicals (9%). Services now outpace goods exports.",
    insight: "Digital exports projected to triple to 8% of GDP by 2075, transforming India's export profile.",
    metric: "Top Export",
    value: "IT Services 18%"
  },
  "unemployment": {
    answer: "2026 unemployment: India 7.8%, USA 4.2%, China 5.1%, Germany 3.0%, Japan 2.6%, UK 4.4%. India projected to reach 5.5% by 2075 through formalization and job creation.",
    insight: "India's youth unemployment (22%) is the critical challenge — projected to halve by 2050.",
    metric: "India Unemployment",
    value: "7.8% → 5.5% by 2075"
  },
  "fiscal deficit": {
    answer: "India's fiscal deficit of -5.9% GDP in 2026 is projected to narrow to -3.5% by 2075 through revenue expansion (tax base broadening) and expenditure rationalization.",
    insight: "India's debt-to-GDP ratio declines from 84% to 65% over the 50-year period.",
    metric: "Fiscal Deficit",
    value: "-5.9% → -3.5% GDP"
  },
  "fdi usa": {
    answer: "India's FDI inflow at 2.1% of GDP surpasses China (1.2%) but trails UK (2.8%). India is projected to reach 3.5% by 2075, becoming the top FDI destination among G6 economies.",
    insight: "Manufacturing FDI to India growing fastest as 'China+1' supply chain strategy accelerates.",
    metric: "FDI Inflow",
    value: "2.1% GDP, #3 among G6"
  },
  "urbanization": {
    answer: "India at 36% urban in 2026 has significant headroom vs Japan (92%), UK (84%), USA (83%). India's urbanization reaches 62% by 2075, adding ~350 million urban residents.",
    insight: "India's urbanization pace creates $1.2T infrastructure investment opportunity over 50 years.",
    metric: "Urbanization Gap",
    value: "India 36% vs Japan 92%"
  },
};

const getResponse = (query: string) => {
  const q = query.toLowerCase();
  if (q.includes('china') && q.includes('gdp')) return QUERY_RESPONSES['india gdp china'];
  if (q.includes('hdi') || q.includes('human development')) return QUERY_RESPONSES['hdi trend'];
  if (q.includes('trade') && q.includes('germany')) return QUERY_RESPONSES['trade balance germany'];
  if (q.includes('export')) return QUERY_RESPONSES['export sectors'];
  if (q.includes('unemployment')) return QUERY_RESPONSES['unemployment'];
  if (q.includes('fiscal') || q.includes('deficit')) return QUERY_RESPONSES['fiscal deficit'];
  if (q.includes('fdi') || q.includes('foreign direct')) return QUERY_RESPONSES['fdi usa'];
  if (q.includes('urban')) return QUERY_RESPONSES['urbanization'];
  return {
    answer: `Analysis for "${query}": Based on India's economic trajectory (2026–2075), this indicator shows strong growth momentum with India outperforming most G6 peers in the medium to long term.`,
    insight: "India's structural reform agenda and demographic dividend position it as the fastest-growing major economy through 2075.",
    metric: "Overall Outlook",
    value: "Strongly Positive"
  };
};

const AIQueriesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<ReturnType<typeof getResponse> | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const handleQuery = (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setQuery(q);
    setTimeout(() => {
      const res = getResponse(q);
      setResult(res);
      setHistory((prev) => [q, ...prev.slice(0, 4)]);
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0e1a' }}>
      <PageNavbar title="AI-Powered Queries" />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🤖</div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#f1f5f9',
              margin: '0 0 8px',
            }}
          >
            Ask India's Economy Anything
          </h1>
          <p style={{ color: '#64748b', fontSize: 14, margin: 0 }}>
            Natural language queries powered by 50-year economic projections
          </p>
        </div>

        {/* Search box */}
        <div style={{ position: 'relative', marginBottom: 32 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleQuery(query)}
            placeholder="e.g. How does India's GDP compare to China?"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              background: '#0f1629',
              border: '1px solid #1e2d4a',
              borderRadius: 12,
              padding: '16px 120px 16px 20px',
              fontSize: 15,
              color: '#f1f5f9',
              outline: 'none',
            }}
          />
          <button
            onClick={() => handleQuery(query)}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              background: '#00d4ff',
              color: '#0a0e1a',
              border: 'none',
              borderRadius: 8,
              padding: '10px 20px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            Analyze →
          </button>
        </div>

        {/* Suggested queries */}
        <div style={{ marginBottom: 32 }}>
          <div
            style={{
              fontSize: 11,
              color: '#475569',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: 12,
            }}
          >
            SUGGESTED QUERIES
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SUGGESTED_QUERIES.map((q, i) => (
              <button
                key={i}
                onClick={() => handleQuery(q)}
                style={{
                  background: '#0f1629',
                  border: '1px solid #1e2d4a',
                  borderRadius: 20,
                  padding: '6px 14px',
                  fontSize: 12,
                  color: '#94a3b8',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#00d4ff';
                  e.currentTarget.style.color = '#00d4ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#1e2d4a';
                  e.currentTarget.style.color = '#94a3b8';
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⚡</div>
            <div style={{ color: '#64748b', fontSize: 14 }}>
              Analyzing economic data...
            </div>
          </div>
        )}

        {/* Result */}
        {result && !loading && (
          <div
            style={{
              background: '#0f1629',
              border: '1px solid #1e2d4a',
              borderRadius: 14,
              padding: 28,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  background: 'rgba(0,212,255,0.1)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  borderRadius: 10,
                  padding: '12px 20px',
                  flex: 1,
                  textAlign: 'center',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: '#64748b',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    marginBottom: 4,
                  }}
                >
                  {result.metric}
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#00d4ff' }}>
                  {result.value}
                </div>
              </div>
            </div>
            <h3
              style={{
                fontSize: 13,
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                margin: '0 0 10px',
              }}
            >
              ANALYSIS
            </h3>
            <p
              style={{
                color: '#f1f5f9',
                fontSize: 15,
                lineHeight: 1.7,
                margin: '0 0 16px',
              }}
            >
              {result.answer}
            </p>
            <div
              style={{
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.2)',
                borderRadius: 8,
                padding: '12px 16px',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
              }}
            >
              <span style={{ fontSize: 16 }}>💡</span>
              <p
                style={{
                  color: '#10b981',
                  fontSize: 13,
                  margin: 0,
                  lineHeight: 1.6,
                }}
              >
                <strong>Key Insight: </strong>{result.insight}
              </p>
            </div>
          </div>
        )}

        {/* Query history */}
        {history.length > 0 && (
          <div>
            <div
              style={{
                fontSize: 11,
                color: '#475569',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                marginBottom: 12,
              }}
            >
              RECENT QUERIES
            </div>
            {history.map((h, i) => (
              <div
                key={i}
                onClick={() => handleQuery(h)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  color: '#64748b',
                  fontSize: 13,
                  borderBottom: '1px solid #0a0e1a',
                  transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#00d4ff'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
              >
                ↺ {h}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIQueriesPage;
