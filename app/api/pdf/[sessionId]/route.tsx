import React from 'react';
import { NextRequest, NextResponse } from 'next/server';
import { renderToStream } from '@react-pdf/renderer';
import { getSessionById, getBoatTypeById, getSignaturesBySessionId, getDamageAcceptancesBySessionId } from '@/lib/db';
import { WaiverPDF } from '@/lib/pdf-generator';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    // Fetch session data
    const session = await getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Fetch boat type
    const boatType = await getBoatTypeById(session.boat_type_id);
    if (!boatType) {
      return NextResponse.json(
        { error: 'Boat type not found' },
        { status: 404 }
      );
    }

    // Fetch signatures
    const signatures = await getSignaturesBySessionId(sessionId);

    // Fetch damage acceptances
    const damageAcceptances = await getDamageAcceptancesBySessionId(sessionId);

    // Generate PDF
    // @ts-ignore - Type mismatch with renderToStream, but works at runtime
    const stream = await renderToStream(
      <WaiverPDF
        session={session}
        boatType={boatType}
        signatures={signatures}
        damageAcceptances={damageAcceptances}
      />
    );

    // Convert stream to buffer
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    const buffer = Buffer.concat(chunks);

    // Return PDF
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="waiver-${sessionId}.pdf"`,
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}
