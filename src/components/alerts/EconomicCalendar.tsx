import React, { useState, useMemo } from 'react';
import { Calendar, Bell, BellOff, TrendingUp, Landmark, Receipt, BarChart3 } from 'lucide-react';
import { getCountdown, areNotificationsEnabled, scheduleReleaseNotifications, EconomicRelease } from '../../utils/notificationScheduler';

// Economic releases for India (next 12 months from April 2026)
export const ECONOMIC_RELEASES: EconomicRelease[] = [
  { id: 'rbi-apr', title: 'RBI Monetary Policy (April)', date: '2026-05-10T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'gdp-q4-fy26', title: 'GDP Q4 FY26 (Final)', date: '2026-05-31T17:00:00', importance: 'critical', indicatorId: 'gdpGrowthRate', countryCode: 'IND' },
  { id: 'cpi-apr', title: 'CPI Inflation April 2026', date: '2026-06-12T17:00:00', importance: 'high', indicatorId: 'inflationRate', countryCode: 'IND' },
  { id: 'rbi-jun', title: 'RBI Monetary Policy (June)', date: '2026-06-10T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'fdi-q1', title: 'FDI Inflow Q1 FY27', date: '2026-06-20T18:00:00', importance: 'medium', indicatorId: 'fdiInflow', countryCode: 'IND' },
  { id: 'trade-may', title: 'Foreign Trade Statistics May', date: '2026-06-30T17:00:00', importance: 'medium', indicatorId: 'tradeBalance', countryCode: 'IND' },
  { id: 'union-budget', title: 'Union Budget 2026-27', date: '2026-07-01T11:00:00', importance: 'critical', indicatorId: 'fiscalDeficit', countryCode: 'IND' },
  { id: 'rbi-aug', title: 'RBI Monetary Policy (August)', date: '2026-08-08T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'gdp-q1-fy27', title: 'GDP Q1 FY27 (Advance)', date: '2026-08-31T17:00:00', importance: 'critical', indicatorId: 'gdpGrowthRate', countryCode: 'IND' },
  { id: 'cpi-jul', title: 'CPI Inflation July 2026', date: '2026-09-12T17:00:00', importance: 'high', indicatorId: 'inflationRate', countryCode: 'IND' },
  { id: 'rbi-oct', title: 'RBI Monetary Policy (October)', date: '2026-10-10T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'fdi-q2', title: 'FDI Inflow Q2 FY27', date: '2026-10-15T18:00:00', importance: 'medium', indicatorId: 'fdiInflow', countryCode: 'IND' },
  { id: 'cpi-oct', title: 'CPI Inflation October 2026', date: '2026-11-12T17:00:00', importance: 'high', indicatorId: 'inflationRate', countryCode: 'IND' },
  { id: 'rbi-dec', title: 'RBI Monetary Policy (December)', date: '2026-12-10T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'gdp-q2-fy27', title: 'GDP Q2 FY27 (Advance)', date: '2026-11-30T17:00:00', importance: 'critical', indicatorId: 'gdpGrowthRate', countryCode: 'IND' },
  { id: 'trade-q3', title: 'Foreign Trade Statistics Q3', date: '2026-12-20T18:00:00', importance: 'medium', indicatorId: 'tradeBalance', countryCode: 'IND' },
  { id: 'cpi-dec', title: 'CPI Inflation December 2026', date: '2027-01-12T17:00:00', importance: 'high', indicatorId: 'inflationRate', countryCode: 'IND' },
  { id: 'rbi-feb', title: 'RBI Monetary Policy (February)', date: '2027-02-10T10:30:00', importance: 'critical', indicatorId: 'repoRate', countryCode: 'IND' },
  { id: 'gdp-q3-fy27', title: 'GDP Q3 FY27 (Advance)', date: '2027-02-28T17:00:00', importance: 'critical', indicatorId: 'gdpGrowthRate', countryCode: 'IND' },
  { id: 'fdi-q3', title: 'FDI Inflow Q3 FY27', date: '2027-01-15T18:00:00', importance: 'medium', indicatorId: 'fdiInflow', countryCode: 'IND' },
  { id: 'union-budget-preview', title: 'Pre-Budget Survey', date: '2027-01-28T14:00:00', importance: 'high', indicatorId: 'fiscalDeficit', countryCode: 'IND' },
  { id: 'cpi-feb', title: 'CPI Inflation February 2027', date: '2027-03-12T17:00:00', importance: 'high', indicatorId: 'inflationRate', countryCode: 'IND' },
];

const getImportanceColor = (importance: string): string => {
  switch (importance) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-blue-500';
    default: return 'bg-gray-500';
  }
};

const getImportanceIcon = (importance: string): React.ReactNode => {
  switch (importance) {
    case 'critical': return <Landmark className="w-4 h-4" />;
    case 'high': return <BarChart3 className="w-4 h-4" />;
    case 'medium': return <Receipt className="w-4 h-4" />;
    case 'low': return <TrendingUp className="w-4 h-4" />;
    default: return <Calendar className="w-4 h-4" />;
  }
};

interface EconomicCalendarProps {
  releases?: EconomicRelease[];
  onToggleNotification?: (id: string, enabled: boolean) => void;
  enabledReleases?: Set<string>;
}

export const EconomicCalendar: React.FC<EconomicCalendarProps> = ({
  releases = ECONOMIC_RELEASES,
  onToggleNotification,
  enabledReleases = new Set(),
}) => {
  const [notificationEnabled, setNotificationEnabled] = useState(areNotificationsEnabled());
  const sortedReleases = useMemo(() => {
    return [...releases].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [releases]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const pastReleases = sortedReleases.filter(r => new Date(r.date) < today);
  const upcomingReleases = sortedReleases.filter(r => new Date(r.date) >= today);

  const handleNotificationToggle = () => {
    if (!notificationEnabled) {
      requestNotificationPermission().then((permission) => {
        setNotificationEnabled(permission === 'granted');
        if (permission === 'granted') {
          scheduleReleaseNotifications(releases);
        }
      });
    } else {
      setNotificationEnabled(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-5 h-5 text-[var(--accent-cyan)]" />
          <h3 className="text-lg font-semibold">Economic Calendar</h3>
        </div>
        <button
          onClick={handleNotificationToggle}
          className={`flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
            notificationEnabled
              ? 'bg-[var(--accent-green)]/20 text-[var(--accent-green)]'
              : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
          }`}
        >
          {notificationEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          {notificationEnabled ? 'Notifications On' : 'Enable Notifications'}
        </button>
      </div>

      {/* Today's Releases */}
      {upcomingReleases.length > 0 && (
        <div className="p-4 border-b border-[var(--border-subtle)]">
          <h4 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide mb-3">
            Upcoming Releases
          </h4>
          <div className="space-y-3">
            {upcomingReleases.slice(0, 5).map((release) => (
              <ReleaseItem
                key={release.id}
                release={release}
                onToggleNotification={onToggleNotification}
                enabledReleases={enabledReleases}
              />
            ))}
          </div>
        </div>
      )}

      {/* Past Releases */}
      {pastReleases.length > 0 && (
        <div className="p-4 border-b border-[var(--border-subtle)] opacity-50">
          <h4 className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wide mb-3">
            Recent Releases
          </h4>
          <div className="space-y-3">
            {pastReleases.slice(-3).map((release) => (
              <ReleaseItem
                key={release.id}
                release={release}
                onToggleNotification={onToggleNotification}
                enabledReleases={enabledReleases}
              />
            ))}
          </div>
        </div>
      )}

      {/* Countdown to next */}
      {upcomingReleases.length > 0 && (
        <div className="mt-auto p-4 bg-[var(--bg-card)] border-t border-[var(--border-subtle)]">
          <div className="text-sm text-[var(--text-secondary)]">
            Next: <span className="font-semibold text-[var(--text-primary)]">{upcomingReleases[0].title}</span>
          </div>
          <div className="text-lg font-mono font-bold text-[var(--accent-cyan)]">
            {getCountdown(new Date(upcomingReleases[0].date))}
          </div>
        </div>
      )}
    </div>
  );
};

interface ReleaseItemProps {
  release: EconomicRelease;
  onToggleNotification?: (id: string, enabled: boolean) => void;
  enabledReleases: Set<string>;
}

const ReleaseItem: React.FC<ReleaseItemProps> = ({ release, onToggleNotification, enabledReleases }) => {
  const date = new Date(release.date);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  const isEnabled = enabledReleases.has(release.id);

  return (
    <div className="flex items-start justify-between gap-3 group">
      <div className="flex items-start gap-2 min-w-0">
        <div className={`${getImportanceColor(release.importance)} p-1.5 rounded mt-0.5`}>
          {getImportanceIcon(release.importance)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate" title={release.title}>
            {release.title}
          </p>
          <p className="text-xs text-[var(--text-muted)]">{formattedDate}</p>
        </div>
      </div>
      {onToggleNotification && (
        <button
          onClick={() => onToggleNotification(release.id, !isEnabled)}
          className={`p-1 rounded transition-colors flex-shrink-0 ${
            isEnabled
              ? 'text-[var(--accent-cyan)]'
              : 'text-[var(--text-muted)] opacity-0 group-hover:opacity-100'
          }`}
          title={isEnabled ? 'Notifications on' : 'Notifications off'}
        >
          {isEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
        </button>
      )}
    </div>
  );
};

// Polyfill for requestNotificationPermission (browser API)
async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }
  return await Notification.requestPermission();
}
