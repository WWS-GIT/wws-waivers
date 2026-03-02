import { getRandomQuestions, getQuestionById } from './db';
import type { Question, QuizQuestion, QuizSubmission, QuizResult } from '@/types';

export async function generateQuiz(count: number, boatTypeId?: number): Promise<QuizQuestion[]> {
  const questions = await getRandomQuestions(count, boatTypeId);

  return questions.map((q) => ({
    id: q.id,
    question_text: q.question_text,
    options: {
      A: q.option_a,
      B: q.option_b,
      C: q.option_c,
      D: q.option_d,
    },
  }));
}

export async function gradeQuiz(
  submission: QuizSubmission,
  passingScore: number
): Promise<QuizResult> {
  const questionIds = Object.keys(submission.answers).map(Number);
  let correctCount = 0;

  // Fetch all questions and check answers
  for (const questionId of questionIds) {
    const question = await getQuestionById(questionId);
    if (question && question.correct_answer === submission.answers[questionId]) {
      correctCount++;
    }
  }

  const totalQuestions = questionIds.length;
  const score = Math.round((correctCount / totalQuestions) * 100);
  const passed = score >= passingScore;

  return {
    score,
    passed,
    correct_answers: correctCount,
    total_questions: totalQuestions,
    can_retry: !passed,
  };
}
