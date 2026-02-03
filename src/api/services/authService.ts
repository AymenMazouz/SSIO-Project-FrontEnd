import api from '../axios';
import type { LoginRequest, LoginResponse, MeResponse, LogoutResponse } from '../types';

export const authService = {
  /**
   * Authenticate user and get JWT token
   */
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * Get current authenticated user info
   */
  me: async (): Promise<MeResponse> => {
    const response = await api.get<MeResponse>('/auth/me');
    return response.data;
  },

  /**
   * Logout and invalidate session
   */
  logout: async (): Promise<LogoutResponse> => {
    const response = await api.post<LogoutResponse>('/auth/logout');
    return response.data;
  },
};
