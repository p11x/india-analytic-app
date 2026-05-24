import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import { useDebouncedResize } from '../../hooks/useDebouncedResize';
import { ChartEmpty } from '../ui/ChartEmpty';

// Bubble data point shape for Gapminder chart
interface BubbleData {
  name: string;
  gdpPerCapita: number;
  hdi: number;
  population: number;
  region: string;
}

// Props interface for V6GapminderScatterChart component
export interface V6GapminderScatterChartProps {
  /**
   * Data points for the scatter plot grouped by year
   */
  data?: Array<{
    /** Year of the data point */
    year: number;
    /** Array of country data for this year */
    countries: Array<{
      /** Country name */
      name: string;
      /** GDP per capita in USD */
      gdpPerCapita: number;
      /** HDI (Human Development Index) value between 0 and 1 */
      hdi: number;
      /** Population for bubble size */
      population: number;
      /** Region or category for color coding */
      region: string;
    }>;
  }> | null;
  /**
   * Chart title
   */
  title?: string;
  /**
   * X-axis label
   */
  xAxisLabel?: string;
  /**
   * Y-axis label
   */
  yAxisLabel?: string;
  /**
   * Height of the chart container in pixels
   */
  height?: number;
  /**
   * Color scale for regions
   */
  colorScale?: d3.ScaleOrdinal<string, string>;
  /**
   * Whether to show the time scrubber (year slider)
   */
  showTimeScrubber?: boolean;
  /**
   * Additional CSS class name
   */
  className?: string;
}

/**
 * V6GapminderScatterChart - Scatter plot for GDP per Capita vs HDI with animated time scrubber using D3.js
 *
 * @example
 * <V6GapminderScatterChart
 *   data={[
 *     {
 *       year: 2026,
 *       countries: [
 *         { name: 'India', gdpPerCapita: 2500, hdi: 0.68, population: 1400000000, region: 'Asia' },
 *         { name: 'China', gdpPerCapita: 12000, hdi: 0.78, population: 1410000000, region: 'Asia' },
 *         { name: 'USA', gdpPerCapita: 70000, hdi: 0.92, population: 335000000, region: 'North America' },
 *       ]
 *     },
 *   ]}
 *   title="GDP per Capita vs HDI (Gapminder Style)"
 *   xAxisLabel="GDP per Capita (USD)"
 *   yAxisLabel="Human Development Index (HDI)"
 * />
 */
