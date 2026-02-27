import { NextRequest, NextResponse } from 'next/server';
import { updateSessionVideoComplete } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id } = body;

    if (!session_id) {
      return NextResponse.json(
        { error: 'Missing session_id' },
        { status: 400 }
      );
    }

    const session = await updateSessionVideoComplete(session_id);

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, session });
  } catch (error) {
    console.error('Error marking video complete:', error);
    return NextResponse.json(
      { error: 'Failed to mark video complete' },
      { status: 500 }
    );
  }
}
