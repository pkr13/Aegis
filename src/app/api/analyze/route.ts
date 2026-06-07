import { NextResponse } from 'next/server';
import { analyzeThreat } from '@/lib/ai';
import { HazardEvent } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const event: HazardEvent = body.event;

    if (!event) {
      return NextResponse.json(
        { error: 'Event data is required' },
        { status: 400 }
      );
    }

    const analysis = await analyzeThreat(event);
    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error analyzing threat:', error);
    return NextResponse.json(
      { error: 'Failed to analyze threat' },
      { status: 500 }
    );
  }
}
