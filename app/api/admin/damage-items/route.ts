import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import {
  getAllDamageItems,
  createDamageItem,
  updateDamageItem,
  deleteDamageItem
} from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const items = await getAllDamageItems(false); // Get all items including inactive
    return NextResponse.json(items);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching damage items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch damage items' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { boat_type_id, item_name, price, display_order } = body;

    // Validate input
    if (!boat_type_id || !item_name || price === undefined) {
      return NextResponse.json(
        { error: 'Boat type, item name, and price are required' },
        { status: 400 }
      );
    }

    if (price < 0) {
      return NextResponse.json(
        { error: 'Price must be non-negative' },
        { status: 400 }
      );
    }

    const item = await createDamageItem(
      boat_type_id,
      item_name,
      price,
      display_order || 0
    );

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error creating damage item:', error);
    return NextResponse.json(
      { error: 'Failed to create damage item' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { id, item_name, price, display_order, active } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    if (price !== undefined && price < 0) {
      return NextResponse.json(
        { error: 'Price must be non-negative' },
        { status: 400 }
      );
    }

    const item = await updateDamageItem(
      id,
      item_name,
      price,
      display_order,
      active
    );

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating damage item:', error);
    return NextResponse.json(
      { error: 'Failed to update damage item' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAuth();

    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    await deleteDamageItem(parseInt(id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting damage item:', error);
    return NextResponse.json(
      { error: 'Failed to delete damage item' },
      { status: 500 }
    );
  }
}
