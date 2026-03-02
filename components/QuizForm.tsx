'use client';

import { useState } from 'react';
import type { QuizQuestion } from '@/types';

interface QuizFormProps {
  questions: QuizQuestion[];
  onSubmit: (answers: Record<number, 'A' | 'B' | 'C' | 'D'>) => void;
  loading?: boolean;
}

export default function QuizForm({ questions, onSubmit, loading = false }: QuizFormProps) {
  const [answers, setAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});

  const handleAnswerChange = (questionId: number, answer: 'A' | 'B' | 'C' | 'D') => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(answers);
  };

  const allQuestionsAnswered = questions.every((q) => answers[q.id] !== undefined);

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {questions.map((question, index) => (
        <div key={question.id} className="p-6" style={{
          backgroundColor: '#fcf8f5',
          border: '2px solid #e8e8e8',
          borderRadius: '0'
        }}>
          <h3 className="font-bold mb-4 uppercase" style={{
            color: '#051c2c',
            fontSize: '16px',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}>
            Question {index + 1} of {questions.length}
          </h3>
          <p className="mb-4" style={{
            color: '#141414',
            fontSize: '15px',
            lineHeight: 1.7
          }}>{question.question_text}</p>

          <div className="space-y-3">
            {Object.entries(question.options).map(([key, value]) => (
              <label
                key={key}
                className="flex items-start p-4 cursor-pointer transition-all"
                style={{
                  border: answers[question.id] === key ? '2px solid #f3d54e' : '2px solid #e8e8e8',
                  backgroundColor: answers[question.id] === key ? '#ffffff' : '#ffffff',
                  borderRadius: '0'
                }}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={key}
                  checked={answers[question.id] === key}
                  onChange={() => handleAnswerChange(question.id, key as 'A' | 'B' | 'C' | 'D')}
                  className="mt-1 mr-3"
                  style={{
                    accentColor: '#f3d54e'
                  }}
                />
                <span className="flex-1" style={{
                  color: '#141414',
                  fontSize: '14px'
                }}>
                  <strong style={{ color: '#051c2c' }}>{key}.</strong> {value}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="text-center" style={{ paddingTop: '30px' }}>
        <button
          type="submit"
          disabled={!allQuestionsAnswered || loading}
          className="font-bold uppercase transition-all duration-200"
          style={{
            backgroundColor: allQuestionsAnswered && !loading ? '#051c2c' : '#9ca3af',
            color: '#ffffff',
            border: allQuestionsAnswered && !loading ? '2px solid #051c2c' : '2px solid #9ca3af',
            borderRadius: '0',
            padding: '16px 48px',
            fontSize: '15px',
            fontWeight: 700,
            letterSpacing: '1px',
            cursor: allQuestionsAnswered && !loading ? 'pointer' : 'not-allowed'
          }}
          onMouseEnter={(e) => {
            if (allQuestionsAnswered && !loading) {
              e.currentTarget.style.backgroundColor = '#f3d54e';
              e.currentTarget.style.borderColor = '#f3d54e';
            }
          }}
          onMouseLeave={(e) => {
            if (allQuestionsAnswered && !loading) {
              e.currentTarget.style.backgroundColor = '#051c2c';
              e.currentTarget.style.borderColor = '#051c2c';
            }
          }}
        >
          {loading ? 'Submitting...' : 'Submit Quiz'}
        </button>
        {!allQuestionsAnswered && (
          <p className="mt-3" style={{
            fontSize: '13px',
            color: '#141414',
            fontStyle: 'italic'
          }}>
            Please answer all questions before submitting
          </p>
        )}
      </div>
    </form>
  );
}
