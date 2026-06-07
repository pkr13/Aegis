import { Alert, AlertChannel } from './types';

export interface AlertDispatchResult {
  success: boolean;
  detail: string;
}

interface EmailSendResult {
  id?: string;
}

export async function dispatchVoiceCall(message: string): Promise<AlertDispatchResult> {
  try {
    const twilio = (await import('twilio')).default;
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    const call = await client.calls.create({
      to: process.env.TWILIO_TO_NUMBER!,
      from: process.env.TWILIO_PHONE_NUMBER!,
      twiml: `<Response><Say voice="alice">AEGIS Emergency Alert. ${message}. This alert was authorized by a human operator. Stay safe.</Say></Response>`,
    });

    return {
      success: true,
      detail: `Voice call initiated: ${call.sid}`,
    };
  } catch (error) {
    console.error('Error dispatching voice call:', error);
    return {
      success: false,
      detail: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function dispatchSMS(message: string): Promise<AlertDispatchResult> {
  try {
    const response = await fetch('https://rest.nexmo.com/sms/json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.VONAGE_FROM_NUMBER,
        to: process.env.TWILIO_TO_NUMBER!.replace('+', ''),
        text: `🚨 AEGIS ALERT: ${message}`,
        api_key: process.env.VONAGE_API_KEY,
        api_secret: process.env.VONAGE_API_SECRET,
      }),
    });

    const data = await response.json();

    if (data.messages && data.messages[0]?.status === '0') {
      return {
        success: true,
        detail: `SMS sent: ${data.messages[0].messageId}`,
      };
    } else {
      return {
        success: false,
        detail: data.messages?.[0]?.['error-text'] || 'SMS failed',
      };
    }
  } catch (error) {
    console.error('Error dispatching SMS:', error);
    return {
      success: false,
      detail: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function dispatchEmail(message: string, eventTitle: string): Promise<AlertDispatchResult> {
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);

    const result = await resend.emails.send({
      from: 'AEGIS Alert <onboarding@resend.dev>',
      to: 'navelan.muthusamy@gmail.com',
      subject: `🚨 AEGIS Emergency Alert: ${eventTitle}`,
      html: `<div style="font-family: monospace; background: #030712; color: #f1f5f9; padding: 24px;">
        <h1 style="color: #ef4444;">⚠️ AEGIS EMERGENCY ALERT</h1>
        <p style="font-size: 16px;">${message}</p>
        <hr style="border-color: #1e293b;" />
        <p style="color: #94a3b8; font-size: 12px;">This alert was reviewed and authorized by a human operator via the AEGIS Command Center.</p>
      </div>`,
    }) as EmailSendResult;

    return {
      success: true,
      detail: `Email sent: ${result.id || 'Success'}`,
    };
  } catch (error) {
    console.error('Error dispatching email:', error);
    return {
      success: false,
      detail: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function dispatchAlert(
  eventId: string,
  message: string,
  channels: AlertChannel[],
  eventTitle: string
): Promise<Alert> {
  const alertId = `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const results: Partial<Record<AlertChannel, AlertDispatchResult>> = {};

  // Dispatch to each channel in parallel
  const dispatchPromises = channels.map(async (channel) => {
    let result: AlertDispatchResult;

    switch (channel) {
      case 'voice':
        result = await dispatchVoiceCall(message);
        break;
      case 'sms':
        result = await dispatchSMS(message);
        break;
      case 'email':
        result = await dispatchEmail(message, eventTitle);
        break;
      case 'audio':
        // Audio is generated separately, not dispatched
        result = { success: true, detail: 'Audio briefing generated' };
        break;
      default:
        result = { success: false, detail: 'Unknown channel' };
    }

    results[channel] = result;
    return { channel, result };
  });

  await Promise.all(dispatchPromises);

  const alertResults = results as Record<AlertChannel, AlertDispatchResult>;
  const allSuccess = Object.values(alertResults).every((r) => r.success);

  return {
    id: alertId,
    eventId,
    status: allSuccess ? 'sent' : 'failed',
    channels,
    message,
    approvedBy: 'Human Operator',
    approvedAt: new Date().toISOString(),
    sentAt: new Date().toISOString(),
    results: alertResults,
  };
}
