import api from './axios';

const unwrapResponse = (res) => res?.data ?? res;

export const authService = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return unwrapResponse(res);
  },
  register: async (fullName, email, password) => {
    const res = await api.post('/auth/register', { fullName, email, password });
    return unwrapResponse(res);
  },
  logout: async () => {
    const res = await api.post('/auth/logout');
    return unwrapResponse(res);
  },
  refreshToken: async (refreshToken) => {
    const res = await api.post('/auth/refresh', { refreshToken });
    return unwrapResponse(res);
  },
  getMe: async () => {
    const res = await api.get('/auth/me');
    return unwrapResponse(res);
  },
  changePassword: async (data) => {
    const res = await api.patch('/auth/change-password', data);
    return unwrapResponse(res);
  }
};
