'use client';

import { SubmitHandler } from 'react-hook-form';
import { useForm } from '@/hooks/useForm';
import { loginSchema, LoginFormData } from '@/validation/userSchemas';
import { useAuthStore } from '@/store/authStore';
import { userService } from '@/services/userService';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const form = useForm<LoginFormData>(loginSchema);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const setToken = useAuthStore((state) => state.setToken);

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    try {
      setIsLoading(true);
      setServerError(null);
      const response = await userService.login(data);
      if (response.data) {
        setUser(response.data.user);
        setToken(response.data.token);
        // Redirect to dashboard
        router.push('/dashboard');
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      {serverError && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm font-medium">
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
          Email / User ID
        </label>
        <input
          {...form.register('email')}
          id="email"
          type="email"
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          placeholder="Enter your email/User ID"
          disabled={isLoading}
        />
        {form.formState.errors.email && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.email.message}</span>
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
          placeholder="Enter your password"
          disabled={isLoading}
        />
        {form.formState.errors.password && (
          <span className="text-red-600 text-sm mt-1 block font-medium">{form.formState.errors.password.message}</span>
        )}
      </div>

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <span className="text-gray-700">Remember me</span>
        </label>
        <a href="#" className="text-blue-600 hover:text-blue-700 font-medium">
          Forgot password?
        </a>
      </div>

      <button
        type="submit"
        disabled={isLoading || form.formState.isSubmitting}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading || form.formState.isSubmitting ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
