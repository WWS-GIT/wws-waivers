import { NextRequest, NextResponse } from 'next/server';
import { createDamageAcceptances, updateSessionInsuranceComplete } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id, acceptances } = body;

    if (!session_id || !acceptances || !Array.isArray(acceptances)) {
      return NextResponse.json(
        { error: 'Session ID and acceptances array are required' },
        { status: 400 }
      );
    }

    // Save damage acceptances
    await createDamageAcceptances(session_id, acceptances);

    // Update session to mark insurance as complete
    await updateSessionInsuranceComplete(session_id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving damage acceptances:', error);
    return NextResponse.json(
      { error: 'Failed to save damage acceptances' },
      { status: 500 }
    );
  }
}
