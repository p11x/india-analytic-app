import React, { useMemo } from 'react';
import { ChartEmpty } from '../ui/ChartEmpty';

// Props interface for V17TimelineChart component
export interface V17TimelineChartProps {
  /**
   * Timeline events data with date and description
   */
  events: Array<{
    year: number;
    title: string;
    description: string;
    category?: 'economic' | 'policy' | 'milestone' | 'reform';
  }>;
  /**
   * Title to display above the timeline
   */
  title?: string;
  /**
   * Additional CSS class name
   */
  className?: string;
}

/**
 * V17TimelineChart - Timeline/event strip for major India economic milestones using HTML/CSS
 *
 * @example
 * <V17TimelineChart
 *   events={[
 *     { year: 1991, title: 'Economic Liberalization', description: 'Historic reforms opened up Indian economy', category: 'reform' },
 *     { year: 2016, title: 'GST Implementation', description: 'Goods and Services Tax unified indirect taxes', category: 'policy' },
 *     { year: 2020, title: 'Atmanirbhar Bharat', description: 'Self-reliant India initiative launched', category: 'economic' },
 *   ]}
 *   title="Key Economic Milestones in India"
 * />
 */

// Category colors - constant outside component
const categoryColors: Record<string, string> = {
  economic: '#3b82f6',
  policy: '#f59e0b',
  milestone: '#8b5cf6',
  reform: '#ef4444',
};

const V17TimelineChart: React.FC<V17TimelineChartProps> = React.memo(({
  events,
  title = 'Key Economic Milestones in India',
  className = '',
}) => {
  if (!events?.length) {
    return <ChartEmpty message="No data available" />;
  }

   // Memoize sorted events to avoid redundant sorting on every render
   const sortedEvents = useMemo(() => {
     return [...events].sort((a, b) => a.year - b.year);
   }, [events]);

   // Compute aria-label for accessibility
   const ariaLabel = useMemo(() => {
     if (!events.length) return 'No timeline events';
     const start = sortedEvents[0]?.year;
     const end = sortedEvents[sortedEvents.length - 1]?.year;
     const count = events.length;
     return `Timeline of ${count} key economic milestones for India from ${start} to ${end}`;
   }, [events, sortedEvents]);

    return (
      <div>
        <div
          className={`v17-timeline-chart ${className}`}
          style={{
            width: '100%',
            padding: '24px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          }}
          role="img"
          aria-label={ariaLabel}
        >
          {title && (
            <h3
              style={{
                textAlign: 'center',
                marginBottom: '32px',
                fontSize: '18px',
                fontWeight: 600,
                color: 'var(--text-primary, #1f2937)',
              }}
            >
              {title}
            </h3>
          )}
          <div
            style={{
              position: 'relative',
              maxWidth: '1200px',
              margin: '0 auto',
            }}
          >
            {/* Central timeline line */}
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: 0,
                bottom: 0,
                width: '2px',
                background: 'linear-gradient(to bottom, var(--primary, #3b82f6), var(--secondary, #8b5cf6))',
                transform: 'translateX(-50%)',
              }}
            />
            {/* Timeline events */}
            {sortedEvents.map((event, index) => {
              const isLeft = index % 2 === 0;
              const color = categoryColors[event.category || 'milestone'];
              return (
                <div
                  key={event.year}
                  style={{
                    display: 'flex',
                    justifyContent: isLeft ? 'flex-start' : 'flex-end',
                    marginBottom: '48px',
                    position: 'relative',
                  }}
                >
                  {/* Event card */}
                  <div
                    style={{
                      width: '45%',
                      padding: '16px',
                      backgroundColor: 'var(--card-bg, #ffffff)',
                      border: `1px solid var(--border-color, #e5e7eb)`,
                      borderRadius: '8px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.12)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.08)';
                    }}
                  >
                    {/* Event year badge */}
                    <div
                      style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        backgroundColor: color,
                        color: '#ffffff',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        marginBottom: '8px',
                      }}
                    >
                      {event.year}
                    </div>
                    {/* Event title */}
                    <h4
                      style={{
                        margin: '0 0 8px 0',
                        fontSize: '16px',
                        fontWeight: 600,
                        color: 'var(--text-primary, #1f2937)',
                      }}
                    >
                      {event.title}
                    </h4>
                    {/* Event description */}
                    <p
                      style={{
                        margin: 0,
                        fontSize: '14px',
                        lineHeight: 1.5,
                        color: 'var(--text-secondary, #6b7280)',
                      }}
                    >
                      {event.description}
                    </p>
                    {/* Category tag */}
                    {event.category && (
                      <div
                        style={{
                          display: 'inline-block',
                          marginTop: '8px',
                          padding: '2px 8px',
                          backgroundColor: `${color}20`,
                          color: color,
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 500,
                          textTransform: 'capitalize',
                        }}
                      >
                        {event.category}
                      </div>
                    )}
                  </div>
                  {/* Timeline dot connector */}
                  <div
                    style={{
                      position: 'absolute',
                      [isLeft ? 'right' as const : 'left' as const]: 'calc(50% - 5px)',
                      top: '24px',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      backgroundColor: color,
                      border: '2px solid var(--card-bg, #ffffff)',
                      boxShadow: `0 0 0 2px ${color}`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
        {/* Visually hidden data table for screen readers */}
        <div className="sr-only" aria-live="polite">
          <table>
            <caption>Key economic milestones timeline</caption>
            <thead>
              <tr>
                <th>Year</th>
                <th>Title</th>
                <th>Description</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {sortedEvents.map(event => (
                <tr key={event.year}>
                  <td>{event.year}</td>
                  <td>{event.title}</td>
                  <td>{event.description}</td>
                  <td>{event.category || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  });

export default V17TimelineChart;
