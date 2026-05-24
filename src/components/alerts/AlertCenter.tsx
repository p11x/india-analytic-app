import React, { useState, useEffect, useMemo } from 'react';
import { X, Bell, ListChecks, BarChart2, Plus } from 'lucide-react';
import { useAlertStore, type TriggeredAlert, type Threshold } from '../../store/useAlertStore';
import { useLiveDataStore } from '../../store/useLiveDataStore';
import { AlertCard } from './AlertCard';
import { AddThresholdModal } from './AddThresholdModal';
import { EconomicCalendar } from './EconomicCalendar';
import { ECONOMIC_RELEASES } from './EconomicCalendar';
import { scheduleReleaseNotifications } from '../../utils/notificationScheduler';

interface AlertCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabId = 'watchlist' | 'feed' | 'releases';

export const AlertCenter: React.FC<AlertCenterProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabId>('watchlist');
  const [showAddForm, setShowAddForm] = useState(false);
  const [alertFilter, setAlertFilter] = useState<'all' | 'active' | 'acknowledged' | 'dismissed'>('all');

  const { thresholds, activeAlerts, dismissedAlerts, acknowledgedAlerts, acknowledgeAlert, dismissAlert, snoozeAlert, markAllRead } = useAlertStore();
  const { liveValues, tickCount } = useLiveDataStore();

  // Check thresholds on every tick (triggered by live feed)
  useEffect(() => {
    useAlertStore.getState().checkThresholds(liveValues, new Date());
  }, [tickCount, liveValues]);

  // Schedule notifications on mount
  useEffect(() => {
    if (isOpen && activeTab === 'releases') {
      scheduleReleaseNotifications(ECONOMIC_RELEASES);
    }
  }, [isOpen, activeTab]);

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    switch (alertFilter) {
      case 'active':
        return activeAlerts.filter((a: TriggeredAlert) => a.status === 'active');
      case 'acknowledged':
        return [...acknowledgedAlerts, ...activeAlerts.filter((a: TriggeredAlert) => a.status === 'acknowledged')];
      case 'dismissed':
        return [...dismissedAlerts, ...activeAlerts.filter((a: TriggeredAlert) => a.status === 'dismissed')];
      default:
        return [
          ...activeAlerts,
          ...dismissedAlerts.slice(0, 10),
          ...acknowledgedAlerts.slice(0, 10),
        ];
    }
  }, [activeAlerts, dismissedAlerts, acknowledgedAlerts, alertFilter]);

  const sortedThresholds = useMemo(() => {
    return [...thresholds].sort((a, b) => {
      // Enabled thresholds first
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      // Then by indicator name
      return a.indicatorId.localeCompare(b.indicatorId);
    });
  }, [thresholds]);

  const handleSaved = () => {
    // Could show toast here
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'watchlist', label: 'WATCHLIST', icon: <ListChecks className="w-4 h-4" /> },
    { id: 'feed', label: 'ALERTS FEED', icon: <Bell className="w-4 h-4" />, count: activeAlerts.length },
    { id: 'releases', label: 'SCHEDULED RELEASES', icon: <BarChart2 className="w-4 h-4" /> },
  ];

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-[380px] bg-[var(--bg-card)] border-l border-[var(--border-subtle)] shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[var(--accent-cyan)]" />
            <h2 className="text-lg font-semibold">Alert Center</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(true)}
              className="p-2 rounded-lg bg-[var(--accent-purple)] text-white hover:opacity-90 transition-opacity"
              title="Add Alert"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[var(--border-subtle)]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm transition-colors relative ${
                activeTab === tab.id
                  ? 'text-[var(--accent-cyan)] border-b-2 border-[var(--accent-cyan)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.icon}
              <span className="font-medium">{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="px-1.5 py-0.5 text-xs bg-[var(--accent-red)] text-white rounded-full min-w-[1.25rem] text-center">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'watchlist' && (
            <WatchlistTab
              thresholds={sortedThresholds}
              onToggle={useAlertStore.getState().toggleThresholdEnabled}
              onAdd={() => setShowAddForm(true)}
            />
          )}
          {activeTab === 'feed' && (
            <FeedTab
              alerts={filteredAlerts}
              filter={alertFilter}
              onFilterChange={setAlertFilter}
              onAcknowledge={acknowledgeAlert}
              onDismiss={dismissAlert}
              onSnooze={snoozeAlert}
              onMarkAllRead={markAllRead}
            />
          )}
          {activeTab === 'releases' && (
            <ReleasesTab
              releases={ECONOMIC_RELEASES}
            />
          )}
        </div>
      </div>

      {/* Add Threshold Modal */}
      {showAddForm && (
        <AddThresholdModal
          isOpen={showAddForm}
          onClose={() => setShowAddForm(false)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
};

// ============================================================================
// Tab Components (inline for simplicity, could be extracted)
// ============================================================================

interface WatchlistTabProps {
  thresholds: Threshold[];
  onToggle: (id: string) => void;
  onAdd: () => void;
}

const WatchlistTab: React.FC<WatchlistTabProps> = ({ thresholds, onToggle, onAdd }) => {
  return (
    <div className="p-4 space-y-3">
      {thresholds.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-muted)]">
          <ListChecks className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No thresholds configured</p>
          <button
            onClick={onAdd}
            className="mt-3 px-4 py-2 bg-[var(--accent-purple)] text-white rounded-lg text-sm hover:opacity-90"
          >
            Add Your First Alert
          </button>
        </div>
      ) : (
        <>
          {thresholds.map((threshold) => (
            <ThresholdItem key={threshold.id} threshold={threshold} onToggle={onToggle} />
          ))}
          <button
            onClick={onAdd}
            className="w-full mt-4 p-3 border-2 border-dashed border-[var(--border-subtle)] rounded-lg flex items-center justify-center gap-2 text-[var(--text-secondary)] hover:border-[var(--accent-purple)] hover:text-[var(--accent-purple)] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Threshold
          </button>
        </>
      )}
    </div>
  );
};

