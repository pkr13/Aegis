import { NextResponse } from 'next/server';
import { dispatchAlert } from '@/lib/alerts';
import { AlertChannel } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { eventId, message, channels, eventTitle } = body;

    if (!eventId || !message || !channels || !eventTitle) {
      return NextResponse.json(
        { error: 'Missing required fields: eventId, message, channels, eventTitle' },
        { status: 400 }
      );
    }

    const alert = await dispatchAlert(eventId, message, channels as AlertChannel[], eventTitle);
    return NextResponse.json({ alert });
  } catch (error) {
    console.error('Error dispatching alert:', error);
    return NextResponse.json(
      { error: 'Failed to dispatch alert' },
      { status: 500 }
    );
  }
}
