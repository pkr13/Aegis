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
    <div className="bg-[#0f172a] w-96 border-l border-[#1e293b] p-5 overflow-y-auto flex flex-col h-full">
      {/* Header */}
      <div className="pb-4 border-b border-[#1e293b]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[10px] uppercase tracking-[0.2em] text-[#64748b]">
            THREAT ANALYSIS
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
      <div className="flex-1 pt-5">
        {/* Event Info */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{typeIcon}</span>
            <div>
              <div className="text-sm font-medium text-[#f1f5f9]">
                {selectedEvent.title}
              </div>
              <div className="text-xs text-[#94a3b8]">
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
            className="rounded-lg font-medium transition-colors bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 w-full"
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
              <h3 className="text-xs uppercase tracking-wider mb-2 text-[#64748b]">
                Summary
              </h3>
              <p className="text-sm leading-relaxed text-[#94a3b8]">
                {analysis.summary}
              </p>
            </div>

            {/* Severity Rationale */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2 text-[#64748b]">
                Severity Rationale
              </h3>
              <p className="text-sm leading-relaxed text-[#94a3b8]">
                {analysis.severityRationale}
              </p>
            </div>

            {/* Estimated Impact */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2 text-[#64748b]">
                Estimated Impact
              </h3>
              <p className="text-sm leading-relaxed text-[#94a3b8]">
                {analysis.estimatedImpact}
              </p>
            </div>

            {/* Recommended Actions */}
            <div>
              <h3 className="text-xs uppercase tracking-wider mb-2 text-[#64748b]">
                Recommended Actions
              </h3>
              <ul className="space-y-1">
                {analysis.recommendedActions.map((action, index) => (
                  <li key={index} className="text-sm flex items-start gap-2 text-[#94a3b8]">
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
                className="rounded-lg font-medium transition-colors bg-red-600 hover:bg-red-500 text-white px-4 py-3 w-full text-base flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(239,68,68,0.25)]"
              >
                🚨 AUTHORIZE ALERT
              </button>
            )}

            {/* Generate Audio Briefing */}
            <button
              onClick={onGenerateAudio}
              disabled={isGeneratingAudio}
              className="rounded-lg font-medium transition-colors bg-[#1e293b] hover:bg-[#334155] text-[#94a3b8] px-4 py-3 w-full disabled:opacity-50"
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
