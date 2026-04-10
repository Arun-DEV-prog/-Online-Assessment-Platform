'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/types/test';
import { Modal } from '@/components/common/Modal';
import { FormField } from './FormField';
import { SelectField } from './SelectField';
import { TextAreaField } from './TextAreaField';
import { Button } from '@/components/common';

interface QuestionFormData {
  questionText: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  options: QuestionOption[];
  explanation: string;
  marks: number;
}

interface QuestionOption {
  text: string;
  isCorrect: boolean;
}

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (question: Partial<Question>) => Promise<void>;
  question?: Question;
}

const questionTypeOptions = [
  { value: 'multiple-choice', label: '📋 Multiple Choice' },
  { value: 'true-false', label: '✓ True/False' },
  { value: 'short-answer', label: '✏️ Short Answer' },
];

const DEFAULT_FORM_DATA = {
  questionText: '',
  type: 'multiple-choice' as const,
  options: [
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
  explanation: '',
  marks: 1,
};

export function QuestionFormModal({ isOpen, onClose, onSubmit, question }: QuestionFormModalProps) {
  const [formData, setFormData] = useState<QuestionFormData>(DEFAULT_FORM_DATA);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (question) {
      setFormData({
        questionText: question.questionText || question.text || '',
        type: question.type as 'multiple-choice' | 'true-false' | 'short-answer',
        options: question.options,
        explanation: question.explanation || '',
        marks: question.marks || 1,
      });
    } else {
      setFormData(DEFAULT_FORM_DATA);
    }
    setValidationErrors({});
  }, [question, isOpen]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.questionText.trim()) {
      errors.questionText = 'Question is required';
    }

    if (formData.type === 'multiple-choice') {
      const filledOptions = formData.options.filter((opt) => opt.text.trim() !== '');
      
      if (filledOptions.length < 2) {
        errors.options = 'At least 2 options are required';
      }

      const hasCorrectAnswer = filledOptions.some((opt) => opt.isCorrect);
      if (!hasCorrectAnswer) {
        errors.options = 'At least one option must be marked as correct';
      }
    }

    if (formData.marks < 1) {
      errors.marks = 'Marks must be at least 1';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setIsLoading(true);
      
      // Filter out empty options and map to API format
      const filledOptions = formData.options
        .filter((opt) => opt.text.trim() !== '')
        .map((opt) => ({
          text: opt.text.trim(),
          isCorrect: opt.isCorrect,
        }));

      const submitData: Partial<Question> = {
        text: formData.questionText,  // Map questionText to text for API
        type: formData.type,
        marks: formData.marks,
        explanation: formData.explanation || undefined,
        options: formData.type === 'multiple-choice' ? filledOptions : undefined,
      };

      await onSubmit(submitData);
      handleClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData(DEFAULT_FORM_DATA);
    setValidationErrors({});
    onClose();
  };

  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: any) => {
    setFormData((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => {
        if (i === index) {
          return {
            ...opt,
            [field]: value,
          };
        }
        return opt;
      }),
    }));
  };

  const handleAddOption = () => {
    setFormData((prev) => ({
      ...prev,
      options: [...prev.options, { text: '', isCorrect: false }],
    }));
  };

  const handleRemoveOption = (index: number) => {
    if (formData.options.length > 2) {
      setFormData((prev) => ({
        ...prev,
        options: prev.options.filter((_, i) => i !== index),
      }));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={question ? 'Edit Question' : 'Add Question'} size="lg">
      <div className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
        {/* Question Text Section */}
        <div className="pb-4 border-b border-gray-200">
          <TextAreaField
            label="Question Text"
            placeholder="Enter your question here..."
            value={formData.questionText}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, questionText: e.target.value }));
              if (validationErrors.questionText) {
                setValidationErrors({ ...validationErrors, questionText: '' });
              }
            }}
            error={validationErrors.questionText}
            rows={3}
            required
          />
          <p className="text-xs text-gray-500 mt-1">Be clear and concise. Avoid ambiguous wording.</p>
        </div>

        {/* Type & Marks Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pb-4 border-b border-gray-200">
          <div>
            <SelectField
              label="Question Type"
              options={questionTypeOptions}
              value={formData.type}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  type: e.target.value as any,
                }))
              }
              required
            />
            <p className="text-xs text-gray-500 mt-1">Choose the format for this question</p>
          </div>

          <div>
            <FormField
              label="Marks"
              type="number"
              placeholder="e.g., 1, 5, 10"
              value={formData.marks}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  marks: parseInt(e.target.value) || 1,
                }))
              }
              error={validationErrors.marks}
              required
              min="1"
              max="100"
            />
            <p className="text-xs text-gray-500 mt-1">Points awarded for correct answer</p>
          </div>
        </div>

        {/* Options Section */}
        {formData.type === 'multiple-choice' && (
          <div className="pb-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div>
                <label className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">
                    A
                  </span>
                  Answer Options
                </label>
                <p className="text-xs text-gray-500 mt-1">Add at least 2 options. Mark correct answers.</p>
              </div>
              {validationErrors.options && (
                <p className="text-xs text-red-500 font-medium bg-red-50 px-3 py-1.5 rounded-lg">
                  ⚠️ {validationErrors.options}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    option.text.trim()
                      ? 'border-gray-200 bg-white hover:border-blue-300'
                      : 'border-dashed border-gray-300 bg-gray-50'
                  } ${option.isCorrect ? 'ring-2 ring-green-200 ring-offset-1' : ''}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {/* Option Letter Badge */}
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-bold text-gray-700 border border-gray-200">
                      {String.fromCharCode(65 + index)}
                    </div>

                    {/* Input Field */}
                    <input
                      type="text"
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      value={option.text}
                      onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 text-sm transition-all"
                    />

                    {/* Correct Answer Toggle */}
                    <label
                      className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg transition-all whitespace-nowrap ${
                        option.isCorrect
                          ? 'bg-green-50 border border-green-200'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={option.isCorrect}
                        onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                        className="w-4 h-4 text-green-600 rounded cursor-pointer"
                      />
                      <span className={`text-sm font-medium ${option.isCorrect ? 'text-green-700' : 'text-gray-600'}`}>
                        {option.isCorrect ? '✓ Correct' : 'Correct'}
                      </span>
                    </label>

                    {/* Delete Button */}
                    {formData.options.length > 2 && (
                      <button
                        onClick={() => handleRemoveOption(index)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all ml-auto sm:ml-0"
                        title="Remove option"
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
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleAddOption}
              className="w-full mt-4 border-dashed border-2 text-gray-600 hover:bg-gray-50"
            >
              <span className="text-lg mr-2">+</span> Add Another Option
            </Button>
          </div>
        )}

        {/* Explanation Section */}
        <div className="pb-4 border-b border-gray-200">
          <TextAreaField
            label="Explanation (Optional)"
            placeholder="Explain why this is the correct answer or provide helpful context..."
            value={formData.explanation}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                explanation: e.target.value,
              }))
            }
            rows={2}
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1">Helps students learn from their mistakes</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isLoading}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            isLoading={isLoading}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                {question ? 'Updating...' : 'Adding...'}
              </span>
            ) : (
              <>
                {question ? '✏️ Update Question' : '✨ Add Question'}
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
