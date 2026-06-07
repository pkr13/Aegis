import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const twilio = (await import('twilio')).default;
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    const call = await client.calls.create({
      to: process.env.TWILIO_TO_NUMBER!,
      from: process.env.TWILIO_PHONE_NUMBER!,
      twiml: `<Response><Say voice="alice">AEGIS Emergency Alert. ${message}. This alert was authorized by a human operator. Stay safe.</Say></Response>`
    });

    return NextResponse.json({
      success: true,
      detail: `Voice call initiated: ${call.sid}`,
    });
  } catch (error) {
    console.error('Error dispatching voice call:', error);
    return NextResponse.json(
      { error: 'Failed to dispatch voice call' },
      { status: 500 }
    );
  }
}
