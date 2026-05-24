import React from 'react';

interface FlowItem {
  from: string;
  to: string;
  value: number;
  color: string;
}

interface Props {
  title: string;
  subtitle: string;
  flows: FlowItem[];
}

export const SankeyFlowCard = ({ title, subtitle, flows }: Props) => {
  // Compute unique sources and targets
  const sources = [...new Set(flows.map(f => f.from))];
  const targets = [...new Set(flows.map(f => f.to))];

  // Compute total per source
  const sourceTotals: Record<string, number> = {};
  flows.forEach(flow => {
    sourceTotals[flow.from] = (sourceTotals[flow.from] || 0) + flow.value;
  });

  // Compute max total for scaling
  const maxTotal = Math.max(...Object.values(sourceTotals));

  const H = 160; // height available for bars (from y=20 to y=180)
  const numSources = sources.length;
  const numTargets = targets.length;

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-400 mb-4">{subtitle}</p>
      <svg viewBox="0 0 500 200" className="w-full h-48">
        {/* Left column: sources */}
        {sources.map((source, i) => {
          const total = sourceTotals[source];
          const barH = Math.max(8, (total / maxTotal) * 40);
          const y = 20 + i * (H - 40) / (numSources - 1 || 1);
          // Find color of first flow from this source
          const flow = flows.find(f => f.from === source);
          const color = flow ? flow.color : '#64748b';

          return (
            <g key={source}>
              <rect
                x={0}
                y={y - barH / 2}
                width={80}
                height={barH}
                rx={4}
                fill={color}
                fillOpacity={0.8}
              />
              <text
                x={84}
                y={y + 4}
                fill="#94a3b8"
                fontSize={11}
              >
                {source}: {total}B
              </text>
            </g>
          );
        })}

        {/* Right column: targets */}
        {targets.map((target, j) => {
          const y = 20 + j * (H - 40) / (numTargets - 1 || 1);
          return (
            <g key={target}>
              <rect
                x={380}
                y={y - 10}
                width={80}
                height={20}
                rx={4}
                fill="#1e2d4a"
                stroke="#00d4ff"
                strokeWidth={1}
              />
              <text
                x={374}
                y={y + 4}
                fill="#94a3b8"
                fontSize={11}
                textAnchor="end"
              >
                {target}
              </text>
            </g>
          );
        })}

        {/* Flow paths */}
        {flows.map((flow, index) => {
          const si = sources.indexOf(flow.from);
          const ti = targets.indexOf(flow.to);
          const y1 = 20 + si * (H - 40) / (numSources - 1 || 1);
          const y2 = 20 + ti * (H - 40) / (numTargets - 1 || 1);
          const strokeWidth = Math.max(1, flow.value / 10);

          return (
            <path
              key={index}
              d={`M 80 ${y1} C 240 ${y1} 240 ${y2} 380 ${y2}`}
              stroke={flow.color}
              strokeWidth={strokeWidth}
              fill="none"
              opacity={0.4}
            />
          );
        })}
        </svg>
      </div>
    );
  }