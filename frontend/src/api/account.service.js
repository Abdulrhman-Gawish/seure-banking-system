import api from './axios';

const unwrapResponse = (res) => res?.data ?? res;

export const accountService = {
  getMyAccount: async () => {
    try {
      const res = await api.get('/accounts/me');
      return unwrapResponse(res);
    } catch (err) {
      const normalized = err?.message?.toLowerCase() || '';
      if (normalized.includes('not found')) {
        return null;
      }
      throw err;
    }
  },
  getAccountById: async (id) => {
    const res = await api.get(`/accounts/${id}`);
    return unwrapResponse(res);
  },
  getAllAccounts: async (status) => {
    const res = await api.get('/accounts', { params: { status } });
    return unwrapResponse(res);
  },
  updateAccountStatus: async (id, status, reason) => {
    const res = await api.patch(`/accounts/${id}/status`, { status, reason });
    return unwrapResponse(res);
  }
};
