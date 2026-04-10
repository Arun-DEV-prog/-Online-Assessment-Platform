import { useCallback } from 'react';
import { useForm as useHookForm, UseFormProps, UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodSchema } from 'zod';

export function useForm<T extends Record<string, any>>(
  schema: ZodSchema,
  props?: Omit<UseFormProps<T>, 'resolver'>
): UseFormReturn<T> {
  return useHookForm<T>({
    ...props,
    resolver: zodResolver(schema as any) as any,
  }) as unknown as UseFormReturn<T>;
}
