'use client';

import { HazardEvent, HazardType } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';

interface EventCardProps {
  event: HazardEvent;
  isSelected: boolean;
  onSelect: (event: HazardEvent) => void;
}

const typeIcons: Record<HazardType, string> = {
  earthquake: '🌍',
  wildfire: '🔥',
  storm: '🌀',
  volcano: '🌋',
  flood: '🌊',
  other: '⚠️',
};

function getRelativeTime(timestamp: string): string {
  const now = new Date();
  const eventTime = new Date(timestamp);
  const diffMs = now.getTime() - eventTime.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
}

export function EventCard({ event, isSelected, onSelect }: EventCardProps) {
  const typeIcon = typeIcons[event.type] || '⚠️';
  const relativeTime = getRelativeTime(event.timestamp);

  return (
    <div
      onClick={() => onSelect(event)}
      className="border-b border-[#1e293b] px-4 py-3 hover:bg-[#1e293b]/50 cursor-pointer transition-colors"
      style={{
        borderLeft: isSelected ? `3px solid var(--severity-${event.severity})` : '3px solid transparent',
        background: isSelected ? 'rgba(30, 41, 59, 0.7)' : 'transparent',
      }}
    >
      {/* Header: Severity, Type Icon, Type */}
      <div className="flex items-center gap-2 mb-1">
        <SeverityBadge severity={event.severity} size="sm" />
        <span className="text-sm">{typeIcon}</span>
        <span className="text-xs uppercase tracking-wider text-[#94a3b8]">
          {event.type}
        </span>
      </div>

      {/* Title */}
      <div className="text-sm font-medium mb-1 line-clamp-2 text-[#f1f5f9]">
        {event.title}
      </div>

      {/* Location */}
      <div className="text-xs mb-1 flex items-center gap-1 text-[#94a3b8]">
        <span>📍</span>
        <span className="truncate">{event.location}</span>
      </div>

      {/* Footer: Magnitude and Time */}
      <div className="text-xs font-mono flex items-center gap-2 text-[#64748b]">
        {event.magnitude !== undefined && (
          <span>Mag {event.magnitude.toFixed(1)}</span>
        )}
        <span>·</span>
        <span>{relativeTime}</span>
      </div>
    </div>
  );
}