const ThresholdItem: React.FC<{
  threshold: {
    id: string;
    indicatorId: string;
    countryCode: string;
    operator: string;
    value: number;
    severity: string;
    enabled: boolean;
  };
  onToggle: (id: string) => void;
}> = ({ threshold, onToggle }) => {
  return (
    <div className={`p-3 rounded-lg border ${
      threshold.enabled
        ? 'bg-[var(--bg-card)] border-[var(--border-subtle)]'
        : 'bg-[var(--bg-base)] border-[var(--border-subtle)] opacity-60'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium truncate">{threshold.indicatorId.replace(/([A-Z])/g, ' $1').trim()}</span>
            <SeverityBadge severity={threshold.severity as 'info' | 'warning' | 'critical'} />
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            {threshold.countryCode} · {threshold.operator} {threshold.value}
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={threshold.enabled}
            onChange={() => onToggle(threshold.id)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-full peer peer-checked:bg-[var(--accent-purple)] peer-checked:border-[var(--accent-purple)] transition-colors"></div>
          <div className="absolute left-1 top-1 w-3 h-3 bg-white rounded-full shadow transform peer-checked:translate-x-4 transition-transform"></div>
        </label>
      </div>
    </div>
  );
};

const SeverityBadge: React.FC<{ severity: string }> = ({ severity }) => {
  const colors: Record<string, string> = {
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
    critical: 'bg-red-500',
  };
  return (
    <span className={`px-1.5 py-0.5 text-xs text-white rounded uppercase ${colors[severity] || colors.info}`}>
      {severity}
    </span>
  );
};

interface FeedTabProps {
  alerts: TriggeredAlert[];
  filter: string;
  onFilterChange: (f: 'all' | 'active' | 'acknowledged' | 'dismissed') => void;
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  onSnooze: (id: string, hours: number) => void;
  onMarkAllRead: () => void;
}

const FeedTab: React.FC<FeedTabProps> = ({
  alerts,
  filter,
  onFilterChange,
  onAcknowledge,
  onDismiss,
  onSnooze,
  onMarkAllRead,
}) => {
  return (
    <div className="p-4 space-y-4">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {(['all', 'active', 'acknowledged', 'dismissed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => onFilterChange(f)}
              className={`px-3 py-1 text-xs rounded-full capitalize transition-colors ${
                filter === f
                  ? 'bg-[var(--accent-purple)] text-white'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        {alerts.length > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-xs text-[var(--accent-cyan)] hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Alert Cards */}
      {alerts.length === 0 ? (
        <div className="text-center py-8 text-[var(--text-muted)]">
          <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No {filter !== 'all' ? filter : ''} alerts</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onAcknowledge={onAcknowledge}
              onDismiss={onDismiss}
              onSnooze={onSnooze}
              onClick={() => {
                // Navigate to relevant page (placeholder)
                console.log('Navigate to indicator:', alert.indicatorId);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ReleasesTabProps {
  releases: typeof ECONOMIC_RELEASES;
}

const ReleasesTab: React.FC<ReleasesTabProps> = ({ releases }) => {
  const [enabledReleases, setEnabledReleases] = useState<Set<string>>(new Set());
  const sortedReleases = useMemo(() => {
    return [...releases].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [releases]);

   const today = new Date();
   today.setHours(0, 0, 0, 0);

   const handleToggleNotification = (id: string, enabled: boolean) => {
    setEnabledReleases(prev => {
      const next = new Set(prev);
      if (enabled) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  return (
    <EconomicCalendar
      releases={sortedReleases}
      onToggleNotification={handleToggleNotification}
      enabledReleases={enabledReleases}
    />
  );
};
