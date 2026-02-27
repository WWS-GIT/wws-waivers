'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import QuizForm from '@/components/QuizForm';
import type { QuizQuestion, QuizResult } from '@/types';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch quiz questions
    fetch(`/api/quiz/questions?session_id=${sessionId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load quiz questions');
        return res.json();
      })
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [sessionId]);

  const handleSubmit = async (answers: Record<number, 'A' | 'B' | 'C' | 'D'>) => {
    setSubmitting(true);

    try {
      const response = await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          answers,
        }),
      });

      if (!response.ok) throw new Error('Failed to submit quiz');

      const quizResult = await response.json();
      setResult(quizResult);
      setSubmitting(false);

      // If passed, auto-redirect after showing result
      if (quizResult.passed) {
        setTimeout(() => {
          router.push(`/waiver/${sessionId}/sign`);
        }, 3000);
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      alert('Failed to submit quiz. Please try again.');
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setLoading(true);
    // Fetch new questions
    fetch(`/api/quiz/questions?session_id=${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="bg-red-50 border border-red-300 text-red-800 px-6 py-4 rounded-lg">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Show result screen
  if (result) {
    const isPassed = result.passed;

    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className={`bg-white rounded-lg shadow-xl p-8 text-center ${isPassed ? 'border-4 border-green-500' : 'border-4 border-red-500'}`}>
            <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${isPassed ? 'bg-green-100' : 'bg-red-100'}`}>
              {isPassed ? (
                <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-16 h-16 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>

            <h1 className={`text-4xl font-bold mb-4 ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
              {isPassed ? 'Congratulations!' : 'Not Quite'}
            </h1>

            <div className="mb-6">
              <p className="text-6xl font-bold text-gray-800">{result.score}%</p>
              <p className="text-gray-600 mt-2">
                You got {result.correct_answers} out of {result.total_questions} questions correct
              </p>
            </div>

            {isPassed ? (
              <div>
                <p className="text-lg text-gray-700 mb-6">
                  You passed the safety quiz! You'll be redirected to the waiver signing page in a moment.
                </p>
                <button
                  onClick={() => router.push(`/waiver/${sessionId}/sign`)}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold text-lg px-12 py-4 rounded-lg shadow-lg transition-colors duration-200"
                >
                  Continue to Waiver Signing →
                </button>
              </div>
            ) : (
              <div>
                <p className="text-lg text-gray-700 mb-6">
                  You need 80% or higher to pass. Please review the training material and try again.
                </p>
                <button
                  onClick={handleRetry}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg px-12 py-4 rounded-lg shadow-lg transition-colors duration-200"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">
            Safety Quiz
          </h1>
          <p className="text-gray-600">
            Step 2 of 3: Test your knowledge (80% required to pass)
          </p>
        </div>

        {/* Quiz Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8">
            <p className="text-blue-800">
              <strong>Instructions:</strong> Answer all {questions.length} questions below. You need to score 80% or higher to pass. Take your time and choose the best answer for each question.
            </p>
          </div>

          <QuizForm
            questions={questions}
            onSubmit={handleSubmit}
            loading={submitting}
          />
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
