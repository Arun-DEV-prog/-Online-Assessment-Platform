'use client';

import { SubmitHandler } from 'react-hook-form';
import { useForm } from '@/hooks/useForm';
import { registerSchema, RegisterFormData } from '@/validation/userSchemas';
import { useAuthStore } from '@/store/authStore';
import { userService } from '@/services/userService';
import { useState } from 'react';

export default function SignUpForm() {
  const form = useForm<RegisterFormData>(registerSchema);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    try {
      setIsLoading(true);
      setServerError(null);
      const response = await userService.register(data);
      if (response.data) {
        setSuccess(true);
        form.reset();
        // Redirect to login after success
        setTimeout(() => {
          window.location.href = '/signin';
        }, 2000);
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Sign up failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-center font-medium">
        Account created successfully! Redirecting to sign in...
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      {serverError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Full Name
        </label>
        <input
          {...form.register('name')}
          id="name"
          type="text"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Enter your full name"
          disabled={isLoading}
        />
        {form.formState.errors.name && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.name.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email Address
        </label>
        <input
          {...form.register('email')}
          id="email"
          type="email"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Enter your email address"
          disabled={isLoading}
        />
        {form.formState.errors.email && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.email.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
          I am a
        </label>
        <select
          {...form.register('role')}
          id="role"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          disabled={isLoading}
        >
          <option value="user">Candidate (Take Tests)</option>
          <option value="employer">Employer (Create & Manage Tests)</option>
        </select>
        {form.formState.errors.role && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.role.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
          Password
        </label>
        <input
          {...form.register('password')}
          id="password"
          type="password"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Create a strong password"
          disabled={isLoading}
        />
        {form.formState.errors.password && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.password.message}</span>
        )}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
          Confirm Password
        </label>
        <input
          {...form.register('confirmPassword')}
          id="confirmPassword"
          type="password"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Confirm your password"
          disabled={isLoading}
        />
        {form.formState.errors.confirmPassword && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.confirmPassword.message}</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="terms"
          className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        <label htmlFor="terms" className="text-sm text-gray-700">
          I agree to the{' '}
          <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
            Privacy Policy
          </a>
        </label>
      </div>

      <button
        type="submit"
        disabled={isLoading || form.formState.isSubmitting}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading || form.formState.isSubmitting ? 'Creating Account...' : 'Sign Up'}
      </button>
    </form>
  );
}
