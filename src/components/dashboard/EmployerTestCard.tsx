import { OnlineTest } from '@/types/test';
import { Button } from '@/components/common';
import { useState } from 'react';

interface TestCardProps {
  test: OnlineTest;
  onViewCandidates?: (testId: string) => void;
  onEdit?: (test: OnlineTest) => void;
  onDelete?: (testId: string) => void;
  onManageQuestions?: (testId: string) => void;
  deleteConfirmId?: string | null;
}

export function EmployerTestCard({
  test,
  onViewCandidates,
  onEdit,
  onDelete,
  onManageQuestions,
  deleteConfirmId,
}: TestCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow overflow-hidden">
      {/* Card Body */}
      <div className="p-6 space-y-4">
        {/* Title */}
        <h3 className="text-base font-semibold text-gray-900">
          {test.title}
        </h3>

        {/* Stats Row */}
        <div className="flex items-center gap-8 text-sm">
          {/* Candidates */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {test.totalCandidates ?? 0}
              </p>
              <p className="text-xs text-gray-500">Candidates</p>
            </div>
          </div>

          {/* Question Set */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path
                  fillRule="evenodd"
                  d="M4 5a2 2 0 012-2 1 1 0 000-2H2a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2h-2a1 1 0 000 2h2v14H2V5z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {test.totalQuestions ?? 0}
              </p>
              <p className="text-xs text-gray-500">Question Set</p>
            </div>
          </div>

          {/* Exam Slots */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-gray-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-gray-900">
                {test.totalSlots ?? 0}
              </p>
              <p className="text-xs text-gray-500">Exam Slots</p>
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2 py-2 px-3 rounded-lg bg-gray-50 mb-4">
          <div className={`w-2 h-2 rounded-full ${test.isPublished ? 'bg-green-600' : 'bg-gray-400'}`} />
          <span className="text-sm font-medium text-gray-700">
            {test.isPublished ? 'Published' : 'Draft'}
          </span>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onManageQuestions?.(test._id!)}
          >
            Questions
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit?.(test)}
          >
            Edit
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onViewCandidates?.(test._id!)}
            className="col-span-2"
          >
            View Candidates ({test.totalCandidates ?? 0})
          </Button>
          {deleteConfirmId === test._id ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onDelete?.(test._id!)}
                className="col-span-1 !text-red-600 hover:!bg-red-50"
              >
                Confirm
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled
                className="col-span-1 !text-gray-600"
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDelete?.(test._id!)}
              className="col-span-2 !text-red-600 hover:!bg-red-50"
            >
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
