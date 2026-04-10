import React from 'react';
import { OnlineTest } from '@/types/test';
import { MdOutlineTimer, MdOutlineQuestionAnswer, MdOutlineMoneyOff } from 'react-icons/md';

interface TestCardProps {
  test: OnlineTest;
  onStart: (testId: string) => void;
  isLoading?: boolean;
}

const formatDate = (dateString?: string | Date) => {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return null;
  }
};

export default function TestCard({ test, onStart, isLoading = false }: TestCardProps) {
  return (
    <div className="bg-white rounded-lg border border-blue-400 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Card Content */}
      <div className="p-6">
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          {test.title}
        </h3>

        {/* Test Details - Single Row */}
        <div className="flex items-center justify-between text-sm text-gray-600 mb-4 pb-4 border-b border-blue-300">
          <div className="flex items-center gap-2">
            <MdOutlineTimer className="w-4 h-4 text-gray-500" />
            <span>Duration: {test.duration} min</span>
          </div>
          <div className="flex items-center gap-2">
            <MdOutlineQuestionAnswer className="w-4 h-4 text-gray-500" />
            <span>Question: {test.totalQuestions}</span>
          </div>
          <div className="flex items-center gap-2">
            <MdOutlineMoneyOff className="w-4 h-4 text-gray-500" />
            <span>Negative Marking: {test.negativeMarking}/wrong</span>
          </div>
        </div>

        {/* Started Date Badge - Purple Badge (only for completed) */}
        {test.status === 'completed' && test.startedAt && (
          <div className="mb-4">
            <span className="inline-block px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-violet-600 text-white text-xs font-semibold shadow-md">
              ⏰ {formatDate(test.startedAt)}
            </span>
          </div>
        )}

        {/* Start Button */}
        <button
          onClick={() => onStart(test._id || test.id || '')}
          disabled={isLoading || test.status === 'completed'}
          className="w-full px-6 py-2 border-2 border-blue-600 text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Starting...' : test.status === 'completed' ? 'Completed' : 'Start'}
        </button>
      </div>
    </div>
  );
}
