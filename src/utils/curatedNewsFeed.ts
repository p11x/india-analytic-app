interface Article {
  title: string;
  description: string;
  source: { name: string };
  publishedAt: string;
  url: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  category: string;
}

export const getCuratedFeed = (): Article[] => [
  {
    title: "India's GDP grows 7.2% in Q1 FY27, beats estimates",
    description: "Strong performance in manufacturing and services propels growth ahead of forecasts.",
    source: { name: "Reuters" },
    publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    url: "#",
    sentiment: "positive",
    category: "gdp",
  },
  {
    title: "RBI holds repo rate steady at 6.5% for 8th consecutive meeting",
    description: "Monetary policy committee maintains status quo amid inflation concerns.",
    source: { name: "Economic Times" },
    publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    url: "#",
    sentiment: "neutral",
    category: "rbi",
  },
  {
    title: "India's forex reserves reach all-time high of $680 billion",
    description: "Reserves buoyed by strong capital inflows and current account surplus.",
    source: { name: "Mint" },
    publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    url: "#",
    sentiment: "positive",
    category: "trade",
  },
  {
    title: "FDI inflows decline 12% in March quarter amid global uncertainty",
    description: "Foreign direct investment drops to $8.2B, lowest in 2 years.",
    source: { name: "Business Standard" },
    publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    url: "#",
    sentiment: "negative",
    category: "fdi",
  },
  {
    title: "Union Budget 2026-27: Focus on infrastructure and digital economy",
    description: "Finance Minister announces ₹10L crore infra push, digital tax reforms.",
    source: { name: "LiveMint" },
    publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    url: "#",
    sentiment: "positive",
    category: "budget",
  },
];
