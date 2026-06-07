'use client';

import { Alert, AlertChannel } from '@/lib/types';

interface AlertHistoryProps {
  alerts: Alert[];
  isExpanded: boolean;
  onToggle: () => void;
}

const channelIcons: Record<AlertChannel, string> = {
  voice: '📞',
  sms: '💬',
  email: '📧',
  audio: '🔊',
};

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function AlertHistory({ alerts, isExpanded, onToggle }: AlertHistoryProps) {
  return (
    <div
      className="border-t"
      style={{
        background: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        height: isExpanded ? '128px' : '40px',
        transition: 'height 0.3s ease',
      }}
    >
      {/* Header */}
      <div
        className="h-10 flex items-center justify-between px-4 cursor-pointer hover:bg-[var(--bg-elevated)]"
        onClick={onToggle}
        style={{ borderBottom: isExpanded ? '1px solid var(--border-subtle)' : 'none' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            ALERT LOG
          </span>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {alerts.length}
          </span>
        </div>
        <span className="text-xs transition-transform" style={{ color: 'var(--text-muted)', transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          ▼
        </span>
      </div>

      {/* Alert Cards */}
      {isExpanded && (
        <div className="p-3 overflow-x-auto">
          <div className="flex gap-3" style={{ minWidth: 'max-content' }}>
            {alerts.length === 0 ? (
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No alerts dispatched yet
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-lg border"
                  style={{
                    background: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    minWidth: '200px',
                  }}
                >
                  {/* Timestamp */}
                  <div className="font-mono text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                    {formatTimestamp(alert.sentAt || alert.approvedAt || new Date().toISOString())}
                  </div>

                  {/* Event Title */}
                  <div className="text-sm font-medium mb-2 truncate" style={{ color: 'var(--text-primary)' }}>
                    {alert.message}
                  </div>

                  {/* Channels */}
                  <div className="flex items-center gap-1 mb-2">
                    {alert.channels.map((channel) => (
                      <span key={channel} className="text-sm" title={channel}>
                        {channelIcons[channel]}
                      </span>
                    ))}
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-1 text-xs">
                    <span style={{ color: alert.status === 'sent' ? 'var(--severity-low)' : 'var(--severity-critical)' }}>
                      {alert.status === 'sent' ? '✓ Sent' : '✗ Failed'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
