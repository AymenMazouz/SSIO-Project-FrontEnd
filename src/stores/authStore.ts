import { create } from 'zustand';
import { storage } from '@/utils/storage';
import { authService } from '@/api/services/authService';
import type { User } from '@/api/types';

export type { User } from '@/api/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  initialize: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    
    storage.setToken(response.accessToken);
    storage.setUser(response.user);
    
    set({
      user: response.user,
      token: response.accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  logout: async () => {
    try {
      // Only call API if we have a token
      if (get().token) {
        await authService.logout();
      }
    } catch {
      // Ignore errors on logout
    } finally {
      storage.clearAll();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  fetchUser: async () => {
    try {
      const response = await authService.me();
      storage.setUser(response.user);
      set({ user: response.user });
    } catch {
      // If fetching user fails, logout
      get().logout();
    }
  },

  initialize: () => {
    const token = storage.getToken();
    const user = storage.getUser<User>();

    if (token && user) {
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },
}));
