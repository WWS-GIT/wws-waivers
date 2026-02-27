import { NextRequest, NextResponse } from 'next/server';
import { getConfig } from '@/lib/db';
import { generateQuiz } from '@/lib/quiz';

export async function GET(request: NextRequest) {
  try {
    // Get number of questions from config
    const config = await getConfig('questions_per_quiz');
    const questionCount = config ? parseInt(config.value) : 5;

    // Generate quiz
    const questions = await generateQuiz(questionCount);

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error generating quiz:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}
