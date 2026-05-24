import React from 'react';
import { AlertCircle, CheckCircle, X, Clock, Bell } from 'lucide-react';

// Simple relative time formatter
const getRelativeTime = (dateStr: string): string => {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffHours > 0) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffMins > 0) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  return 'Just now';
};

export interface AlertCardProps {
  alert: {
    id: string;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    currentValue: number;
    thresholdValue: number;
    operator: string;
    triggeredAt: string;
    status: 'active' | 'acknowledged' | 'dismissed';
    snoozedUntil?: string;
  };
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  onSnooze: (id: string, hours: number) => void;
  onClick?: () => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onAcknowledge,
  onDismiss,
  onSnooze,
  onClick,
}) => {
  const severityConfig = {
    info: {
      color: 'bg-blue-500/20 border-blue-500/50 text-blue-200',
      icon: <AlertCircle className="w-4 h-4 text-blue-400" />,
      badge: 'bg-blue-500',
    },
    warning: {
      color: 'bg-yellow-500/20 border-yellow-500/50 text-yellow-200',
      icon: <AlertCircle className="w-4 h-4 text-yellow-400" />,
      badge: 'bg-yellow-500',
    },
    critical: {
      color: 'bg-red-500/20 border-red-500/50 text-red-200',
      icon: <AlertCircle className="w-4 h-4 text-red-400" />,
      badge: 'bg-red-500',
    },
  };

  const config = severityConfig[alert.severity];
  const timeAgo = getRelativeTime(alert.triggeredAt);

  const isSnoozed = alert.snoozedUntil && new Date(alert.snoozedUntil) > new Date();

  return (
    <div
      className={`p-4 rounded-lg border ${config.color} transition-all duration-200 hover:shadow-lg cursor-pointer ${
        alert.status !== 'active' ? 'opacity-60' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{config.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-1.5 py-0.5 text-xs font-semibold rounded text-white uppercase ${config.badge}`}>
              {alert.severity}
            </span>
            <span className="text-[var(--text-muted)] text-xs flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {timeAgo}
            </span>
          </div>
          <p className="text-sm font-medium mb-2">{alert.message}</p>
          <div className="text-xs text-[var(--text-secondary)] mb-3">
            Current: <span className="font-mono font-bold">{alert.currentValue.toFixed(2)}%</span>
            {' · '}
            Threshold: <span className="font-mono">{alert.operator} {alert.thresholdValue.toFixed(2)}%</span>
          </div>
          
          {!isSnoozed && alert.status === 'active' && (
            <div className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onAcknowledge(alert.id)}
                className="px-2 py-1 text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded hover:bg-[var(--bg-card-hover)] transition-colors"
              >
                <CheckCircle className="w-3 h-3 inline mr-1" />
                Acknowledge
              </button>
              <button
                onClick={() => onDismiss(alert.id)}
                className="px-2 py-1 text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded hover:bg-[var(--bg-card-hover)] transition-colors"
              >
                <X className="w-3 h-3 inline mr-1" />
                Dismiss
              </button>
              <div className="relative group">
                <button className="px-2 py-1 text-xs bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded hover:bg-[var(--bg-card-hover)] transition-colors">
                  <Bell className="w-3 h-3 inline mr-1" />
                  Snooze
                </button>
                <div className="absolute left-0 top-full mt-1 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 min-w-fit">
                  <button
                    onClick={() => onSnooze(alert.id, 1)}
                    className="block w-full px-3 py-1.5 text-left text-xs hover:bg-[var(--bg-card-hover)] rounded-t"
                  >
                    1 hour
                  </button>
                  <button
                    onClick={() => onSnooze(alert.id, 24)}
                    className="block w-full px-3 py-1.5 text-left text-xs hover:bg-[var(--bg-card-hover)] rounded-b"
                  >
                    24 hours
                  </button>
                </div>
              </div>
            </div>
          )}

          {isSnoozed && (
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Snoozed until {new Date(alert.snoozedUntil!).toLocaleTimeString()}
            </div>
          )}

          {alert.status === 'acknowledged' && (
            <div className="text-xs text-[var(--accent-green)] flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Acknowledged
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
