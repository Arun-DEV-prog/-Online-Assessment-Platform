'use client';

import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';
import axiosClient from '@/lib/axiosClient';
import { OnlineTest } from '@/types/test';

interface Question {
  _id: string;
  text: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  options?: (string | { text: string; _id?: string; isCorrect?: boolean })[];
}

interface TestData {
  test: OnlineTest & { questions: Question[] };
  testResult: {
    _id: string;
    startedAt: Date;
    duration: number;
  };
}

interface Answer {
  questionId: string;
  selectedAnswer: string | string[];
}

export default function TakingTestPage() {
  const params = useParams();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const testId = params.id as string;

  const [testData, setTestData] = useState<TestData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch test data on mount
  useEffect(() => {
    if (!user) {
      router.push('/signin');
      return;
    }

    const loadTest = async () => {
      try {
        setIsLoading(true);
        const response = await axiosClient.post(`/tests/${testId}/start`);
        const data = response.data.data as TestData;
        setTestData(data);
        setTimeRemaining(data.test.duration * 60); // Convert minutes to seconds

        // Initialize answers for all questions
        const initialAnswers: Answer[] = data.test.questions.map((q: Question) => ({
          questionId: q._id,
          selectedAnswer: '',
        }));
        setAnswers(initialAnswers);
      } catch (err) {
        let message = 'Failed to load test';
        
        if (err instanceof Error) {
          message = err.message;
        } else if (typeof err === 'object' && err !== null && 'message' in err) {
          message = (err as any).message;
        }
        
        console.error('Test loading error:', err);
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadTest();
  }, [user, testId, router]);

  // Timer effect
  useEffect(() => {
    if (timeRemaining === null || timeRemaining === undefined) return;

    if (timeRemaining === 0) {
      setShowTimeoutModal(true);
      handleSubmitTest(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (answer: string | string[]) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = {
      questionId: testData!.test.questions[currentQuestionIndex]._id,
      selectedAnswer: answer,
    };
    setAnswers(newAnswers);
  };

  const handleSkipQuestion = () => {
    if (currentQuestionIndex < testData!.test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < testData!.test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Last question, show submit confirmation
      handleSubmitTest(false);
    }
  };

  const handleSubmitTest = async (isTimeout: boolean = false) => {
    try {
      setIsSubmitting(true);
      const response = await axiosClient.put(`/test-results/${testData!.testResult._id}`, {
        answers,
        isCompleted: true,
      });

      // Redirect to completion page
      router.push(`/test/${testId}/result?resultId=${response.data.data._id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit test';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading test...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Test</h2>
          <p className="text-red-600 mb-6 bg-red-50 p-4 rounded-lg">{error}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!testData || !user) {
    return null;
  }

  const currentQuestion = testData.test.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex]?.selectedAnswer || '';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-xl font-bold text-blue-600">AKIJ</div>
            <div className="text-xs text-gray-600 font-semibold">RESOURCE</div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user.name}</p>
              <p className="text-xs text-gray-600">{testData.test.title}</p>
            </div>
            <div
              className={`px-4 py-2 rounded-lg font-mono text-lg font-bold ${
                timeRemaining !== null && timeRemaining < 300
                  ? 'bg-red-100 text-red-700'
                  : 'bg-blue-100 text-blue-700'
              }`}
            >
              {timeRemaining !== null ? formatTime(timeRemaining) : '00:00'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Question Info */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Question ({currentQuestionIndex + 1}/{testData.test.questions.length})
          </h2>
          <div className="text-sm font-medium text-gray-600">
            {timeRemaining !== null ? formatTime(timeRemaining) : '00:00'} left
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-lg p-8 mb-8 shadow-sm border border-gray-200">
          {/* Question Text */}
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Q{currentQuestionIndex + 1}. {currentQuestion.text}
          </h3>

          {/* Answer Options */}
          <div className="space-y-4">
            {currentQuestion.type === 'multiple-choice' && currentQuestion.options ? (
              currentQuestion.options.map((option, idx) => {
                // Handle both string options and object options from database
                const optionText = typeof option === 'string' ? option : option.text;
                const optionKey = typeof option === 'string' ? option : option._id || idx;
                
                return (
                  <label key={optionKey} className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                    <input
                      type="checkbox"
                      name={`option-${idx}`}
                      checked={
                        Array.isArray(currentAnswer)
                          ? currentAnswer.includes(optionText)
                          : currentAnswer === optionText
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          handleAnswerChange(optionText);
                        } else {
                          handleAnswerChange('');
                        }
                      }}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="ml-3 text-gray-700">{optionText}</span>
                  </label>
                );
              })
            ) : currentQuestion.type === 'true-false' ? (
              <div className="space-y-4">
                {['True', 'False'].map((option) => (
                  <label key={option} className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                    <input
                      type="radio"
                      name="true-false"
                      value={option}
                      checked={currentAnswer === option}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="ml-3 text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Type your answer here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
              />
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-4">
          <div className="space-x-3">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Previous
            </button>
            <button
              onClick={handleSkipQuestion}
              className="px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Skip This Question
            </button>
          </div>

          {currentQuestionIndex === testData.test.questions.length - 1 ? (
            <button
              onClick={() => handleSubmitTest(false)}
              disabled={isSubmitting}
              className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Test'}
            </button>
          ) : (
            <button
              onClick={handleNextQuestion}
              className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Save &amp; Continue
            </button>
          )}
        </div>
      </main>

      {/* Timeout Modal */}
      {showTimeoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 text-center max-w-md">
            <div className="mb-4 flex justify-center">
              <div className="text-5xl">⏰</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Timeout!</h3>
            <p className="text-gray-600 mb-6">
              Your exam time has been finished. Your answers have been automatically submitted. Thank you for participating.
            </p>
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