const V6GapminderScatterChart: React.FC<V6GapminderScatterChartProps> = ({
  data = [],
  title = 'GDP per Capita vs HDI',
  xAxisLabel = 'GDP per Capita (USD)',
  yAxisLabel = 'Human Development Index (HDI)',
  height = 500,
  colorScale = d3.scaleOrdinal(d3.schemeCategory10),
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<any>(null);
  const [currentYearIndex, setCurrentYearIndex] = useState(0);

  // Guard: don't render if data is not ready or empty
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground" style={{ minHeight: height }}>
        <p>No data available</p>
      </div>
    );
  }

   // Memoize derived data metrics
   const dataMetrics = useMemo(() => {
     // Safe extraction with defaults
     const safeData = Array.isArray(data) ? data : [];
     const years = safeData.map(d => d?.year ?? 0).filter(year => year > 0).sort((a, b) => a - b);
     const allRegions = Array.from(new Set(safeData.flatMap(d => (d?.countries ?? []).map(c => c?.region ?? 'Unknown').filter(Boolean))));
     const allGdpValues = safeData.flatMap(d => (d?.countries ?? []).map(c => c?.gdpPerCapita ?? 0).filter(v => v > 0));
     const allHdiValues = safeData.flatMap(d => (d?.countries ?? []).map(c => c?.hdi ?? 0).filter(v => v > 0));
     const allPopulations = safeData.flatMap(d => (d?.countries ?? []).map(c => c?.population ?? 0).filter(v => v > 0));

     return {
       years,
       allRegions,
       allGdpValues,
       allHdiValues,
       allPopulations,
       minGdp: allGdpValues.length ? Math.min(...allGdpValues) : 1,
       maxGdp: allGdpValues.length ? Math.max(...allGdpValues) : 1000,
       minHdi: allHdiValues.length ? Math.min(...allHdiValues) : 0,
       maxHdi: allHdiValues.length ? Math.max(...allHdiValues) : 1,
       maxPopulation: allPopulations.length ? Math.max(...allPopulations) : 1000000,
     };
   }, [data]);

  const { years, allRegions, minGdp, maxGdp, minHdi, maxHdi, maxPopulation } = dataMetrics;

  // Memoize current year data
  const currentYearData = useMemo(() => {
    const yearData = data[currentYearIndex];
    return (yearData?.countries ?? []) as Array<{
      name: string;
      gdpPerCapita: number;
      hdi: number;
      population: number;
      region: string;
    }>;
  }, [data, currentYearIndex]);

  // Initialize and update chart
  const drawChart = useCallback(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    if (!container) return;

    // Clear previous content
    svg.selectAll('*').remove();

    // Get container dimensions
    const containerRect = container.getBoundingClientRect();
    const margin = { top: 60, right: 80, bottom: 70, left: 80 };
    const width = Math.max(containerRect.width - margin.left - margin.right, 400);
    const chartHeight = Math.max(height - margin.top - margin.bottom, 200);

    // Create scales
    const xScale = d3.scaleLog()
      .domain([Math.max(minGdp * 0.5, 1), maxGdp * 1.2])
      .range([0, width])
      .nice();

    const yScale = d3.scaleLinear()
      .domain([Math.max(minHdi - 0.05, 0), Math.min(maxHdi + 0.05, 1)])
      .range([chartHeight, 0])
      .nice();

    const radiusScale = d3.scaleSqrt()
      .domain([0, maxPopulation])
      .range([4, 40]);

    // Create main group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Add title
    svg.append('text')
      .attr('x', margin.left + width / 2)
      .attr('y', 30)
      .attr('text-anchor', 'middle')
      .style('font-size', '18px')
      .style('font-weight', '600')
      .style('fill', 'var(--text-primary)')
      .text(title);

    // Add year display
    svg.append('text')
      .attr('x', margin.left + width / 2)
      .attr('y', 52)
      .attr('text-anchor', 'middle')
      .style('font-size', '28px')
      .style('font-weight', 'bold')
      .style('fill', 'var(--text-primary)')
      .text(years[currentYearIndex]);

    // Draw grid lines
    g.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(xScale)
        .tickSize(-chartHeight)
        .tickFormat(() => '')
        .tickSizeOuter(0)
      )
      .selectAll('line')
      .attr('stroke', 'var(--border-color, #e2e8f0)')
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', 0.5);

    g.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScale)
        .tickSize(-width)
        .tickFormat(() => '')
        .tickSizeOuter(0)
      )
      .selectAll('line')
      .attr('stroke', 'var(--border-color, #e2e8f0)')
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', 0.5);

    // X-axis
    g.append('g')
      .attr('transform', `translate(0, ${chartHeight})`)
      .call(d3.axisBottom(xScale)
        .ticks(5)
        .tickFormat((d) => `$${d3.format(',')(d)}`)
      )
      .selectAll('text')
      .style('fill', 'var(--text-secondary)')
      .style('font-size', '12px');

    // X-axis label
    g.append('text')
      .attr('x', width / 2)
      .attr('y', chartHeight + 45)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', 'var(--text-secondary)')
      .text(xAxisLabel);

    // Y-axis
    g.append('g')
      .call(d3.axisLeft(yScale)
        .ticks(5)
        .tickFormat((d) => (d as number).toFixed(2))
      )
      .selectAll('text')
      .style('fill', 'var(--text-secondary)')
      .style('font-size', '12px');

    // Y-axis label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -chartHeight / 2)
      .attr('y', -50)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', 'var(--text-secondary)')
      .text(yAxisLabel);

    // Create color scale with domain
    const colors = colorScale.domain(allRegions);

