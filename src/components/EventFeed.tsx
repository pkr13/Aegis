'use client';

import { HazardEvent, SeverityLevel } from '@/lib/types';
import { EventCard } from './EventCard';

interface EventFeedProps {
  hazards: HazardEvent[];
  selectedEvent: HazardEvent | null;
  onSelectEvent: (event: HazardEvent) => void;
  severityFilter: SeverityLevel | 'all';
  onSeverityFilterChange: (filter: SeverityLevel | 'all') => void;
}

const severityOptions: (SeverityLevel | 'all')[] = ['all', 'critical', 'high', 'moderate', 'low', 'info'];

export function EventFeed({
  hazards,
  selectedEvent,
  onSelectEvent,
  severityFilter,
  onSeverityFilterChange,
}: EventFeedProps) {
  const filteredHazards =
    severityFilter === 'all'
      ? hazards
      : hazards.filter((h) => h.severity === severityFilter);

  return (
    <div className="bg-[#0f172a] w-80 border-r border-[#1e293b] overflow-y-auto flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-[#1e293b] sticky top-0 z-10 bg-[#0f172a]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#64748b]">
            THREAT FEED
          </h2>
          <span className="font-mono text-xs text-[#94a3b8]">
            {hazards.length} events
          </span>
        </div>

        {/* Severity Filter Pills */}
        <div className="flex flex-wrap gap-1">
          {severityOptions.map((option) => {
            const isActive = severityFilter === option;
            const bgColor = isActive 
              ? option === 'all' ? 'var(--bg-elevated)' : `var(--severity-${option})`
              : 'transparent';
            const textColor = isActive && option !== 'all' ? 'var(--text-inverse)' : 'var(--text-secondary)';

            return (
              <button
                key={option}
                onClick={() => onSeverityFilterChange(option)}
                className="rounded-lg font-medium transition-colors px-2 py-1 text-xs uppercase tracking-wider hover:bg-[#334155]"
                style={{
                  background: bgColor,
                  color: textColor,
                }}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Event List */}
      <div className="flex-1">
        {filteredHazards.length === 0 ? (
          <div className="p-4 text-center text-sm text-[#64748b]">
            No events match the current filter
          </div>
        ) : (
          filteredHazards.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isSelected={selectedEvent?.id === event.id}
              onSelect={onSelectEvent}
            />
          ))
        )}
      </div>
    </div>
  );
}
