import api from '../axios';
import type { ActivityLogsResponse } from '../types';

export const logService = {
  /**
   * Fetch historical activity logs with pagination
   */
  list: async (limit: number = 50, offset: number = 0): Promise<ActivityLogsResponse> => {
    const response = await api.get<ActivityLogsResponse>('/logs', {
      params: { limit, offset },
    });
    return response.data;
  },

  /**
   * Get the SSE stream URL for real-time logs
   */
  getStreamUrl: (): string => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '';
    return `${baseUrl}/logs/stream`;
  },
};
