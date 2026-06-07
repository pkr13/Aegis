'use client';

import { useState, useEffect } from 'react';
import { HazardEvent } from '@/lib/types';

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
      setHazards(data);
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
