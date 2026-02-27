import { NextRequest, NextResponse } from 'next/server';
import { getBoatTypeById } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const boatType = await getBoatTypeById(parseInt(id));

    if (!boatType) {
      return NextResponse.json(
        { error: 'Boat type not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(boatType);
  } catch (error) {
    console.error('Error fetching boat type:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boat type' },
      { status: 500 }
    );
  }
}
