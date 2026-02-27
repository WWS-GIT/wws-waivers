import { NextRequest, NextResponse } from 'next/server';
import { createSession } from '@/lib/db';
import type { CreateSessionRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: CreateSessionRequest = await request.json();

    const { captain_first_name, captain_last_name, guest_count, boat_type_id, advance_token } = body;

    // Validate input
    if (!captain_first_name || !captain_last_name || !guest_count || !boat_type_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (guest_count < 1 || guest_count > 12) {
      return NextResponse.json(
        { error: 'Guest count must be between 1 and 12' },
        { status: 400 }
      );
    }

    // Create session
    const session = await createSession(
      captain_first_name,
      captain_last_name,
      guest_count,
      boat_type_id,
      advance_token
    );

    return NextResponse.json({
      session_id: session.id,
      status: session.status,
    });
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
