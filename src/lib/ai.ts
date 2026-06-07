import Groq from 'groq-sdk';
import { HazardEvent, ThreatAnalysis } from './types';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are AEGIS, an AI emergency analysis system. You analyze natural hazard events and produce structured threat assessments for human emergency managers. Be precise, factual, and actionable. Never speculate beyond the data. Your analysis helps humans decide whether to issue emergency alerts.`;

type ParsedThreatAnalysis = Pick<
  ThreatAnalysis,
  'summary' | 'severityRationale' | 'estimatedImpact' | 'recommendedActions' | 'alertDraft'
>;

export async function analyzeThreat(event: HazardEvent): Promise<ThreatAnalysis> {
  const userPrompt = `Analyze this hazard event:

Event: ${event.title}
Type: ${event.type}
Severity: ${event.severity}
Location: ${event.location}
Coordinates: ${event.coordinates[1]}, ${event.coordinates[0]}
Magnitude: ${event.magnitude || 'N/A'} ${event.magnitudeUnit || ''}
Time: ${event.timestamp}
Source: ${event.source}
Additional details: ${event.details || 'None'}

Provide your analysis in this exact JSON format:
{
  "summary": "2-3 sentence plain-language summary of the event and its significance",
  "severityRationale": "Why this event is classified at this severity level",
  "estimatedImpact": "Estimated population and infrastructure at risk based on location and magnitude",
  "recommendedActions": ["action 1", "action 2", "action 3", "action 4", "action 5"],
  "alertDraft": "A concise emergency alert message (under 160 chars for SMS compatibility) that a human operator can review and send"
}

Respond with ONLY the JSON object, no markdown, no code fences.`;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 600,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from Groq');
    }

    // Parse the JSON response
    let analysis: Partial<ParsedThreatAnalysis>;
    try {
      // Remove any markdown code fences if present
      const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
      analysis = JSON.parse(cleanContent) as Partial<ParsedThreatAnalysis>;
    } catch (parseError) {
      console.error('Failed to parse Groq response:', parseError);
      throw new Error('Failed to parse AI response');
    }

    // Validate the response structure
    if (!analysis.summary || !analysis.severityRationale || !analysis.estimatedImpact ||
        !Array.isArray(analysis.recommendedActions) || !analysis.alertDraft) {
      throw new Error('Invalid AI response structure');
    }

    return {
      eventId: event.id,
      summary: analysis.summary,
      severityRationale: analysis.severityRationale,
      estimatedImpact: analysis.estimatedImpact,
      recommendedActions: analysis.recommendedActions,
      alertDraft: analysis.alertDraft,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error analyzing threat:', error);
    
    // Fallback analysis if AI fails
    return {
      eventId: event.id,
      summary: `${event.title} detected at ${event.location}. This event requires monitoring and potential emergency response based on its ${event.severity} severity classification.`,
      severityRationale: `Classified as ${event.severity} based on magnitude ${event.magnitude || 'N/A'} and event type ${event.type}.`,
      estimatedImpact: `Potential impact on local population and infrastructure in the ${event.location} area. Immediate assessment recommended.`,
      recommendedActions: [
        'Monitor the situation for updates',
        'Prepare emergency response resources',
        'Alert local authorities if necessary',
        'Inform at-risk populations',
        'Coordinate with emergency services'
      ],
      alertDraft: `🚨 ${event.title} at ${event.location}. Monitor for updates.`,
      timestamp: new Date().toISOString(),
    };
  }
}
