import { NextResponse } from 'next/server';
import { getBoatTypes } from '@/lib/db';

export async function GET() {
  try {
    const boatTypes = await getBoatTypes(true); // Only active boat types
    return NextResponse.json(boatTypes);
  } catch (error) {
    console.error('Error fetching boat types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boat types' },
      { status: 500 }
    );
  }
}
