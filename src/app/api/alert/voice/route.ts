import { NextResponse } from 'next/server';
import { dispatchVoiceCall } from '@/lib/alerts';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const result = await dispatchVoiceCall(message);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error dispatching voice call:', error);
    return NextResponse.json(
      { error: 'Failed to dispatch voice call' },
      { status: 500 }
    );
  }
}
