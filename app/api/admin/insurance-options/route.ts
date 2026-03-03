import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getAllInsuranceOptions, createInsuranceOption } from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const options = await getAllInsuranceOptions();
    return NextResponse.json(options);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching insurance options:', error);
    return NextResponse.json(
      { error: 'Failed to fetch insurance options' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { boat_type_id, insurance_cost, deductible, description } = body;

    if (!boat_type_id || insurance_cost === undefined || deductible === undefined) {
      return NextResponse.json(
        { error: 'Boat type ID, insurance cost, and deductible are required' },
        { status: 400 }
      );
    }

    const option = await createInsuranceOption(
      boat_type_id,
      insurance_cost,
      deductible,
      description
    );

    return NextResponse.json({ success: true, option });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error creating insurance option:', error);
    return NextResponse.json(
      { error: 'Failed to create insurance option' },
      { status: 500 }
    );
  }
}
