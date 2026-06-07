import { NextResponse } from 'next/server';
import { fetchAllHazards } from '@/lib/hazards';

export async function GET() {
  try {
    const hazards = await fetchAllHazards();
    return NextResponse.json(hazards);
  } catch (error) {
    console.error('Error fetching hazards:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hazards' },
      { status: 500 }
    );
  }
}
