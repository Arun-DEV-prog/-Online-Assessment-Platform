'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/types/test';
import { useQuestionManagement } from '@/hooks/useQuestionManagement';
import { QuestionFormModal } from './QuestionFormModal';
import { Button } from '@/components/common';

interface QuestionsManagementProps {
  testId: string;
  onBack?: () => void;
}

export function QuestionsManagement({ testId, onBack }: QuestionsManagementProps) {
  const {
    questions,
    isLoading,
    error,
    fetchQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
  } = useQuestionManagement({ testId });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleAddClick = () => {
    setSelectedQuestion(undefined);
    setIsModalOpen(true);
  };

  const handleEditClick = (question: Question) => {
    setSelectedQuestion(question);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (questionData: Partial<Question>) => {
    if (selectedQuestion) {
      await updateQuestion(selectedQuestion._id!, questionData);
    } else {
      await addQuestion(questionData);
    }
    setIsModalOpen(false);
    setSelectedQuestion(undefined);
  };

  const handleDeleteClick = async (questionId: string) => {
    if (deleteConfirm === questionId) {
      await deleteQuestion(questionId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(questionId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Questions ({questions.length})</h2>
          <p className="text-sm text-gray-600 mt-1">Manage exam questions</p>
        </div>
        <Button variant="primary" onClick={handleAddClick} disabled={isLoading}>
          + Add Question
        </Button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {isLoading && questions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600">Loading questions...</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-600 mb-4">No questions added yet</p>
            <Button variant="primary" size="sm" onClick={handleAddClick}>
              Add First Question
            </Button>
          </div>
        ) : (
          questions.map((question, index) => (
            <div
              key={question._id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-baseline gap-3">
                    <span className="text-sm font-semibold text-blue-600">Q{index + 1}</span>
                    <h3 className="text-base font-medium text-gray-900">{question.questionText}</h3>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4">
                    <div className="text-sm">
                      <span className="text-gray-600">Type: </span>
                      <span className="font-medium text-gray-900 capitalize">
                        {question.type.replace('-', ' ')}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-gray-600">Marks: </span>
                      <span className="font-medium text-gray-900">{question.marks}</span>
                    </div>
                    {question.type === 'multiple-choice' && (
                      <div className="text-sm">
                        <span className="text-gray-600">Options: </span>
                        <span className="font-medium text-gray-900">{question.options.length}</span>
                      </div>
                    )}
                  </div>

                  {question.type === 'multiple-choice' && (
                    <div className="mt-3 space-y-1">
                      {question.options.map((option, i) => (
                        <div key={i} className="text-sm text-gray-700 flex items-center gap-2">
                          <span className="text-gray-500">
                            {String.fromCharCode(65 + i)}.
                          </span>
                          <span>{option.text}</span>
                          {option.isCorrect && (
                            <span className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs font-medium">
                              ✓ Correct
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {question.explanation && (
                    <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">Explanation: </span>
                        {question.explanation}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEditClick(question)}
                    disabled={isLoading}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Edit"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>

                  <button
                    onClick={() => handleDeleteClick(question._id!)}
                    disabled={isLoading}
                    className={`p-2 rounded-lg transition-colors disabled:opacity-50 ${
                      deleteConfirm === question._id
                        ? 'bg-red-500 text-white'
                        : 'text-red-600 hover:bg-red-50'
                    }`}
                    title="Delete"
                  >
                    {deleteConfirm === question._id ? (
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M6.707 6.707a1 1 0 010 1.414L7.414 9l-0.707 0.707a1 1 0 111.414 1.414L8.828 10.414l0.707 0.707a1 1 0 11-1.414 1.414L7.414 11.828l-0.707 0.707a1 1 0 01-1.414-1.414L5.586 9l-0.707-0.707a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal */}
      <QuestionFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedQuestion(undefined);
        }}
        onSubmit={handleFormSubmit}
        question={selectedQuestion}
      />

      {/* Back Button */}
      {onBack && (
        <div className="flex justify-start pt-6 border-t">
          <Button variant="secondary" onClick={onBack}>
            ← Back to Dashboard
          </Button>
        </div>
      )}
    </div>
  );
}
