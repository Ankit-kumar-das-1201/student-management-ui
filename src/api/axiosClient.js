import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://student-management-api-4egq.onrender.com'
).replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'accessToken';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.replace('/login');
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Normalizes backend error payloads (Spring Boot validation errors, status messages, network failures).
 */
export function extractApiError(error, fallbackMessage = 'An unexpected error occurred.') {
  if (!error.response) {
    return `Unable to reach the server at ${API_BASE_URL}. Ensure the backend is running.`;
  }

  const { status, data } = error.response;

  if (typeof data === 'string' && data.trim()) {
    return data;
  }

  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) {
      const details = Object.entries(data.errors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' · ');
      if (details) return details;
    }

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const details = data.errors
        .map((item) => item.defaultMessage || item.message || String(item))
        .join(' · ');
      if (details) return details;
    }

    if (data.message) return data.message;
    if (data.detail) return data.detail;
    if (data.error) return data.error;
  }

  if (status === 401) return 'Authentication required or credentials invalid (401).';
  if (status === 403) return 'You do not have permission to perform this action (403).';
  if (status === 404) return 'The requested record was not found (404).';

  return fallbackMessage;
}

export default axiosClient;
