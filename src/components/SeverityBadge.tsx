'use client';

import { SeverityLevel } from '@/lib/types';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  size?: 'sm' | 'md';
}

const severityColors: Record<SeverityLevel, string> = {
  critical: '#ef4444',
  high: '#f97316',
  moderate: '#eab308',
  low: '#22c55e',
  info: '#3b82f6',
};

export function SeverityBadge({ severity, size = 'md' }: SeverityBadgeProps) {
  const color = severityColors[severity];
  const dotSize = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2';
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`${dotSize} rounded-full`} style={{ backgroundColor: color }} />
      <span className={`${textSize} uppercase tracking-wider font-medium`} style={{ color }}>
        {severity}
      </span>
    </span>
  );
}
