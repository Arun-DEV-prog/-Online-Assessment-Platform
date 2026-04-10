import { ApiError } from '@/types/api';

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return 'An unknown error occurred';
};

export const isApiError = (error: unknown): error is ApiError => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
};

export const handleApiError = (error: unknown): { message: string; code: string } => {
  if (isApiError(error)) {
    return { message: error.message, code: String(error.code) };
  }

  return { message: getErrorMessage(error), code: 'UNKNOWN' };
};
