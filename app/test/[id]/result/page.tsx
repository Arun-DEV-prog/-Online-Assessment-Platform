'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';
import axiosClient from '@/lib/axiosClient';

interface TestCompletionData {
  _id: string;
  testId: {
    title: string;
    description?: string;
  };
  score: number;
  totalMarks: number;
  percentage: number;
  isPassed: boolean;
  duration: number;
  completedAt: string;
}

export default function TestResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const resultId = searchParams.get('resultId');

  const [result, setResult] = useState<TestCompletionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push('/signin');
      return;
    }

    if (!resultId) {
      setError('Result ID not found');
      return;
    }

    const fetchResult = async () => {
      try {
        setIsLoading(true);
        const response = await axiosClient.get(`/test-results/${resultId}`);
        setResult(response.data.data);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load result';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResult();
  }, [user, resultId, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading result...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error || 'Failed to load test result'}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-blue-50 to-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-xl font-bold text-blue-600">AKIJ</div>
            <div className="text-xs text-gray-600 font-semibold">RESOURCE</div>
          </div>
          <p className="text-sm text-gray-600">Test Results</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-16">
        {/* Success Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header with gradient */}
          <div className="h-2 bg-linear-to-r from-blue-600 to-blue-500"></div>

          {/* Content */}
          <div className="p-8 text-center">
            {/* Success Icon */}
            <div className="flex justify-center mb-6">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 bg-green-100 rounded-full"></div>
                <div className="absolute inset-2 bg-green-50 rounded-full flex items-center justify-center">
                  <svg
                    className="w-10 h-10 text-green-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Test Completed</h1>

            {/* Message */}
            <p className="text-gray-600 mb-8">
              Congratulations {user?.name}! You have completed the{' '}
              <span className="font-semibold">{result.testId.title}</span>. Thank you for
              participating.
            </p>

            {/* Results Grid */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {/* Score */}
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Your Score</p>
                <p className="text-3xl font-bold text-blue-600">{result.score}</p>
                <p className="text-xs text-gray-500">out of {result.totalMarks}</p>
              </div>

              {/* Percentage */}
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Percentage</p>
                <p className="text-3xl font-bold text-green-600">
                  {result.percentage.toFixed(1)}%
                </p>
              </div>

              {/* Status */}
              <div
                className={`rounded-lg p-4 ${
                  result.isPassed ? 'bg-green-50' : 'bg-red-50'
                }`}
              >
                <p className="text-sm text-gray-600 mb-1">Status</p>
                <p
                  className={`text-3xl font-bold ${
                    result.isPassed ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {result.isPassed ? '✓ Passed' : '✗ Not Passed'}
                </p>
              </div>
            </div>

            {/* Time Taken */}
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
              <p className="text-sm text-gray-600">Time Taken</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatDuration(result.duration)}
              </p>
            </div>

            {/* Performance Message */}
            <div className="mb-8">
              {result.percentage >= 80 ? (
                <p className="text-green-600 font-medium">
                  🌟 Outstanding performance! You have done exceptionally well.
                </p>
              ) : result.percentage >= 60 ? (
                <p className="text-blue-600 font-medium">
                  👍 Good job! You have passed the test with a good score.
                </p>
              ) : (
                <p className="text-gray-600 font-medium">
                  📚 Thank you for your participation. Consider reviewing the material for
                  improvement.
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                Back to Dashboard
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                View Other Tests
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <p>Result ID: {result._id}</p>
          <p className="mt-2">Completed on: {new Date(result.completedAt).toLocaleString()}</p>
        </div>
      </main>
    </div>
  );
}
