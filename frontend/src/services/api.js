import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let inMemoryToken = null;

export const setToken = (token) => {
  inMemoryToken = token;
};

// Request interceptor — ajoute l'access token à chaque requête
api.interceptors.request.use(
  (config) => {
    if (inMemoryToken) {
      config.headers.Authorization = `Bearer ${inMemoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — gère l'expiration du token (401)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isRefreshEndpoint =
      originalRequest?.url?.includes('/auth/refresh/') ||
      originalRequest?.url?.includes('/auth/login/') ||
      originalRequest?.url?.includes('/auth/register/');

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isRefreshEndpoint
    ) {
      originalRequest._retry = true;
      try {
        const res = await axios.post(
          (import.meta.env.VITE_API_URL || '/api/v1') + '/auth/refresh/',
          {},
          { withCredentials: true }
        );
        if (res.data.access) {
          inMemoryToken = res.data.access;
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return api(originalRequest);
        }
      } catch {
        inMemoryToken = null;
        if (window.location.pathname !== '/connexion') {
          window.location.href = '/connexion';
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;