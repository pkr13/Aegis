'use client';

import { useState } from 'react';
import { HazardEvent, ThreatAnalysis, Alert, SeverityLevel, AlertChannel } from '@/lib/types';

export function useCommandCenter() {
  const [selectedEvent, setSelectedEvent] = useState<HazardEvent | null>(null);
  const [analysis, setAnalysis] = useState<ThreatAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [severityFilter, setSeverityFilter] = useState<SeverityLevel | 'all'>('all');
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);

  const selectEvent = (event: HazardEvent) => {
    setSelectedEvent(event);
    setAnalysis(null);
    setAudioData(null);
  };

  const analyzeThreat = async () => {
    if (!selectedEvent) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: selectedEvent }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze threat');
      }

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (error) {
      console.error('Error analyzing threat:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const openAlertModal = () => {
    setShowAlertModal(true);
  };

  const closeAlertModal = () => {
    setShowAlertModal(false);
  };

  const dispatchAlert = async (message: string, channels: AlertChannel[]) => {
    if (!selectedEvent) return;

    try {
      const response = await fetch('/api/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          message,
          channels,
          eventTitle: selectedEvent.title,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to dispatch alert');
      }

      const data = await response.json();
      setAlerts((prev) => [data.alert, ...prev]);
      closeAlertModal();
    } catch (error) {
      console.error('Error dispatching alert:', error);
    }
  };

  const generateAudio = async () => {
    if (!analysis) return;

    setIsGeneratingAudio(true);
    try {
      const response = await fetch('/api/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: analysis.summary }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }

      const data = await response.json();
      setAudioData(data.audio);
    } catch (error) {
      console.error('Error generating audio:', error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return {
    selectedEvent,
    setSelectedEvent: selectEvent,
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
  };
}
