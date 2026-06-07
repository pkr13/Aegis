'use client';

import { useHazards } from '@/hooks/useHazards';
import { useCommandCenter } from '@/hooks/useCommandCenter';
import { StatusBar } from './StatusBar';
import { EventFeed } from './EventFeed';
import { HazardMap } from './HazardMap';
import { ThreatPanel } from './ThreatPanel';
import { AlertApproval } from './AlertApproval';
import { AlertHistory } from './AlertHistory';

export function CommandCenter() {
  const { hazards, loading, error } = useHazards();
  const {
    selectedEvent,
    setSelectedEvent,
    analysis,
    isAnalyzing,
    analyzeThreat,
    showAlertModal,
    openAlertModal,
    closeAlertModal,
    alerts,
    dispatchAlert,
    severityFilter,
    setSeverityFilter,
    isHistoryExpanded,
    setIsHistoryExpanded,
    audioData,
    generateAudio,
    isGeneratingAudio,
  } = useCommandCenter();

  const systemStatus = error ? 'degraded' : 'operational';

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-void)' }}>
      {/* StatusBar */}
      <StatusBar hazards={hazards} systemStatus={systemStatus} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* EventFeed */}
        <EventFeed
          hazards={hazards}
          selectedEvent={selectedEvent}
          onSelectEvent={setSelectedEvent}
          severityFilter={severityFilter}
          onSeverityFilterChange={setSeverityFilter}
        />

        {/* HazardMap */}
        <HazardMap
          hazards={hazards}
          selectedEvent={selectedEvent}
          onSelectEvent={setSelectedEvent}
        />

        {/* ThreatPanel */}
        {selectedEvent && (
          <ThreatPanel
            selectedEvent={selectedEvent}
            analysis={analysis}
            isAnalyzing={isAnalyzing}
            onAnalyze={analyzeThreat}
            onAuthorizeAlert={openAlertModal}
            onGenerateAudio={generateAudio}
            audioData={audioData}
            isGeneratingAudio={isGeneratingAudio}
          />
        )}
      </div>

      {/* AlertHistory */}
      <AlertHistory
        alerts={alerts}
        isExpanded={isHistoryExpanded}
        onToggle={() => setIsHistoryExpanded(!isHistoryExpanded)}
      />

      {/* AlertApproval Modal */}
      {showAlertModal && selectedEvent && analysis && (
        <AlertApproval
          alertDraft={analysis.alertDraft}
          eventTitle={selectedEvent.title}
          onDispatch={dispatchAlert}
          onCancel={closeAlertModal}
        />
      )}

      {/* Loading State */}
      {loading && hazards.length === 0 && (
        <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'var(--bg-void)' }}>
          <div className="text-center">
            <div className="text-2xl mb-2 animate-pulse" style={{ color: 'var(--accent-cyan)' }}>
              AEGIS
            </div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Initializing threat detection systems...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
