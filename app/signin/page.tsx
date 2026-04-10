'use client';

import Image from 'next/image';
import LoginForm from '@/components/forms/LoginForm';
import { useAuthStore } from '@/store/authStore';
import { useState } from 'react';

export default function SignInPage() {
  const user = useAuthStore((state) => state.user);

  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user.name}!</h1>
          <p className="text-gray-600">You are already logged in</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header with Logo */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold text-blue-600">AKIJ</div>
            <div className="text-xs text-gray-600 font-semibold">RESOURCE</div>
          </div>
        </div>
      </header>

      {/* Sign In Section */}
      <div className="flex mt-2 items-center justify-center min-h-[calc(100vh-80px)] px-5">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 md:p-12">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8">Sign In</h1>
            
            <LoginForm />
          </div>

          {/* Footer Links */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Don't have an account?{' '}
              <a href="/signup" className="text-blue-600 hover:text-blue-700 font-semibold">
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-gray-600">
          <p>&copy; 2024 Akij Resource. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
