import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getWaiverStats } from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const stats = await getWaiverStats();
    return NextResponse.json(stats);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
