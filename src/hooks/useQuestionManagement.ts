import { useState, useCallback } from 'react';
import axiosClient from '@/lib/axiosClient';
import { Question } from '@/types/test';

interface UseQuestionManagementOptions {
  testId?: string;
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export function useQuestionManagement({
  testId,
  onSuccess,
  onError,
}: UseQuestionManagementOptions = {}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setErrorMessage = useCallback(
    (message: string) => {
      setError(message);
      onError?.(message);
    },
    [onError]
  );

  const setSuccessMessage = useCallback(
    (message: string) => {
      setError(null);
      onSuccess?.(message);
    },
    [onSuccess]
  );

  const fetchQuestions = useCallback(async (id?: string) => {
    const testId_ = id || testId;
    if (!testId_) {
      setErrorMessage('Test ID is required');
      return;
    }

    try {
      setIsLoading(true);
      const response = await axiosClient.get<{ data: Question[] }>(
        `/tests/${testId_}/questions`
      );
      setQuestions(response.data.data || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch questions';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, [testId, setErrorMessage]);

  const addQuestion = useCallback(
    async (questionData: Partial<Question>) => {
      if (!testId) {
        setErrorMessage('Test ID is required');
        return;
      }

      try {
        setIsLoading(true);
        const response = await axiosClient.post<{ data: Question }>(
          `/tests/${testId}/questions`,
          questionData
        );
        setQuestions((prev) => [...prev, response.data.data]);
        setSuccessMessage('Question added successfully');
        return response.data.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add question';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [testId, setErrorMessage, setSuccessMessage]
  );

  const updateQuestion = useCallback(
    async (questionId: string, questionData: Partial<Question>) => {
      if (!testId) {
        setErrorMessage('Test ID is required');
        return;
      }

      try {
        setIsLoading(true);
        const response = await axiosClient.put<{ data: Question }>(
          `/tests/${testId}/questions/${questionId}`,
          questionData
        );
        setQuestions((prev) =>
          prev.map((q) => (q._id === questionId ? response.data.data : q))
        );
        setSuccessMessage('Question updated successfully');
        return response.data.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update question';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [testId, setErrorMessage, setSuccessMessage]
  );

  const deleteQuestion = useCallback(
    async (questionId: string) => {
      if (!testId) {
        setErrorMessage('Test ID is required');
        return;
      }

      try {
        setIsLoading(true);
        await axiosClient.delete(`/tests/${testId}/questions/${questionId}`);
        setQuestions((prev) => prev.filter((q) => q._id !== questionId));
        setSuccessMessage('Question deleted successfully');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete question';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [testId, setErrorMessage, setSuccessMessage]
  );

  return {
    questions,
    isLoading,
    error,
    fetchQuestions,
    addQuestion,
    updateQuestion,
    deleteQuestion,
  };
}
