import { useState, useCallback } from 'react';
import axiosClient from '@/lib/axiosClient';
import { OnlineTest } from '@/types/test';

interface UseTestManagementOptions {
  onSuccess?: (message: string) => void;
  onError?: (error: string) => void;
}

export function useTestManagement({ onSuccess, onError }: UseTestManagementOptions = {}) {
  const [tests, setTests] = useState<OnlineTest[]>([]);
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

  const fetchTests = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Add isEmployer=true flag to get tests created by the employer
      const response = await axiosClient.get<any>('/tests?isEmployer=true');
      const testData = response.data?.data || [];
      setTests(Array.isArray(testData) ? testData : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch tests';
      setErrorMessage(message);
      setTests([]); // Reset tests on error
    } finally {
      setIsLoading(false);
    }
  }, [setErrorMessage]);

  const createTest = useCallback(
    async (testData: Partial<OnlineTest>) => {
      try {
        setIsLoading(true);
        const response = await axiosClient.post<{ data: OnlineTest }>('/tests', testData);
        setTests((prev) => [...prev, response.data.data]);
        setSuccessMessage('Test created successfully');
        return response.data.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create test';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [setErrorMessage, setSuccessMessage]
  );

  const updateTest = useCallback(
    async (testId: string, testData: Partial<OnlineTest>) => {
      try {
        setIsLoading(true);
        const response = await axiosClient.put<{ data: OnlineTest }>(`/tests/${testId}`, testData);
        setTests((prev) =>
          prev.map((test) => (test._id === testId ? response.data.data : test))
        );
        setSuccessMessage('Test updated successfully');
        return response.data.data;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update test';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [setErrorMessage, setSuccessMessage]
  );

  const deleteTest = useCallback(
    async (testId: string) => {
      try {
        setIsLoading(true);
        await axiosClient.delete(`/tests/${testId}`);
        setTests((prev) => prev.filter((test) => test._id !== testId));
        setSuccessMessage('Test deleted successfully');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete test';
        setErrorMessage(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [setErrorMessage, setSuccessMessage]
  );

  const publishTest = useCallback(
    async (testId: string) => {
      return updateTest(testId, { isPublished: true });
    },
    [updateTest]
  );

  const unpublishTest = useCallback(
    async (testId: string) => {
      return updateTest(testId, { isPublished: false });
    },
    [updateTest]
  );

  return {
    tests,
    isLoading,
    error,
    fetchTests,
    createTest,
    updateTest,
    deleteTest,
    publishTest,
    unpublishTest,
  };
}
