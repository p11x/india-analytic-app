import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';
import * as topojson from 'topojson-client';
import { useDebouncedResize } from '../../hooks/useDebouncedResize';
import { ChartSkeleton } from '../ui/ChartSkeleton';

interface GeoFeature {
  type: 'Feature';
  id?: string | number;
  properties: Record<string, unknown>;
  geometry: any;
}

interface WorldTopology {
  type: 'Topology';
  objects: {
    countries: {
      type: 'GeometryCollection';
      geometries: any[];
    };
  };
  arcs: any[];
  transform?: any;
}

interface V9TradeSankeyChartProps {
  width?: number | string;
  height?: number | string;
}

const V9TradeSankeyChart: React.FC<V9TradeSankeyChartProps> = ({
  width = '100%',
  height = '400px'
}) => {
  const chartRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<any>(null);
  const [worldData, setWorldData] = useState<WorldTopology | null>(null);

  const nodes = useMemo(() => [
    { id: 'India' },
    { id: 'USA' },
    { id: 'China' },
    { id: 'UAE' },
    { id: 'Singapore' },
    { id: 'Germany' }
  ], []);

  const links = useMemo(() => [
    { source: 'India', target: 'USA', value: 50 },
    { source: 'India', target: 'China', value: 30 },
    { source: 'India', target: 'UAE', value: 20 },
    { source: 'India', target: 'Singapore', value: 15 },
    { source: 'India', target: 'Germany', value: 10 },
    { source: 'USA', target: 'India', value: 45 },
    { source: 'China', target: 'India', value: 35 },
    { source: 'UAE', target: 'India', value: 25 },
    { source: 'Singapore', target: 'India', value: 10 },
    { source: 'Germany', target: 'India', value: 8 }
  ], []);

  if (!worldData) {
    return <ChartSkeleton message="Loading map data..." />;
  }

  const renderChart = useCallback(() => {
    if (!chartRef.current || !worldData) return;

    const svg = d3.select(chartRef.current);
    const container = containerRef.current ? d3.select(containerRef.current) : d3.select(chartRef.current.parentElement);
    const containerWidth = parseInt(container.style('width'), 10) || 800;
    const containerHeight = parseInt(container.style('height'), 10) || 400;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };
    const chartWidth = containerWidth - margin.left - margin.right;
    const chartHeight = containerHeight - margin.top - margin.bottom;

    svg.selectAll('*').remove();

    const chartSvg = svg
      .attr('width', containerWidth)
      .attr('height', containerHeight)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const countries = topojson.feature(worldData, (worldData.objects.countries as any));

    const path = d3.geoPath();
    chartSvg.append('g')
      .selectAll('path')
      .data((countries as any).features as GeoFeature[])
      .join('path')
      .attr('d', (d: GeoFeature) => path(d) || '')
      .attr('fill', '#e0e0e0')
      .attr('stroke', '#fff')
      .attr('stroke-width', 0.5);

    const sankeyGenerator = sankey<{ id: string }, { source: string; target: string; value: number }>()
      .nodeWidth(15)
      .nodePadding(10)
      .extent([[0, 0], [chartWidth, chartHeight]]);

    const sankeyData = sankeyGenerator({
      nodes: nodes.map(d => ({ ...d })),
      links: links.map(d => ({ ...d }))
    });

    const sankeyNodes = sankeyData.nodes;
    const sankeyLinks = sankeyData.links;

    chartSvg.append('g')
      .attr('fill', 'none')
      .attr('stroke-opacity', 0.5)
      .selectAll('path')
      .data(sankeyLinks)
      .join('path')
       .attr('d', sankeyLinkHorizontal())
      .attr('stroke', '#999')
      .attr('stroke-width', (d: any) => Math.max(1, d.width));

    chartSvg.append('g')
      .attr('stroke', '#fff')
      .selectAll('rect')
      .data(sankeyNodes)
      .join('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('height', (d: any) => d.y1 - d.y0)
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('fill', (d: any) => { d.color = '#4a90e2'; return d.color; })
      .attr('stroke-width', 1.5);

    chartSvg.append('g')
      .selectAll('text')
      .data(sankeyNodes)
      .join('text')
      .attr('x', (d: any) => d.x0 < chartWidth / 2 ? d.x1 + 6 : d.x0 - 6)
      .attr('y', (d: any) => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d: any) => d.x0 < chartWidth / 2 ? 'start' : 'end')
      .text((d: any) => d.id)
      .attr('font-size', '10px')
      .attr('fill', '#333');

    // Tooltip
    let tooltipSelection: any;
    if (tooltipRef.current) {
      tooltipRef.current.remove();
    }
    const tooltip = d3.select('body').selectAll('.trade-sankey-tooltip').data([null]);
    const tooltipEnter = tooltip.enter()
      .append('div')
      .attr('class', 'trade-sankey-tooltip')
      .style('position', 'absolute')
      .style('visibility', 'hidden')
      .style('background', 'rgba(0,0,0,0.7)')
      .style('color', '#fff')
      .style('padding', '8px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none');
    tooltipSelection = tooltipEnter.merge(tooltip as any);
    tooltipRef.current = tooltipSelection as d3.Selection<HTMLDivElement, unknown, null, undefined>;

    chartSvg.selectAll('path')
      .filter(function(_, i, nodes) {
        const el = d3.select(nodes[i]);
        return el.attr('d') !== null;
      })
      .on('mouseover', function (event, d: any) {
        tooltipSelection
          .style('visibility', 'visible')
          .html(`${d.source.id} → ${d.target.id}<br/>Value: ${d.value}`)
          .style('top', (event.pageY - 10) + 'px')
          .style('left', (event.pageX + 10) + 'px');
      })
      .on('mousemove', (event) => {
        tooltipSelection
          .style('top', (event.pageY - 10) + 'px')
          .style('left', (event.pageX + 10) + 'px');
      })
      .on('mouseout', () => {
        tooltipSelection.style('visibility', 'hidden');
      });
  }, [worldData, nodes, links, tooltipRef]);

  useEffect(() => {
    renderChart();
  }, [renderChart]);

  useEffect(() => {
    if (worldData) return;
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(r => r.json())
      .then(data => setWorldData(data))
      .catch(err => console.error('Error loading world map:', err));
  }, [worldData]);

  useDebouncedResize(() => {
    renderChart();
  }, 250);

  const ariaLabel = useMemo(() => {
    const partnerCount = Math.max(0, nodes.length - 1);
    return `Sankey diagram showing trade flows from India to ${partnerCount} partner countries`;
  }, [nodes]);

  return (
    <div>
      <svg ref={chartRef} style={{ width, height }} role="img" aria-label={ariaLabel} />
      <div className="sr-only" aria-live="polite">
        <table>
          <caption>Trade flow matrix (Billion USD)</caption>
          <thead>
            <tr>
              <th>Source</th>
              <th>Destination</th>
              <th>Trade Value (B USD)</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link, idx) => (
              <tr key={`${link.source}-${link.target}-${idx}`}>
                <td>{link.source}</td>
                <td>{link.target}</td>
                <td>{link.value.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default V9TradeSankeyChart;