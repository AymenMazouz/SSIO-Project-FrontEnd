import { useAuthStore } from '@/stores/authStore';
import { storage } from '@/utils/storage';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

if (!API_BASE_URL) {
  console.warn('VITE_API_BASE_URL is not defined. Check your .env configuration.');
}

const DEFAULT_TIMEOUT = 30000;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

/* =========================
   Request Interceptor
   ========================= */
const requestInterceptor = (config: InternalAxiosRequestConfig) => {
  const token = storage.getToken();

  if (token && config.headers) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  return config;
};

api.interceptors.request.use(requestInterceptor, (error) => Promise.reject(error));

/* =========================
   Response Interceptor
   ========================= */
interface ApiErrorResponse {
  message?: string;
  errors?: Record<string, string[]>;
}

export interface ValidationError extends Error {
  response?: AxiosError['response'];
  validationErrors?: Record<string, string>;
}

const responseErrorHandler = async (error: AxiosError<ApiErrorResponse>) => {
  const data = error.response?.data;
  const status = error.response?.status;

  // Unauthorized - logout user
  if (status === 401) {
    useAuthStore.getState().logout();
    window.location.href = '/login';
  }

  // Validation errors
  if (status === 422) {
    const errors = data?.errors;
    const formattedErrors: Record<string, string> = {};

    if (errors && typeof errors === 'object') {
      Object.keys(errors).forEach((key) => {
        const value = errors[key];
        if (Array.isArray(value) && value.length > 0) {
          formattedErrors[key] = value[0];
        }
      });
    }

    const validationError: ValidationError = new Error(
      data?.message ?? 'Validation failed'
    );
    validationError.response = error.response;
    validationError.validationErrors = formattedErrors;
    return Promise.reject(validationError);
  }

  return Promise.reject(error);
};

api.interceptors.response.use((response) => response, responseErrorHandler);

export default api;
