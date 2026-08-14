import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@nexus/shared-types';
import { api } from '@/lib/api';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      initialize: async () => {
        const { accessToken } = get();
        if (!accessToken) {
          set({ isLoading: false });
          return;
        }

        try {
          const res = await api.get<{ user: User }>('/auth/me');
          set({
            user: res.data.user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch {
          // Token invalid or expired — try refresh (handled by interceptor)
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      login: async (email, password) => {
        const res = await api.post<{ user: User; accessToken: string }>(
          '/auth/login',
          { email, password }
        );
        const { user, accessToken } = res.data;
        localStorage.setItem('nexus_access_token', accessToken);
        set({ user, accessToken, isAuthenticated: true });
      },

      signup: async (username, email, password) => {
        const res = await api.post<{ user: User; accessToken: string }>(
          '/auth/signup',
          { username, email, password }
        );
        const { user, accessToken } = res.data;
        localStorage.setItem('nexus_access_token', accessToken);
        set({ user, accessToken, isAuthenticated: true });
      },

      logout: async () => {
        try {
          await api.post('/auth/logout');
        } finally {
          localStorage.removeItem('nexus_access_token');
          set({ user: null, accessToken: null, isAuthenticated: false });
        }
      },

      updateUser: (user) => set({ user }),

      setToken: (token) => {
        localStorage.setItem('nexus_access_token', token);
        set({ accessToken: token });
      },
    }),
    {
      name: 'nexus-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
