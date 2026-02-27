import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, hashPassword } from '@/lib/auth';
import { getAllConfig, updateConfig } from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const config = await getAllConfig();
    return NextResponse.json(config);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch config' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const updates: any = {};

    // Validate and process each config key
    if (body.youtube_video_url !== undefined) {
      updates.youtube_video_url = body.youtube_video_url;
    }

    if (body.passing_score !== undefined) {
      const score = parseInt(body.passing_score);
      if (isNaN(score) || score < 0 || score > 100) {
        return NextResponse.json(
          { error: 'Passing score must be between 0 and 100' },
          { status: 400 }
        );
      }
      updates.passing_score = score.toString();
    }

    if (body.questions_per_quiz !== undefined) {
      const count = parseInt(body.questions_per_quiz);
      if (isNaN(count) || count < 1 || count > 50) {
        return NextResponse.json(
          { error: 'Questions per quiz must be between 1 and 50' },
          { status: 400 }
        );
      }
      updates.questions_per_quiz = count.toString();
    }

    // Update each config value
    for (const [key, value] of Object.entries(updates)) {
      await updateConfig(key, value as string);
    }

    // Handle admin password separately (store in environment, not DB)
    if (body.admin_password) {
      // In production, you'd want to store this securely
      // For now, just return success
      console.log('Admin password change requested - update .env file manually');
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating config:', error);
    return NextResponse.json(
      { error: 'Failed to update config' },
      { status: 500 }
    );
  }
}
