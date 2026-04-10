import React from 'react';
import { OnlineTest } from '@/types/test';

interface TestCardProps {
  test: OnlineTest;
  onStart: (testId: string) => void;
  isLoading?: boolean;
}

export default function TestCard({ test, onStart, isLoading = false }: TestCardProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Card Content */}
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 line-clamp-2">
          {test.title}
        </h3>

        {/* Test Details */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>Duration: {test.duration} min</span>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>Questions: {test.totalQuestions}</span>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg
              className="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>Negative Marking: {test.negativeMarking}/wrong</span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="mb-6">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
              test.status === 'available'
                ? 'bg-green-50 text-green-700'
                : test.status === 'completed'
                ? 'bg-gray-50 text-gray-700'
                : 'bg-blue-50 text-blue-700'
            }`}
          >
            {test.status === 'available'
              ? 'Available'
              : test.status === 'completed'
              ? `Score: ${test.score}%`
              : 'In Progress'}
          </span>
        </div>

        {/* Start Button */}
        <button
          onClick={() => onStart(test._id || test.id || '')}
          disabled={isLoading || test.status === 'completed'}
          className="w-full px-6 py-2.5 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Starting...' : test.status === 'completed' ? 'Completed' : 'Start'}
        </button>
      </div>
    </div>
  );
}
