import { NextRequest, NextResponse } from 'next/server';
import { getConfig, getSessionById } from '@/lib/db';
import { generateQuiz } from '@/lib/quiz';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Get session to find boat type
    const session = await getSessionById(sessionId);
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Get number of questions from config
    const config = await getConfig('questions_per_quiz');
    const questionCount = config ? parseInt(config.value) : 5;

    // Generate quiz filtered by boat type
    const questions = await generateQuiz(questionCount, session.boat_type_id);

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error generating quiz:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}
