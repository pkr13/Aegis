import { NextResponse } from 'next/server';
import { dispatchSMS } from '@/lib/alerts';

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

    const result = await dispatchSMS(message);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error dispatching SMS:', error);
    return NextResponse.json(
      { error: 'Failed to dispatch SMS' },
      { status: 500 }
    );
  }
}
