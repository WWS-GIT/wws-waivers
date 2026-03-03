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
    // Scroll to top on page load
    window.scrollTo(0, 0);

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
          router.push(`/waiver/${sessionId}/insurance`);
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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 mx-auto" style={{
            border: '3px solid #e8e8e8',
            borderTopColor: '#051c2c'
          }}></div>
          <p className="mt-4" style={{ color: '#141414', fontSize: '14px' }}>Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="px-6 py-4" style={{
          backgroundColor: '#fff',
          border: '3px solid #dc2626',
          color: '#dc2626'
        }}>
          <p className="font-bold uppercase" style={{ letterSpacing: '0.5px' }}>Error</p>
          <p style={{ fontSize: '14px' }}>{error}</p>
        </div>
      </div>
    );
  }

  // Show result screen
  if (result) {
    const isPassed = result.passed;

    return (
      <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="max-w-3xl mx-auto px-4 py-16">
          <div className="bg-white text-center" style={{
            padding: '50px 40px',
            border: isPassed ? '4px solid #f3d54e' : '4px solid #dc2626'
          }}>
            <div className="mx-auto mb-6 flex items-center justify-center" style={{
              width: '100px',
              height: '100px',
              backgroundColor: isPassed ? '#f3d54e' : '#dc2626',
              borderRadius: '0'
            }}>
              {isPassed ? (
                <svg className="w-16 h-16" fill="white" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-16 h-16" fill="white" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>

            <h1 className="font-bold mb-4 uppercase" style={{
              fontSize: '45px',
              fontWeight: 700,
              letterSpacing: '1px',
              color: isPassed ? '#051c2c' : '#dc2626'
            }}>
              {isPassed ? 'Congratulations!' : 'Not Quite'}
            </h1>

            <div className="mb-8">
              <p className="font-bold" style={{
                fontSize: '72px',
                color: '#051c2c',
                lineHeight: 1
              }}>{result.score}%</p>
              <p style={{
                color: '#141414',
                fontSize: '16px',
                marginTop: '15px'
              }}>
                You got {result.correct_answers} out of {result.total_questions} questions correct
              </p>
            </div>

            {isPassed ? (
              <div>
                <p className="mb-8" style={{
                  fontSize: '16px',
                  color: '#141414',
                  lineHeight: 1.8
                }}>
                  You passed the safety quiz! You'll be redirected to the insurance review in a moment.
                </p>
                <button
                  onClick={() => router.push(`/waiver/${sessionId}/insurance`)}
                  className="font-bold uppercase transition-all duration-200"
                  style={{
                    backgroundColor: '#051c2c',
                    color: '#ffffff',
                    border: '2px solid #051c2c',
                    borderRadius: '0',
                    padding: '16px 48px',
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '1px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f3d54e';
                    e.currentTarget.style.borderColor = '#f3d54e';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#051c2c';
                    e.currentTarget.style.borderColor = '#051c2c';
                  }}
                >
                  Continue to Insurance Review →
                </button>
              </div>
            ) : (
              <div>
                <p className="mb-8" style={{
                  fontSize: '16px',
                  color: '#141414',
                  lineHeight: 1.8
                }}>
                  You need 80% or higher to pass. Please review the training material and try again.
                </p>
                <button
                  onClick={handleRetry}
                  className="font-bold uppercase transition-all duration-200"
                  style={{
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    border: '2px solid #dc2626',
                    borderRadius: '0',
                    padding: '16px 48px',
                    fontSize: '15px',
                    fontWeight: 700,
                    letterSpacing: '1px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#b91c1c';
                    e.currentTarget.style.borderColor = '#b91c1c';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#dc2626';
                    e.currentTarget.style.borderColor = '#dc2626';
                  }}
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
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8" style={{ padding: '30px 0' }}>
          <div className="mb-8 flex justify-center">
            <div className="inline-block px-12 py-6" style={{
              backgroundColor: '#051c2c',
              borderRadius: '0'
            }}>
              <img
                src="/wharfside-logo.png"
                alt="Wharfside Watersports"
                style={{
                  height: '80px',
                  width: 'auto'
                }}
              />
            </div>
          </div>
          <h1 className="font-bold mb-3 uppercase" style={{
            color: '#051c2c',
            fontSize: '45px',
            fontWeight: 700,
            letterSpacing: '1px'
          }}>
            Safety Quiz
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Step 2 of 5: Test your knowledge (80% required to pass)
          </p>
        </div>

        {/* Quiz Card */}
        <div className="bg-white mb-6" style={{ padding: '40px' }}>
          <div className="p-5 mb-8" style={{
            backgroundColor: '#051c2c',
            borderLeft: '4px solid #f3d54e'
          }}>
            <p style={{ color: '#ffffff', fontSize: '15px' }}>
              <strong style={{ color: '#f3d54e' }}>INSTRUCTIONS:</strong> Answer all {questions.length} questions below. You need to score 80% or higher to pass. Take your time and choose the best answer for each question.
            </p>
          </div>

          <QuizForm
            questions={questions}
            onSubmit={handleSubmit}
            loading={submitting}
          />
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-3">
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#e8e8e8',
            borderRadius: '0'
          }}></div>
        </div>
      </div>
    </div>
  );
}
