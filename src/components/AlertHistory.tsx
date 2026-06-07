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
      className="border-t border-[#1e293b] bg-[#0f172a]"
      style={{
        height: isExpanded ? '128px' : '40px',
        transition: 'height 0.3s ease',
      }}
    >
      {/* Header */}
      <div
        className="h-10 flex items-center justify-between px-4 cursor-pointer hover:bg-[#1e293b]/50"
        onClick={onToggle}
        style={{ borderBottom: isExpanded ? '1px solid #1e293b' : 'none' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#64748b]">
            ALERT LOG
          </span>
          <span className="font-mono text-xs text-[#94a3b8]">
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
              <div className="text-sm text-[#64748b]">
                No alerts dispatched yet
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-lg border border-[#334155] bg-[#1e293b]"
                  style={{
                    minWidth: '200px',
                  }}
                >
                  {/* Timestamp */}
                  <div className="font-mono text-xs mb-1 text-[#64748b]">
                    {formatTimestamp(alert.sentAt || alert.approvedAt || new Date().toISOString())}
                  </div>

                  {/* Event Title */}
                  <div className="text-sm font-medium mb-2 truncate text-[#f1f5f9]">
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
