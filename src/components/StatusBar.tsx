'use client';

import { useState, useEffect } from 'react';
import { HazardEvent } from '@/lib/types';

interface StatusBarProps {
  hazards: HazardEvent[];
  systemStatus: 'operational' | 'degraded';
}

export function StatusBar({ hazards, systemStatus }: StatusBarProps) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour12: false }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const activeThreats = hazards.filter(
    (h) => h.severity === 'critical' || h.severity === 'high'
  ).length;

  return (
    <div className="h-14 flex items-center justify-between px-4 border-b" style={{ 
      background: 'var(--bg-surface)', 
      borderColor: 'var(--border-subtle)' 
    }}>
      {/* Left: Logo and subtitle */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tracking-[0.15em]" style={{ color: 'var(--accent-cyan)' }}>
            AEGIS
          </span>
          <span className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>
            AI Emergency Guardian Intelligence System
          </span>
        </div>
      </div>

      {/* Right: Clock, threats, system status */}
      <div className="flex items-center gap-6">
        {/* Clock */}
        <div className="font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
          {time}
        </div>

        {/* Active threats */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--severity-critical)' }} />
          <span className="font-mono text-sm" style={{ color: 'var(--text-secondary)' }}>
            {activeThreats} Active Threats
          </span>
        </div>

        {/* System status */}
        <div className="flex items-center gap-2">
          <span 
            className="h-2 w-2 rounded-full" 
            style={{ backgroundColor: systemStatus === 'operational' ? 'var(--severity-low)' : 'var(--severity-moderate)' }} 
          />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {systemStatus === 'operational' ? 'All Systems Operational' : 'Degraded'}
          </span>
        </div>
      </div>
    </div>
  );
}
