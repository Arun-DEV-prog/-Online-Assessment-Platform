'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { Button } from '@/components/common';
import LoginForm from '@/components/forms/LoginForm';

export default function ExamplePage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const darkMode = useUIStore((state) => state.darkMode);
  const toggleDarkMode = useUIStore((state) => state.toggleDarkMode);

  return (
    <div className={darkMode ? 'dark bg-gray-900' : 'bg-white'}>
      <div className="min-h-screen p-8">
        <div className="max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-8">
            {user ? `Welcome, ${user.name}` : 'Login'}
          </h1>

          <div className="mb-4 flex items-center gap-2">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={() => toggleDarkMode()}
              className="w-4 h-4"
            />
            <label>Dark Mode</label>
          </div>

          {!user ? (
            <LoginForm />
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Role</p>
                <p className="font-semibold">{user.role}</p>
              </div>
              <Button
                onClick={() => logout()}
                variant="danger"
                className="w-full"
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
