import { NextRequest, NextResponse } from 'next/server';
import { updateSessionInsuranceComplete } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, accepted, insurance_cost, deductible } = body;

    if (!session_id || accepted === undefined || !insurance_cost || !deductible) {
      return NextResponse.json(
        { error: 'Session ID, accepted status, insurance cost, and deductible are required' },
        { status: 400 }
      );
    }

    // Update session with insurance decision
    await updateSessionInsuranceComplete(session_id, accepted, insurance_cost, deductible);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving insurance acceptance:', error);
    return NextResponse.json(
      { error: 'Failed to save insurance acceptance' },
      { status: 500 }
    );
  }
}
