'use client';

import { useState, useEffect } from 'react';
import { useMultiStepForm } from '@/hooks/useMultiStepForm';
import { OnlineTest } from '@/types/test';
import { FormField } from './FormField';
import { SelectField } from './SelectField';
import { TextAreaField } from './TextAreaField';
import { Button } from '@/components/common';
import { QuestionFormModal } from './QuestionFormModal';
import axiosClient from '@/lib/axiosClient';

const INITIAL_TEST_DATA: Partial<OnlineTest> = {
  title: '',
  description: '',
  category: 'programming',
  difficulty: 'medium',
  duration: 30,
  totalQuestions: 0,
  totalCandidates: 0,
  totalSlots: 0,
  passingScore: 60,
  negativeMarking: 0,
  isPublished: false,
  scheduledStartTime: '',
  scheduledEndTime: '',
};

const categoryOptions = [
  { value: 'management', label: 'Management' },
  { value: 'technical', label: 'Technical' },
  { value: 'programming', label: 'Programming' },
  { value: 'psychometric', label: 'Psychometric' },
  { value: 'aptitude', label: 'Aptitude' },
  { value: 'english', label: 'English' },
];

const difficultyOptions = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

interface QuestionData {
  _id?: string;
  text: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  marks: number;
  options: Array<{
    text: string;
    isCorrect: boolean;
  }>;
  correctAnswer?: string;
  explanation?: string;
}

interface CreateTestFormProps {
  initialData?: Partial<OnlineTest>;
  onSubmit: (data: Partial<OnlineTest>) => Promise<void>;
  onCancel?: () => void;
}

