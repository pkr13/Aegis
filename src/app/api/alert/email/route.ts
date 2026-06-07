import { NextResponse } from 'next/server';
import { dispatchEmail } from '@/lib/alerts';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, eventTitle } = body;

    if (!message || !eventTitle) {
      return NextResponse.json(
        { error: 'Message and eventTitle are required' },
        { status: 400 }
      );
    }

    const result = await dispatchEmail(message, eventTitle);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error dispatching email:', error);
    return NextResponse.json(
      { error: 'Failed to dispatch email' },
      { status: 500 }
    );
  }
}
