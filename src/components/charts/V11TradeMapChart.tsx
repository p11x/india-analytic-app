import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { useDebouncedResize } from '../../hooks/useDebouncedResize';
import { ChartSkeleton } from '../ui/ChartSkeleton';

interface TradePartner {
  id: string;
  name: string;
  value: number;
  latitude: number;
  longitude: number;
}

// GeoJSON Feature shape (minimal)
interface GeoFeature {
  type: string;
  id?: string | number;
  properties: Record<string, unknown>;
  geometry?: unknown;
}

// TopoJSON world data type (simplified)
interface WorldTopology {
  type: 'Topology';
  objects: {
    countries: {
      type: 'GeometryCollection';
      geometries: Array<{
        type: string;
        properties: { name: string };
        geometry: unknown;
      }>;
    };
  };
  arcs: unknown[];
  transform?: unknown;
}

interface V11TradeMapChartProps {
  width?: number | string;
  height?: number | string;
  mapType?: string;
  selectedYear?: number;
}

const V11TradeMapChart: React.FC<V11TradeMapChartProps> = ({
  width = '100%',
  height = '400px',
  mapType,
  selectedYear
}) => {
  const chartRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<any>(null);
  const [worldData, setWorldData] = useState<WorldTopology | null>(null);

  // Memoize static trade partner data
  const tradePartners = useMemo((): TradePartner[] => [
    { id: 'USA', name: 'United States', value: 80, latitude: 38, longitude: -95 },
    { id: 'CHN', name: 'China', value: 75, latitude: 35, longitude: 105 },
    { id: 'UAE', name: 'UAE', value: 60, latitude: 24, longitude: 54 },
    { id: 'SGP', name: 'Singapore', value: 50, latitude: 1, longitude: 104 },
    { id: 'DEU', name: 'Germany', value: 45, latitude: 51, longitude: 10 },
    { id: 'HKG', name: 'Hong Kong', value: 40, latitude: 22, longitude: 114 },
    { id: 'IDN', name: 'Indonesia', value: 35, latitude: -5, longitude: 118 },
    { id: 'KSA', name: 'Saudi Arabia', value: 30, latitude: 23, longitude: 45 }
  ], []);

  if (!worldData) {
    return <ChartSkeleton message="Loading map data..." />;
  }

  // Render map using worldData
  const renderChart = useCallback(() => {
    if (!chartRef.current || !worldData || !containerRef.current) return;

    const svg = d3.select(chartRef.current);
    const container = d3.select(containerRef.current);
    const containerWidth = parseInt(container.style('width'), 10) || 800;
    const containerHeight = parseInt(container.style('height'), 10) || 400;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };
    const chartWidth = containerWidth - margin.left - margin.right;
    const chartHeight = containerHeight - margin.top - margin.bottom;

    // Clear previous SVG
    svg.selectAll('*').remove();

    const chartSvg = svg
      .attr('width', containerWidth)
      .attr('height', containerHeight)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const projection = d3.geoMercator()
      .scale(90)
      .translate([chartWidth / 2, chartHeight / 1.5]);

    const path = d3.geoPath().projection(projection);

    const colorScale = d3.scaleSequential(d3.interpolateReds)
      .domain([0, 100]);

    const countries = topojson.feature(worldData as any, (worldData as any).objects.countries);

     // Draw countries
     chartSvg.append('g')
       .selectAll('path')
       .data((countries as any).features as GeoFeature[])
       .join('path')
       .attr('d', (d: GeoFeature) => path(d as any))
       .attr('fill', '#e0e0e0')
       .attr('stroke', '#fff')
       .attr('stroke-width', 0.5);

    // Draw trade partner circles
    const circles = chartSvg.append('g')
      .selectAll('circle')
      .data(tradePartners)
      .join('circle')
      .attr('cx', d => projection([d.longitude, d.latitude])?.[0])
      .attr('cy', d => projection([d.longitude, d.latitude])?.[1])
      .attr('r', d => 5 + (d.value / 20))
      .attr('fill', d => colorScale(d.value))
      .attr('stroke', '#333')
      .attr('stroke-width', 1)
      .attr('opacity', 0.8);

    // Add labels for major trade partners
    chartSvg.append('g')
      .selectAll('text')
      .data(tradePartners.filter(d => d.value >= 40))
      .join('text')
      .attr('x', d => projection([d.longitude, d.latitude])?.[0]! + 10)
      .attr('y', d => projection([d.longitude, d.latitude])?.[1]!)
      .text(d => d.name)
      .attr('font-size', '10px')
      .attr('fill', '#333');

    // Add India marker
    const indiaCoords = projection([78, 23]);
    chartSvg.append('circle')
      .attr('cx', indiaCoords?.[0])
      .attr('cy', indiaCoords?.[1])
      .attr('r', 8)
      .attr('fill', '#1e90ff')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    chartSvg.append('text')
      .attr('x', indiaCoords?.[0]!)
      .attr('y', indiaCoords?.[1]! - 15)
      .text('India')
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('fill', '#1e90ff');

    // Draw legend
    const legendGroup = chartSvg.append('g')
      .attr('transform', `translate(${chartWidth - 120}, 10)`);

    const legendValues = [20, 40, 60, 80, 100];
    legendGroup.selectAll('rect')
      .data(legendValues)
      .join('rect')
      .attr('x', 0)
      .attr('y', (d, i) => i * 18)
      .attr('width', 15)
      .attr('height', 15)
      .attr('fill', d => colorScale(d));

    legendGroup.selectAll('text')
      .data(legendValues)
      .join('text')
      .attr('x', 20)
      .attr('y', (d, i) => i * 18 + 12)
      .text(d => `${d}`)
      .attr('font-size', '10px')
      .attr('fill', '#333');

    legendGroup.append('text')
      .attr('x', 0)
      .attr('y', -5)
      .text('Trade Volume')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('fill', '#333');

     // Add tooltip - store reference for cleanup
     let tooltipSelection: d3.Selection<HTMLDivElement, unknown, null, undefined>;
     if (tooltipRef.current) {
       tooltipRef.current.remove();
     }
     const tooltip = d3.select('body').selectAll('.trade-map-tooltip').data([null]);
     const tooltipEnter = tooltip.enter()
       .append('div')
       .attr('class', 'trade-map-tooltip')
       .style('position', 'absolute')
       .style('visibility', 'hidden')
       .style('background', 'rgba(0,0,0,0.8)')
       .style('color', '#fff')
       .style('padding', '10px')
       .style('border-radius', '6px')
       .style('font-size', '12px')
       .style('pointer-events', 'none')
       .style('box-shadow', '0 2px 8px rgba(0,0,0,0.2)');
     tooltipSelection = tooltipEnter.merge(tooltip as any) as any;
     tooltipRef.current = tooltipSelection as d3.Selection<HTMLDivElement, unknown, null, undefined>;

    circles
      .on('mouseover', (event, d) => {
        tooltipSelection
          .style('visibility', 'visible')
          .html(`<strong>${d.name}</strong><br/>Trade Value: ${d.value}B USD`)
          .style('top', (event.pageY - 10) + 'px')
          .style('left', (event.pageX + 10) + 'px');

        d3.select(event.target)
          .attr('opacity', 1)
          .attr('stroke-width', 2);
      })
      .on('mousemove', (event) => {
        tooltipSelection
          .style('top', (event.pageY - 10) + 'px')
          .style('left', (event.pageX + 10) + 'px');
      })
      .on('mouseout', (event) => {
        tooltipSelection.style('visibility', 'hidden');
        d3.select(event.target)
          .attr('opacity', 0.8)
          .attr('stroke-width', 1);
      });
  }, [worldData, tradePartners]);

  // Fetch world map data once
  useEffect(() => {
    if (worldData) return;
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(response => response.json())
      .then(data => {
        setWorldData(data);
      })
      .catch(error => {
        console.error('Error loading world map:', error);
      });
  }, [worldData]);

  // Debounced resize
  useDebouncedResize(() => {
    renderChart();
  }, 250);

   // Render when worldData is ready
   useEffect(() => {
     if (worldData) {
       renderChart();
     }
     return () => {
       if (tooltipRef.current) {
         tooltipRef.current.remove();
         tooltipRef.current = null;
       }
     };
    }, [renderChart, worldData]);

  // Compute aria-label
  const ariaLabel = useMemo(() => {
    return 'World map choropleth showing trade balances for India across partner countries';
  }, []);

    return (
      <div>
        <div ref={containerRef} style={{ width, height }} role="img" aria-label={ariaLabel}>
          <svg ref={chartRef} style={{ width: '100%', height: '100%' }} />
        </div>
        {/* Visually hidden data table for screen readers */}
        <div className="sr-only" aria-live="polite">
          <table>
            <caption>Trade partners and volume (Billion USD)</caption>
            <thead>
              <tr>
                <th>Country</th>
                <th>Trade Value (B USD)</th>
              </tr>
            </thead>
            <tbody>
              {tradePartners.map(partner => (
                <tr key={partner.id}>
                  <td>{partner.name}</td>
                  <td>{partner.value.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
};

export default V11TradeMapChart;
