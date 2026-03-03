import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { newGuestCount, reason } = await request.json();
    const { id: sessionId } = await params;

    if (!newGuestCount || newGuestCount < 1) {
      return NextResponse.json(
        { error: 'Valid guest count is required' },
        { status: 400 }
      );
    }

    // Get current session
    const { rows: [session] } = await sql`
      SELECT * FROM waiver_sessions WHERE id = ${sessionId}
    `;

    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Store original count if not already stored
    const originalCount = session.original_guest_count || session.guest_count;

    // Update session with new guest count
    await sql`
      UPDATE waiver_sessions
      SET
        guest_count = ${newGuestCount},
        original_guest_count = ${originalCount},
        guest_count_adjusted = true,
        guest_adjustment_reason = ${reason || 'Guest count correction'}
      WHERE id = ${sessionId}
    `;

    // Delete excess signatures if reducing count
    if (newGuestCount < session.guest_count) {
      await sql`
        DELETE FROM waiver_signatures
        WHERE session_id = ${sessionId}
        AND guest_number > ${newGuestCount}
      `;
    }

    return NextResponse.json({
      success: true,
      newGuestCount,
      originalCount
    });
  } catch (error) {
    console.error('Error adjusting guest count:', error);
    return NextResponse.json(
      { error: 'Failed to adjust guest count' },
      { status: 500 }
    );
  }
}
