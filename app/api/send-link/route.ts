import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { createSession } from '@/lib/db';
import { sendAdvanceLink } from '@/lib/email';
import { sendAdvanceLinkSMS } from '@/lib/sms';
import { v4 as uuidv4 } from 'uuid';
import type { SendAdvanceLinkRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body: SendAdvanceLinkRequest = await request.json();
    const { captain_first_name, captain_last_name, guest_count, boat_type_id, email, phone } = body;

    // Validate input
    if (!captain_first_name || !captain_last_name || !guest_count || !boat_type_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!email && !phone) {
      return NextResponse.json(
        { error: 'Either email or phone number is required' },
        { status: 400 }
      );
    }

    // Generate unique token
    const token = uuidv4();

    // Create session with advance token
    const session = await createSession(
      captain_first_name,
      captain_last_name,
      guest_count,
      boat_type_id,
      token
    );

    const results: any = {
      session_id: session.id,
      token,
    };

    // Send email if provided
    if (email) {
      const emailResult = await sendAdvanceLink(
        email,
        `${captain_first_name} ${captain_last_name}`,
        token
      );
      results.email = emailResult.success ? 'sent' : 'failed';
    }

    // Send SMS if provided
    if (phone) {
      const smsResult = await sendAdvanceLinkSMS(
        phone,
        captain_first_name,
        token
      );
      results.sms = smsResult.success ? 'sent' : 'failed';
    }

    return NextResponse.json({
      success: true,
      ...results,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error sending advance link:', error);
    return NextResponse.json(
      { error: 'Failed to send advance link' },
      { status: 500 }
    );
  }
}
