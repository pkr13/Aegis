export type SeverityLevel = 'critical' | 'high' | 'moderate' | 'low' | 'info';
export type HazardType = 'earthquake' | 'wildfire' | 'storm' | 'volcano' | 'flood' | 'other';
export type AlertChannel = 'voice' | 'sms' | 'email' | 'audio';
export type AlertStatus = 'pending' | 'approved' | 'dispatching' | 'sent' | 'failed';

export interface HazardEvent {
  id: string;
  title: string;
  type: HazardType;
  severity: SeverityLevel;
  coordinates: [number, number]; // [longitude, latitude] — MAPBOX ORDER
  magnitude?: number;
  magnitudeUnit?: string;
  location: string;
  timestamp: string; // ISO string
  source: 'usgs' | 'eonet' | 'nws';
  sourceUrl?: string;
  details?: string;
  affectedArea?: string;
}

export interface ThreatAnalysis {
  eventId: string;
  summary: string;           // 2-3 sentence plain-language summary
  severityRationale: string;  // Why this severity level
  estimatedImpact: string;    // Population, infrastructure at risk
  recommendedActions: string[]; // 3-5 bullet points
  alertDraft: string;         // Pre-written alert message for human review
  timestamp: string;
}

export interface Alert {
  id: string;
  eventId: string;
  status: AlertStatus;
  channels: AlertChannel[];
  message: string;
  approvedBy: string; // Always "Human Operator" — the point of HITL
  approvedAt?: string;
  sentAt?: string;
  results?: Record<AlertChannel, { success: boolean; detail: string }>;
}