export function CreateTestForm({ initialData, onSubmit, onCancel }: CreateTestFormProps) {
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [testId, setTestId] = useState<string | null>(initialData?._id as string || null);
  const [isSavingTest, setIsSavingTest] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionData | null>(null);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number | null>(null);

  const {
    currentStep,
    formData,
    isLoading,
    error,
    updateField,
    nextStep,
    prevStep,
  } = useMultiStepForm({
    initialData: initialData || INITIAL_TEST_DATA,
    onSubmit: async (data) => {
      try {
        setIsSavingTest(true);
        setSaveError(null);

        // Save test to database
        let savedTestId = testId;

        if (!savedTestId) {
          // Create new test
          const response = await axiosClient.post('/tests', data);
          savedTestId = response.data.data._id;
          setTestId(savedTestId);
        } else {
          // Update existing test
          await axiosClient.put(`/tests/${savedTestId}`, data);
        }

        // Save all questions
        for (const question of questions) {
          if (!question._id) {
            // New question
            await axiosClient.post(`/tests/${savedTestId}/questions`, question);
          }
        }

        await onSubmit(data);
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to save test';
        setSaveError(message);
        throw new Error(message);
      } finally {
        setIsSavingTest(false);
      }
    },
    totalSteps: 2,
  });

  // Load questions if editing existing test
  useEffect(() => {
    const load = async () => {
      if (testId) {
        try {
          const response = await axiosClient.get(`/tests/${testId}/questions`);
          setQuestions(response.data.data || []);
        } catch (error) {
          console.error('Error loading questions:', error);
        }
      }
    };
    load();
  }, [testId]);

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title || formData.title.trim().length < 5) {
      errors.title = 'Title must be at least 5 characters';
    }
    if (!formData.category) {
      errors.category = 'Category is required';
    }
    if (!formData.difficulty) {
      errors.difficulty = 'Difficulty is required';
    }
    if (!formData.duration || formData.duration < 1 || formData.duration > 480) {
      errors.duration = 'Duration must be between 1 and 480 minutes';
    }
    if (formData.passingScore! < 0 || formData.passingScore! > 100) {
      errors.passingScore = 'Passing score must be between 0 and 100';
    }
    if (formData.scheduledStartTime && !formData.scheduledEndTime) {
      errors.scheduledEndTime = 'End time is required when start time is set';
    }
    if (formData.scheduledStartTime && formData.scheduledEndTime) {
      const startTime = new Date(formData.scheduledStartTime);
      const endTime = new Date(formData.scheduledEndTime);
      if (endTime <= startTime) {
        errors.scheduledEndTime = 'End time must be after start time';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      if (!validateStep1()) {
        return;
      }
      // Save test before moving to questions step
      try {
        setIsSavingTest(true);
        setSaveError(null);

        if (!testId) {
          const response = await axiosClient.post('/tests', formData);
          setTestId(response.data.data._id);
        } else {
          await axiosClient.put(`/tests/${testId}`, formData);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to save test';
        setSaveError(message);
        return;
      } finally {
        setIsSavingTest(false);
      }
    }
    nextStep();
  };

  const handleAddQuestion = () => {
    setSelectedQuestion(null);
    setSelectedQuestionIndex(null);
    setIsQuestionModalOpen(true);
  };

  const handleEditQuestion = (index: number) => {
    setSelectedQuestion(questions[index]);
    setSelectedQuestionIndex(index);
    setIsQuestionModalOpen(true);
  };

  const handleQuestionSubmit = async (questionData: Partial<QuestionData>) => {
    try {
      if (selectedQuestionIndex !== null) {
        // Update existing question
        const question = questions[selectedQuestionIndex];
        if (question._id) {
          await axiosClient.put(`/tests/${testId}/questions/${question._id}`, questionData);
        }
        const updatedQuestions = [...questions];
        updatedQuestions[selectedQuestionIndex] = { ...question, ...questionData } as QuestionData;
        setQuestions(updatedQuestions);
      } else {
        // Add new question
        if (testId) {
          const response = await axiosClient.post(`/tests/${testId}/questions`, questionData);
          setQuestions([...questions, { ...questionData, _id: response.data.data._id } as QuestionData]);
        } else {
          setQuestions([...questions, questionData as QuestionData]);
        }
      }
      setIsQuestionModalOpen(false);
      setSelectedQuestion(null);
      setSelectedQuestionIndex(null);
    } catch (error) {
      console.error('Error saving question:', error);
      const message = error instanceof Error ? error.message : 'Failed to save question';
      alert(message);
    }
  };

  const handleRemoveQuestion = async (index: number) => {
    const question = questions[index];
    try {
      if (question._id) {
        await axiosClient.delete(`/tests/${testId}/questions/${question._id}`);
      }
      setQuestions(questions.filter((_, i) => i !== index));
    } catch (error) {
      console.error('Error removing question:', error);
      const message = error instanceof Error ? error.message : 'Failed to remove question';
      alert(message);
    }
  };

  const handleQuestionModalClose = () => {
    setIsQuestionModalOpen(false);
    setSelectedQuestion(null);
    setSelectedQuestionIndex(null);
  };

  return (
    <div className="w-full">
      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8 px-6">
        <div className="flex items-center space-x-4 flex-1">
          {[1, 2].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-semibold
                  ${step === currentStep ? 'bg-blue-600 text-white' : step < currentStep ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-700'}
                `}
              >
                {step < currentStep ? '✓' : step}
              </div>
              <span className="ml-2 text-sm font-medium text-gray-700">
                {step === 1 ? 'Basic Info' : 'Questions'}
              </span>
              {step < 2 && (
                <div className={`ml-4 h-1 w-16 ${step < currentStep ? 'bg-green-600' : 'bg-gray-300'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Messages */}
      {(error || saveError) && (
        <div className="mb-6 px-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error || saveError}
        </div>
      )}

      {/* Form Content */}
      <div className="px-6 py-4">
        {currentStep === 1 ? (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>

            <FormField
              label="Online Test Title"
              placeholder="Enter online test title"
              value={formData.title || ''}
              onChange={(e) => {
                updateField('title', e.target.value);
                if (validationErrors.title) {
                  setValidationErrors({ ...validationErrors, title: '' });
                }
              }}
              error={validationErrors.title}
              required
            />

            <TextAreaField
              label="Description"
              placeholder="Enter test description"
              value={formData.description || ''}
              onChange={(e) => updateField('description', e.target.value)}
              rows={3}
              maxLength={500}
            />

            <div className="grid grid-cols-2 gap-6">
              <SelectField
                label="Category"
                options={categoryOptions}
                value={formData.category || ''}
                onChange={(e) => updateField('category', e.target.value)}
                error={validationErrors.category}
                required
              />

              <SelectField
                label="Difficulty"
                options={difficultyOptions}
                value={formData.difficulty || ''}
                onChange={(e) => updateField('difficulty', e.target.value)}
                error={validationErrors.difficulty}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                label="Total Candidates"
                type="number"
                placeholder="Enter total candidates"
                value={formData.totalCandidates || ''}
                onChange={(e) => updateField('totalCandidates', parseInt(e.target.value) || 0)}
                required
              />

              <FormField
                label="Total Slots"
                type="number"
                placeholder="Enter exam slots"
                value={formData.totalSlots || ''}
                onChange={(e) => updateField('totalSlots', parseInt(e.target.value) || 0)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                label="Total Question Set"
                type="number"
                placeholder="Enter total questions"
                value={formData.totalQuestions || ''}
                onChange={(e) => updateField('totalQuestions', parseInt(e.target.value) || 0)}
                required
              />

              <FormField
                label="Duration (minutes)"
                type="number"
                placeholder="Enter duration"
                value={formData.duration || ''}
                onChange={(e) => {
                  updateField('duration', parseInt(e.target.value) || 0);
                  if (validationErrors.duration) {
                    setValidationErrors({ ...validationErrors, duration: '' });
                  }
                }}
                error={validationErrors.duration}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                label="Passing Score (%)"
                type="number"
                placeholder="Enter passing score"
                value={formData.passingScore || ''}
                onChange={(e) => {
                  updateField('passingScore', parseInt(e.target.value) || 0);
                  if (validationErrors.passingScore) {
                    setValidationErrors({ ...validationErrors, passingScore: '' });
                  }
                }}
                error={validationErrors.passingScore}
                required
              />

              <FormField
                label="Negative Marking"
                type="number"
                step="0.25"
                placeholder="e.g., -0.25"
                value={formData.negativeMarking || ''}
                onChange={(e) => updateField('negativeMarking', parseFloat(e.target.value) || 0)}
              />
            </div>

            <h3 className="text-md font-semibold text-gray-900 mt-8">Exam Schedule</h3>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                label="Start Time"
                type="datetime-local"
                value={
                  formData.scheduledStartTime
                    ? new Date(formData.scheduledStartTime).toISOString().slice(0, 16)
                    : ''
                }
                onChange={(e) => {
                  const value = e.target.value ? new Date(e.target.value).toISOString() : '';
                  updateField('scheduledStartTime', value);
                  if (validationErrors.scheduledStartTime) {
                    setValidationErrors({ ...validationErrors, scheduledStartTime: '' });
                  }
                }}
                error={validationErrors.scheduledStartTime}
              />

              <FormField
                label="End Time"
                type="datetime-local"
                value={
                  formData.scheduledEndTime
                    ? new Date(formData.scheduledEndTime).toISOString().slice(0, 16)
                    : ''
                }
                onChange={(e) => {
                  const value = e.target.value ? new Date(e.target.value).toISOString() : '';
                  updateField('scheduledEndTime', value);
                  if (validationErrors.scheduledEndTime) {
                    setValidationErrors({ ...validationErrors, scheduledEndTime: '' });
                  }
                }}
                error={validationErrors.scheduledEndTime}
              />
            </div>

            <div className="pt-4 border-t border-gray-300 mt-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPublished || false}
                  onChange={(e) => updateField('isPublished', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="font-medium text-gray-900">Publish Test</span>
                  <p className="text-sm text-gray-600">Published tests will be visible to candidates on their dashboard</p>
                </div>
              </label>
            </div>
          </div>
        ) : (
          <div className="w-full">
            {/* Questions List */}
            <div className="space-y-6">
              {questions.length > 0 ? (
                questions.map((question, index) => (
                  <div key={question._id} className="border border-gray-300 rounded-lg overflow-hidden">
                    {/* Question Header */}
                    <div className="bg-gray-50 border-b border-gray-300 px-6 py-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <h3 className="text-base font-semibold text-gray-900">Question {index + 1}</h3>
                        <span className="text-xs bg-white border border-gray-300 rounded px-2 py-1 text-gray-700">
                          {question.type === 'multiple-choice' ? 'MCQs' : question.type === 'true-false' ? 'True/False' : 'Short Answer'}
                        </span>
                      </div>
                      <span className="text-xs bg-white border border-gray-300 rounded px-2 py-1 text-gray-700">
                        {index + 1} of {questions.length}
                      </span>
                    </div>

                    {/* Question Content */}
                    <div className="px-6 py-6 space-y-5">
                      <div>
                        <h4 className="text-base font-medium text-gray-900 mb-4">{question.text}</h4>

                        {question.type === 'multiple-choice' ? (
                          <div className="space-y-3">
                            {question.options.map((option, oIndex) => (
                              <div
                                key={oIndex}
                                className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200 hover:border-gray-300"
                              >
                                <span className="text-sm font-medium text-gray-700 min-w-fit">
                                  {String.fromCharCode(65 + oIndex)}.
                                </span>
                                <span className="text-sm text-gray-700 flex-1">{option.text}</span>
                                {option.isCorrect && (
                                  <svg className="w-5 h-5 text-green-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : question.type === 'true-false' ? (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-700">Correct Answer: {question.correctAnswer === 'true' ? 'True' : 'False'}</p>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-sm text-gray-700">{question.explanation || 'No explanation provided'}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Question Footer */}
                    <div className="border-t border-gray-300 px-6 py-4 flex items-center justify-between bg-gray-50">
                      <span className="text-xs text-gray-600">Marks: {question.marks}</span>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEditQuestion(index)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleRemoveQuestion(index)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-gray-600 text-lg font-medium mb-2">No questions added</p>
                  <p className="text-gray-500 text-sm">Click &quot;Add Question&quot; below to get started</p>
                </div>
              )}
            </div>

            {/* Add Question Button */}
            <div className="mt-8">
              <button
                onClick={handleAddQuestion}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
              >
                + Add Question
              </button>
            </div>

            {/* Question Form Modal */}
            <QuestionFormModal
              isOpen={isQuestionModalOpen}
              onClose={() => {
                setIsQuestionModalOpen(false);
                setSelectedQuestion(null);
                setSelectedQuestionIndex(null);
              }}
              onSubmit={handleQuestionSubmit}
              question={selectedQuestion as any}
            />
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex justify-between items-center border-t px-6 py-4 bg-gray-50">
        <Button variant="secondary" size="md" onClick={onCancel} disabled={isLoading || isSavingTest}>
          Cancel
        </Button>

        <div className="flex gap-3">
          {currentStep > 1 && (
            <Button
              variant="secondary"
              size="md"
              onClick={prevStep}
              disabled={isLoading || isSavingTest}
            >
              Previous
            </Button>
          )}

          {currentStep < 2 && (
            <Button
              variant="primary"
              size="md"
              onClick={handleNext}
              disabled={isLoading || isSavingTest}
            >
              {isSavingTest ? 'Saving...' : 'Next'}
            </Button>
          )}

          {currentStep === 2 && (
            <Button
              variant="primary"
              size="md"
              onClick={async () => {
                try {
                  setIsSavingTest(true);
                  setSaveError(null);
                  await axiosClient.put(`/tests/${testId}`, formData);
                  await onSubmit(formData);
                } catch (error: unknown) {
                  console.error('Error saving test:', error);
                  const message = error instanceof Error ? error.message : 'Failed to save test';
                  setSaveError(message);
                } finally {
                  setIsSavingTest(false);
                }
              }}
              disabled={isLoading || isSavingTest}
            >
              {isLoading || isSavingTest ? 'Saving...' : 'Save Test'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

