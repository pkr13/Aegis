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
    <div className="w-80 flex flex-col h-full" style={{ background: 'var(--bg-surface)', borderRight: '1px solid var(--border-subtle)' }}>
      {/* Header */}
      <div className="p-3 border-b sticky top-0 z-10" style={{ 
        background: 'var(--bg-surface)', 
        borderColor: 'var(--border-subtle)' 
      }}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Threat Feed
          </h2>
          <span className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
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
                className="px-2 py-1 text-xs uppercase tracking-wider rounded transition-colors"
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
      <div className="flex-1 overflow-y-auto">
        {filteredHazards.length === 0 ? (
          <div className="p-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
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
