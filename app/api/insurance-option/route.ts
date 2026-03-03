import { NextRequest, NextResponse } from 'next/server';
import { getInsuranceOptionByBoatType } from '@/lib/db';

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

    const option = await getInsuranceOptionByBoatType(parseInt(boatTypeId));

    if (!option) {
      return NextResponse.json(
        { error: 'Insurance option not found for this boat type' },
        { status: 404 }
      );
    }

    return NextResponse.json(option);
  } catch (error) {
    console.error('Error fetching insurance option:', error);
    return NextResponse.json(
      { error: 'Failed to fetch insurance option' },
      { status: 500 }
    );
  }
}
