'use client';

import { useState, useEffect } from 'react';
import { HazardEvent, SeverityLevel } from '@/lib/types';

const severityRank: Record<SeverityLevel, number> = {
  critical: 0,
  high: 1,
  moderate: 2,
  low: 3,
  info: 4,
};

function sortHazards(hazards: HazardEvent[]) {
  return [...hazards].sort((a, b) => {
    const severityDiff = severityRank[a.severity] - severityRank[b.severity];
    if (severityDiff !== 0) return severityDiff;

    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });
}

export function useHazards() {
  const [hazards, setHazards] = useState<HazardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHazards = async () => {
    try {
      setError(null);
      const response = await fetch('/api/hazards');
      if (!response.ok) {
        throw new Error('Failed to fetch hazards');
      }
      const data = await response.json();
      setHazards(sortHazards(data));
    } catch (err) {
      console.error('Error fetching hazards:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHazards();

    // Poll every 30 seconds
    const interval = setInterval(fetchHazards, 30000);

    return () => clearInterval(interval);
  }, []);

  return { hazards, loading, error, refetch: fetchHazards };
}
