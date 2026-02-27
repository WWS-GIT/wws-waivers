import { NextRequest, NextResponse } from 'next/server';
import { createSignature, getSignaturesBySessionId } from '@/lib/db';
import type { SignatureSubmission } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Missing session_id parameter' },
        { status: 400 }
      );
    }

    const signatures = await getSignaturesBySessionId(sessionId);
    return NextResponse.json(signatures);
  } catch (error) {
    console.error('Error fetching signatures:', error);
    return NextResponse.json(
      { error: 'Failed to fetch signatures' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: SignatureSubmission = await request.json();
    const { session_id, guest_number, full_name, signature_data } = body;

    if (!session_id || !guest_number || !full_name || !signature_data) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get IP address
    const ipAddress = request.headers.get('x-forwarded-for') ||
                     request.headers.get('x-real-ip') ||
                     'unknown';

    const signature = await createSignature(
      session_id,
      guest_number,
      full_name,
      signature_data,
      ipAddress
    );

    return NextResponse.json({ success: true, signature });
  } catch (error) {
    console.error('Error creating signature:', error);
    return NextResponse.json(
      { error: 'Failed to create signature' },
      { status: 500 }
    );
  }
}
