import api from './axios';

const unwrapResponse = (res) => res?.data ?? res;

export const userService = {
  getProfile: async () => {
    const res = await api.get('/users/profile');
    return unwrapResponse(res);
  },
  updateProfile: async (data) => {
    const res = await api.put('/users/profile', data);
    return unwrapResponse(res);
  },
  getProfileById: async (userId) => {
    const res = await api.get(`/users/${userId}/profile`);
    return unwrapResponse(res);
  },
  updateUserStatus: async (userId, status, reason) => {
    const res = await api.patch(`/admin/users/${userId}/status`, { status, reason });
    return unwrapResponse(res);
  }
};
