import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getBoatTypes, createBoatType, updateBoatType } from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const boatTypes = await getBoatTypes(false); // Get all including inactive
    return NextResponse.json(boatTypes);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching boat types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch boat types' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { name, capacity, waiver_template } = body;

    if (!name || !capacity || !waiver_template) {
      return NextResponse.json(
        { error: 'Name, capacity, and waiver template are required' },
        { status: 400 }
      );
    }

    const boatType = await createBoatType(name, capacity, waiver_template);

    return NextResponse.json({ success: true, boatType });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error creating boat type:', error);
    return NextResponse.json(
      { error: 'Failed to create boat type' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { id, name, capacity, waiver_template, active } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Boat type ID is required' },
        { status: 400 }
      );
    }

    const boatType = await updateBoatType(id, name, capacity, waiver_template, active);

    return NextResponse.json({ success: true, boatType });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating boat type:', error);
    return NextResponse.json(
      { error: 'Failed to update boat type' },
      { status: 500 }
    );
  }
}
