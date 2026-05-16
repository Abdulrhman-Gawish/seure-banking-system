import api from './axios';

const unwrapResponse = (res) => res?.data ?? res;

export const transactionService = {
  transfer: async (senderAccountId, receiverAccountId, amount) => {
    const res = await api.post('/transactions/transfer', {
      senderAccountId,
      receiverAccountId,
      amount: Number(amount)
    });
    return unwrapResponse(res);
  },
  deposit: async (accountId, amount) => {
    const res = await api.post('/transactions/deposit', {
      accountId,
      amount: Number(amount)
    });
    return unwrapResponse(res);
  },
  withdraw: async (accountId, amount) => {
    const res = await api.post('/transactions/withdraw', {
      accountId,
      amount: Number(amount)
    });
    return unwrapResponse(res);
  },
  getHistory: async (accountId, page = 1, limit = 20) => {
    const res = await api.get(`/transactions/${accountId}?page=${page}&limit=${limit}`);
    return unwrapResponse(res);
  },
  getAdminLogs: async ({ page = 1, limit = 50, status, type } = {}) => {
    const res = await api.get('/transactions/admin/logs', {
      params: { page, limit, status, type }
    });
    return unwrapResponse(res);
  }
};
