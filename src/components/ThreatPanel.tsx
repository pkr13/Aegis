'use client';

import { HazardEvent, ThreatAnalysis, HazardType } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';
import { AudioBriefing } from './AudioBriefing';

interface ThreatPanelProps {
  selectedEvent: HazardEvent | null;
  analysis: ThreatAnalysis | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onAuthorizeAlert: () => void;
  onGenerateAudio: () => void;
  audioData: string | null;
  isGeneratingAudio: boolean;
}

const typeIcons: Record<HazardType, string> = {
  earthquake: '🌍',
  wildfire: '🔥',
  storm: '🌀',
  volcano: '🌋',
  flood: '🌊',
  other: '⚠️',
};

export function ThreatPanel({
  selectedEvent,
  analysis,
  isAnalyzing,
  onAnalyze,
  onAuthorizeAlert,
  onGenerateAudio,
  audioData,
  isGeneratingAudio,
}: ThreatPanelProps) {
  if (!selectedEvent) {
    return null;
  }

  const typeIcon = typeIcons[selectedEvent.type] || '⚠️';
  const isHighSeverity = selectedEvent.severity === 'critical' || selectedEvent.severity === 'high';

  return (
    <div className="w-96 flex flex-col h-full" style={{ 
      background: 'var(--bg-surface)', 
      borderLeft: '1px solid var(--border-subtle)' 
    }}>
      {/* Header */}
      <div className="p-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
            Threat Analysis
          </h2>
          {analysis && (
            <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--severity-critical)' }}>
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--severity-critical)' }} />
              LIVE
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Event Info */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{typeIcon}</span>
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {selectedEvent.title}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {selectedEvent.location}
              </div>
            </div>
          </div>
          <div className="font-mono text-xs mb-2" style={{ color: 'var(--text-muted)' }}>
            {selectedEvent.coordinates[1].toFixed(4)}° N, {selectedEvent.coordinates[0].toFixed(4)}° W
          </div>
          <SeverityBadge severity={selectedEvent.severity} />
        </div>

        {/* Analyze Button */}
        {!analysis && !isAnalyzing && (
          <button
            onClick={onAnalyze}
            className="w-full py-3 px-4 rounded-lg font-medium transition-all hover:opacity-90"
            style={{
              background: 'var(--accent-primary)',
              color: 'var(--text-inverse)',
            }}
          >
            🔍 Analyze Threat
          </button>
        )}

        {/* Analyzing State */}
        {isAnalyzing && (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="w-12 h-12 rounded-full animate-pulse-ai mb-4" style={{ 
              background: 'var(--accent-pulse)',
              boxShadow: 'var(--glow-ai)'
            }} />
            <div className="text-sm" style={{ color: 'var(--accent-pulse)' }}>
              AEGIS AI analyzing...
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-4">
            {/* Summary */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Summary
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {analysis.summary}
              </p>
            </div>

            {/* Severity Rationale */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Severity Rationale
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {analysis.severityRationale}
              </p>
            </div>

            {/* Estimated Impact */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Estimated Impact
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {analysis.estimatedImpact}
              </p>
            </div>

            {/* Recommended Actions */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Recommended Actions
              </h3>
              <ul className="space-y-1">
                {analysis.recommendedActions.map((action, index) => (
                  <li key={index} className="text-sm flex items-start gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ color: 'var(--accent-cyan)' }}>•</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Authorize Alert Button */}
            {isHighSeverity && (
              <button
                onClick={onAuthorizeAlert}
                className="w-full py-4 px-4 rounded-lg font-bold text-lg transition-all hover:opacity-90 flex items-center justify-center gap-2"
                style={{
                  background: 'var(--severity-critical)',
                  color: 'var(--text-inverse)',
                  boxShadow: 'var(--glow-critical)',
                }}
              >
                🚨 AUTHORIZE ALERT
              </button>
            )}

            {/* Generate Audio Briefing */}
            <button
              onClick={onGenerateAudio}
              disabled={isGeneratingAudio}
              className="w-full py-3 px-4 rounded-lg font-medium transition-all hover:opacity-90 disabled:opacity-50"
              style={{
                background: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {isGeneratingAudio ? '🔊 Generating...' : '🔊 Generate Audio Briefing'}
            </button>

            {/* Audio Player */}
            {audioData && <AudioBriefing audioData={audioData} />}
          </div>
        )}
      </div>
    </div>
  );
}
