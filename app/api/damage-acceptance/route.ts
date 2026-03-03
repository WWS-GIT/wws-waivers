// This file is deprecated - use /api/insurance-acceptance instead
import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'This endpoint is deprecated. Use /api/insurance-acceptance instead.' },
    { status: 410 }
  );
}
