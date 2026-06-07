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
    <div className="bg-[#0f172a]/90 backdrop-blur-xl border-b border-[#1e293b] h-14 flex items-center justify-between px-4">
      {/* Left: Logo and subtitle */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400 font-bold tracking-[0.2em] text-sm uppercase">
            AEGIS
          </span>
          <span className="text-xs hidden sm:block text-[#64748b]">
            AI Emergency Guardian Intelligence System
          </span>
        </div>
      </div>

      {/* Right: Clock, threats, system status */}
      <div className="flex items-center gap-6">
        {/* Clock */}
        <div className="font-mono text-sm text-[#94a3b8]">
          {time}
        </div>

        {/* Active threats */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--severity-critical)' }} />
          <span className="font-mono text-sm text-[#94a3b8]">
            {activeThreats} Active Threats
          </span>
        </div>

        {/* System status */}
        <div className="flex items-center gap-2">
          <span 
            className="h-2 w-2 rounded-full" 
            style={{ backgroundColor: systemStatus === 'operational' ? 'var(--severity-low)' : 'var(--severity-moderate)' }} 
          />
          <span className="text-xs text-[#64748b]">
            {systemStatus === 'operational' ? 'All Systems Operational' : 'Degraded'}
          </span>
        </div>
      </div>
    </div>
  );
}
