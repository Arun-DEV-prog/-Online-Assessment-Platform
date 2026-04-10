import { useState, useCallback } from 'react';

interface UseMultiStepFormOptions<T> {
  initialData: T;
  onSubmit: (data: T) => Promise<void>;
  totalSteps: number;
}

export function useMultiStepForm<T extends Record<string, any>>({
  initialData,
  onSubmit,
  totalSteps,
}: UseMultiStepFormOptions<T>) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<T>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = useCallback((field: keyof T, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError(null);
  }, []);

  const updateFields = useCallback((updates: Partial<T>) => {
    setFormData((prev) => ({
      ...prev,
      ...updates,
    }));
    setError(null);
  }, []);

  const nextStep = useCallback(() => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    }
  }, [currentStep, totalSteps]);

  const prevStep = useCallback(() => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const goToStep = useCallback((step: number) => {
    if (step >= 1 && step <= totalSteps) {
      setCurrentStep(step);
    }
  }, [totalSteps]);

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [formData, onSubmit]);

  const reset = useCallback(() => {
    setCurrentStep(1);
    setFormData(initialData);
    setError(null);
  }, [initialData]);

  return {
    currentStep,
    formData,
    isLoading,
    error,
    updateField,
    updateFields,
    nextStep,
    prevStep,
    goToStep,
    handleSubmit,
    reset,
    isFirstStep: currentStep === 1,
    isLastStep: currentStep === totalSteps,
  };
}
