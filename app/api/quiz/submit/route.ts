import { NextRequest, NextResponse } from 'next/server';
import { getConfig, updateSessionQuizResult } from '@/lib/db';
import { gradeQuiz } from '@/lib/quiz';
import type { QuizSubmission } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: QuizSubmission = await request.json();
    const { session_id, answers } = body;

    if (!session_id || !answers) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get passing score from config
    const config = await getConfig('passing_score');
    const passingScore = config ? parseInt(config.value) : 80;

    // Grade the quiz
    const result = await gradeQuiz(body, passingScore);

    // Update session with quiz result
    await updateSessionQuizResult(session_id, result.score, result.passed);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error submitting quiz:', error);
    return NextResponse.json(
      { error: 'Failed to submit quiz' },
      { status: 500 }
    );
  }
}
