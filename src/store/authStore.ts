import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types/user';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      token: null,
      setUser: (user) => {
        set({ user, isAuthenticated: !!user });
        // Also store token in cookie for middleware
        if (user) {
          document.cookie = `auth_user=${JSON.stringify(user)}; path=/`;
        }
      },
      setToken: (token) => {
        set({ token });
        // Store token in cookie for middleware access
        if (token) {
          document.cookie = `token=${token}; path=/; secure; samesite=strict`;
        } else {
          document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        }
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        // Clear cookies
        document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
        document.cookie = 'auth_user=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
      },
    }),
    {
      name: 'auth-store',
    }
  )
);
