import { NextRequest, NextResponse } from 'next/server';
import { getDamageItems } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const boatTypeId = searchParams.get('boat_type_id');

    if (!boatTypeId) {
      return NextResponse.json(
        { error: 'Boat type ID is required' },
        { status: 400 }
      );
    }

    const items = await getDamageItems(parseInt(boatTypeId), true); // Only active items
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching damage items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch damage items' },
      { status: 500 }
    );
  }
}
