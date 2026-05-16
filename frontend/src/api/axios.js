import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors globally and unwrap payload
api.interceptors.response.use(
  (response) => {
    // The backend returns { success, message, data }.
    // We unwrap it here so services just get the data directly.
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const validationErrors = error.response?.data?.errors;
    const validationMessage = Array.isArray(validationErrors)
      ? validationErrors.map((item) => item.message).join('\n')
      : null;
    const message = validationMessage || error.response?.data?.message || 'Something went wrong';

    if (status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/login' && originalRequest.url !== '/auth/refresh') {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const res = await axios.post('/auth/refresh', { refreshToken }, {
            headers: { 'Content-Type': 'application/json' }
          });
          
          if (res.data?.data?.accessToken) {
            localStorage.setItem('token', res.data.data.accessToken);
            if (res.data.data.refreshToken) {
              localStorage.setItem('refreshToken', res.data.data.refreshToken);
            }
            originalRequest.headers.Authorization = `Bearer ${res.data.data.accessToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed, proceed to logout
        console.error('Refresh token failed', refreshError);
      }

      // Auto logout on 401 if refresh failed
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new CustomEvent('auth:logout'));
      
      if (window.location.pathname !== '/login') {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    } else if (status === 401) {
      // Auto logout on 401 without retry (e.g. login/refresh failed)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('refreshToken');
      window.dispatchEvent(new CustomEvent('auth:logout'));
      
      if (window.location.pathname !== '/login') {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    } else if (status === 403) {
      toast.error('Access denied.');
    } else if (status >= 500) {
      toast.error('Internal server error.');
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
