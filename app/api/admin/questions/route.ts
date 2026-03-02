import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from '@/lib/db';

export async function GET() {
  try {
    await requireAuth();
    const questions = await getQuestions(false); // Get all questions including inactive
    return NextResponse.json(questions);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { question_text, option_a, option_b, option_c, option_d, correct_answer, boat_type_ids } = body;

    // Validate input
    if (!question_text || !option_a || !option_b || !option_c || !option_d || !correct_answer) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!['A', 'B', 'C', 'D'].includes(correct_answer)) {
      return NextResponse.json(
        { error: 'Correct answer must be A, B, C, or D' },
        { status: 400 }
      );
    }

    if (!boat_type_ids || boat_type_ids.length === 0) {
      return NextResponse.json(
        { error: 'At least one boat type must be selected' },
        { status: 400 }
      );
    }

    const question = await createQuestion(
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      boat_type_ids
    );

    return NextResponse.json({ success: true, question });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error creating question:', error);
    return NextResponse.json(
      { error: 'Failed to create question' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAuth();

    const body = await request.json();
    const { id, question_text, option_a, option_b, option_c, option_d, correct_answer, active, boat_type_ids } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Question ID is required' },
        { status: 400 }
      );
    }

    if (boat_type_ids && boat_type_ids.length === 0) {
      return NextResponse.json(
        { error: 'At least one boat type must be selected' },
        { status: 400 }
      );
    }

    const question = await updateQuestion(
      id,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_answer,
      active,
      boat_type_ids
    );

    return NextResponse.json({ success: true, question });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating question:', error);
    return NextResponse.json(
      { error: 'Failed to update question' },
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
        { error: 'Question ID is required' },
        { status: 400 }
      );
    }

    await deleteQuestion(parseInt(id));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting question:', error);
    return NextResponse.json(
      { error: 'Failed to delete question' },
      { status: 500 }
    );
  }
}
