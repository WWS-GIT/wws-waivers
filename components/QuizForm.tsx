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
        <div key={question.id} className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <h3 className="font-bold text-lg text-gray-800 mb-4">
            Question {index + 1} of {questions.length}
          </h3>
          <p className="text-gray-700 mb-4">{question.question_text}</p>

          <div className="space-y-3">
            {Object.entries(question.options).map(([key, value]) => (
              <label
                key={key}
                className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  answers[question.id] === key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={key}
                  checked={answers[question.id] === key}
                  onChange={() => handleAnswerChange(question.id, key as 'A' | 'B' | 'C' | 'D')}
                  className="mt-1 mr-3"
                />
                <span className="flex-1">
                  <strong className="text-blue-600">{key}.</strong> {value}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="text-center pt-4">
        <button
          type="submit"
          disabled={!allQuestionsAnswered || loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold text-lg px-12 py-4 rounded-lg shadow-lg transition-colors duration-200"
        >
          {loading ? 'Submitting...' : 'Submit Quiz'}
        </button>
        {!allQuestionsAnswered && (
          <p className="text-sm text-gray-500 mt-2">
            Please answer all questions before submitting
          </p>
        )}
      </div>
    </form>
  );
}
