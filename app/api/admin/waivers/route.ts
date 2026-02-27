import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { searchWaivers, getRecentWaivers } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await requireAuth();

    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('start_date') || undefined;
    const endDate = searchParams.get('end_date') || undefined;
    const captainName = searchParams.get('captain_name') || undefined;
    const boatTypeId = searchParams.get('boat_type_id');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const offset = (page - 1) * limit;

    let sessions;
    if (startDate || endDate || captainName || boatTypeId) {
      // Perform search
      sessions = await searchWaivers(
        startDate,
        endDate,
        captainName,
        boatTypeId ? parseInt(boatTypeId) : undefined,
        limit,
        offset
      );
    } else {
      // Get recent waivers
      sessions = await getRecentWaivers(limit);
    }

    return NextResponse.json({
      sessions,
      page,
      limit,
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching waivers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch waivers' },
      { status: 500 }
    );
  }
}