// Create bubble selection
      const bubbles = g.selectAll<SVGCircleElement, BubbleData>('circle')
        .data(currentYearData, (d: BubbleData) => d.name);

// Add new bubbles with animation
      bubbles.enter()
        .append('circle')
        .attr('cx', (d: BubbleData) => xScale(d.gdpPerCapita))
        .attr('cy', (d: BubbleData) => yScale(d.hdi))
        .attr('r', 0)
        .attr('fill', (d: BubbleData) => colors(d.region))
        .attr('opacity', 0.75)
        .attr('stroke', '#fff')
        .attr('stroke-width', 1.5)
         .on('mouseover', function (this: SVGCircleElement, _event: MouseEvent, d: BubbleData) {
           d3.select(this)
             .attr('stroke', '#000')
             .attr('stroke-width', 2.5)
             .attr('opacity', 0.95);
         })
         .on('mouseout', (_event: MouseEvent, _d: BubbleData) => {
           tooltipSelection.style('opacity', 0);
         })
        .transition()
       .duration(800)
       .attr('r', (d: BubbleData) => radiusScale(d.population))
       .attr('cx', (d: BubbleData) => xScale(d.gdpPerCapita))
       .attr('cy', (d: BubbleData) => yScale(d.hdi));

     // Update existing bubbles
     bubbles
       .transition()
       .duration(1000)
       .attr('cx', (d: BubbleData) => xScale(d.gdpPerCapita))
       .attr('cy', (d: BubbleData) => yScale(d.hdi))
       .attr('r', (d: BubbleData) => radiusScale(d.population))
       .attr('fill', (d: BubbleData) => colors(d.region));

    // Remove old bubbles
    bubbles.exit()
      .transition()
      .duration(500)
      .attr('r', 0)
      .remove();

    // Add tooltips - store reference for cleanup
    let tooltipSelection: any;
    if (tooltipRef.current) {
      tooltipRef.current.remove();
    }
    const tooltip = d3.select('body').selectAll('.gapminder-tooltip').data([null]);
    const tooltipEnter = tooltip.enter()
      .append('div')
      .attr('class', 'gapminder-tooltip')
      .style('position', 'absolute')
      .style('padding', '10px')
      .style('background', 'var(--tooltip-bg, rgba(30, 30, 30, 0.95))')
      .style('border', '1px solid var(--border-color, #e2e8f0)')
      .style('border-radius', '6px')
      .style('color', 'var(--text-primary)')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('z-index', '100')
      .style('opacity', 0);
    tooltipSelection = tooltipEnter.merge(tooltip as any);
    tooltipRef.current = tooltipSelection as d3.Selection<HTMLDivElement, unknown, null, undefined>;

      g.selectAll<SVGCircleElement, BubbleData>('circle')
        .on('mouseover', function (event: MouseEvent, d: BubbleData) {
          tooltipSelection
            .style('opacity', 1)
            .html(`
             <div style="font-weight: 600; margin-bottom: 4px; font-size: 14px;">${d.name}</div>
             <div>Region: <strong>${d.region}</strong></div>
             <div>GDP per Capita: <strong>$${d3.format(',')(d.gdpPerCapita)}</strong></div>
             <div>HDI: <strong>${d.hdi.toFixed(3)}</strong></div>
             <div>Population: <strong>${d3.format('.2s')(d.population)}</strong></div>
           `)
           .style('left', (event.pageX + 12) + 'px')
           .style('top', (event.pageY - 8) + 'px');
       })
       .on('mousemove', function (event) {
         tooltipSelection
           .style('left', (event.pageX + 12) + 'px')
           .style('top', (event.pageY - 8) + 'px');
       })
       .on('mouseout', function (event: MouseEvent, d: BubbleData) {
         tooltipSelection.style('opacity', 0);
       });

    // Add legend
    const legendGroup = g.append('g')
      .attr('transform', `translate(${width - 180}, 10)`);

    legendGroup.append('rect')
      .attr('width', 170)
      .attr('height', allRegions.length * 22 + 10)
      .attr('fill', 'rgba(255, 255, 255, 0.1)')
      .attr('stroke', 'var(--border-color, #e2e8f0)')
      .attr('rx', 6);

    legendGroup.selectAll('rect.legend-color')
      .data(allRegions)
      .enter()
      .append('rect')
      .attr('class', 'legend-color')
      .attr('x', 10)
      .attr('y', (d, i) => 15 + i * 22)
      .attr('width', 14)
      .attr('height', 14)
      .attr('rx', 3)
      .attr('fill', (d) => colors(d));

    legendGroup.selectAll('text.legend-text')
      .data(allRegions)
      .enter()
      .append('text')
      .attr('class', 'legend-text')
      .attr('x', 30)
      .attr('y', (d, i) => 26 + i * 22)
      .style('font-size', '11px')
      .style('fill', 'var(--text-secondary)')
      .text((d) => d);
  }, [data, currentYearIndex, title, xAxisLabel, yAxisLabel, height, colorScale, years, allRegions, minGdp, maxGdp, minHdi, maxHdi, maxPopulation, currentYearData]);

  // Use debounced resize instead of raw window event
  useDebouncedResize(() => {
    drawChart();
  }, 250);

  // Draw chart on mount and update
  useEffect(() => {
    drawChart();
  }, [drawChart]);

  // Cleanup: dispose tooltip and any D3 event handlers
  useEffect(() => {
    return () => {
      if (tooltipRef.current) {
        tooltipRef.current.remove();
        tooltipRef.current = null;
      }
    };
   }, []);

   // Compute descriptive aria-label
   const ariaLabel = useMemo(() => {
      const regionList = allRegions.join(', ');
      const yr = years.length >= 2 ? `${years[0]}–${years[years.length - 1]}` : years[0]?.toString() || '';
      return `Bubble chart showing GDP per capita vs Human Development Index with bubble size representing population for ${regionList} from ${yr}`;
    }, [allRegions, years]);

    return (
      <div>
        <div className={`v6-gapminder-scatter-chart ${className}`} role="img" aria-label={ariaLabel}>
          <div ref={containerRef} style={{ width: '100%' }}>
            <svg
              ref={svgRef}
              width="100%"
              height={height}
              style={{ display: 'block' }}
            />
          </div>
        </div>
        {/* Visually hidden data table for screen readers */}
         <div className="sr-only" aria-live="polite">
           <table>
             <caption>GDP per capita vs HDI by country and year</caption>
             <thead>
               <tr>
                 <th>Year</th>
                 <th>Country</th>
                 <th>Region</th>
                 <th>GDP per Capita (USD)</th>
                 <th>HDI</th>
                 <th>Population</th>
               </tr>
             </thead>
             <tbody>
               {data.map(d => (
                 <React.Fragment key={d?.year ?? 0}>
                   {(d?.countries ?? []).map(c => (
                     <tr key={`${d?.year ?? 0}-${c?.name ?? ''}`}>
                       <td>{d?.year ?? 0}</td>
                       <td>{c?.name ?? 'Unknown'}</td>
                       <td>{c?.region ?? 'Unknown'}</td>
                       <td>${(c?.gdpPerCapita ?? 0).toLocaleString()}</td>
                       <td>{(c?.hdi ?? 0).toFixed(3)}</td>
                       <td>{(c?.population ?? 0).toLocaleString()}</td>
                     </tr>
                   ))}
                 </React.Fragment>
               ))}
             </tbody>
           </table>
         </div>
      </div>
    );
 };

 export default V6GapminderScatterChart;
