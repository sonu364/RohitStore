import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
export const API_BASE_URL = rawBaseUrl ? rawBaseUrl.trim().replace(/\/+$/, '') : '';
export const IS_API_CONFIGURED = Boolean(API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function extractApiError(error) {
  if (!IS_API_CONFIGURED) {
    return {
      status: null,
      code: 'CONFIG_MISSING',
      title: 'Backend URL not configured',
      message:
        'Set the VITE_API_BASE_URL environment variable (e.g. in .env or Vercel Environment Variables) and restart the app.',
    };
  }

  if (error?.code === 'ECONNABORTED') {
    return {
      status: null,
      code: 'TIMEOUT',
      title: 'Request timed out',
      message:
        'The Spring Boot server took too long to respond. If hosted on a free tier (like Render), it may be waking up—please retry.',
    };
  }

  if (!error?.response) {
    return {
      status: null,
      code: 'NETWORK_ERROR',
      title: 'Unable to reach backend',
      message: `Could not connect to ${API_BASE_URL}. Verify that the Spring Boot server is running, reachable, and allows CORS requests from this origin.`,
    };
  }

  const { status, data } = error.response;
  const serverMessage =
    typeof data === 'string'
      ? data.trim()
      : data?.message || data?.error || data?.detail || '';

  if (status === 400) {
    return {
      status,
      code: 'BAD_REQUEST',
      title: 'Invalid request',
      message: serverMessage || 'Please check the submitted product details and try again.',
    };
  }

  if (status === 404) {
    return {
      status,
      code: 'NOT_FOUND',
      title: 'Resource not found',
      message: serverMessage || 'The requested product or API endpoint could not be found.',
    };
  }

  if (status === 409) {
    return {
      status,
      code: 'CONFLICT',
      title: 'Duplicate product',
      message: serverMessage || 'A product with this ID already exists.',
    };
  }

  if (status >= 500) {
    return {
      status,
      code: 'SERVER_ERROR',
      title: 'Backend server error',
      message: serverMessage || 'The Spring Boot backend encountered an internal error.',
    };
  }

  return {
    status,
    code: 'HTTP_ERROR',
    title: `Request failed (${status})`,
    message: serverMessage || 'An unexpected error occurred while communicating with the API.',
  };
}

api.interceptors.request.use((config) => {
  if (!IS_API_CONFIGURED) {
    const err = new Error('VITE_API_BASE_URL is not configured.');
    err.code = 'CONFIG_MISSING';
    return Promise.reject(err);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = extractApiError(error);
    error.friendly = normalized;
    return Promise.reject(error);
  }
);

export default api;
