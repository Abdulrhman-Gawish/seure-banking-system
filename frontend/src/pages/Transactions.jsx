import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightLeft, ArrowUpRight, ArrowDownLeft, Loader2, Send } from 'lucide-react';
import { transactionService } from '../api/transaction.service';
import { accountService } from '../api/account.service';
import { toast } from 'react-hot-toast';

const Transactions = () => {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [transferForm, setTransferForm] = useState({ receiverAccountId: '', amount: '' });
  const [isTransferring, setIsTransferring] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const acc = await accountService.getMyAccount();
      if (!acc) {
        setAccount(null);
        setTransactions([]);
        return;
      }

      setAccount(acc);
      if (acc.id) {
        const history = await transactionService.getHistory(acc.id);
        setTransactions(history || []);
      }
    } catch (err) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!account) return;
    setIsTransferring(true);
    try {
      await transactionService.transfer(account.id, transferForm.receiverAccountId, transferForm.amount);
      toast.success('Transfer successful');
      setTransferForm({ receiverAccountId: '', amount: '' });
      await fetchData(); // Refresh data
    } catch (err) {
      toast.error(err.message || 'Transfer failed');
    } finally {
      setIsTransferring(false);
    }
  };

  const getTransactionIcon = (type, currentAccountId, senderAccountId) => {
    if (type === 'DEPOSIT') return <ArrowDownLeft className="w-5 h-5" />;
    if (type === 'WITHDRAWAL') return <ArrowUpRight className="w-5 h-5" />;
    if (type === 'TRANSFER') {
      return senderAccountId === currentAccountId ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />;
    }
    return <ArrowRightLeft className="w-5 h-5" />;
  };

  const getTransactionColor = (type, currentAccountId, senderAccountId) => {
    if (type === 'DEPOSIT') return 'bg-green-50 text-green-600';
    if (type === 'WITHDRAWAL') return 'bg-orange-50 text-orange-600';
    if (type === 'TRANSFER') {
      return senderAccountId === currentAccountId ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600';
    }
    return 'bg-blue-50 text-blue-600';
  };

  const getAmountSign = (type, currentAccountId, senderAccountId) => {
    if (type === 'DEPOSIT') return '+';
    if (type === 'WITHDRAWAL') return '-';
    if (type === 'TRANSFER') {
      return senderAccountId === currentAccountId ? '-' : '+';
    }
    return '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Transactions</h2>
          <p className="text-slate-500">You need a banking account to view transactions and send money.</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-slate-700 text-lg font-semibold mb-4">No account found</p>
          <p className="text-slate-500 mb-6">Please apply for an account before using transfers or withdrawals.</p>
          <button
            onClick={() => navigate('/apply')}
            className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
          >
            Apply for an account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Transactions</h2>
        <p className="text-slate-500">Send money and view your transaction history.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Transfer Form */}
        <div className="card lg:col-span-1 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Send Money</h3>
          </div>

          <form onSubmit={handleTransfer} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Recipient Account ID</label>
              <input
                type="text"
                required
                placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
                value={transferForm.receiverAccountId}
                onChange={(e) => setTransferForm({ ...transferForm, receiverAccountId: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">$</span>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isTransferring || !account}
              className="w-full btn btn-primary mt-2"
            >
              {isTransferring ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Transfer'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-xs text-slate-500 text-center">
              Available Balance: <span className="font-bold text-slate-900">${account?.balance || '0.00'}</span>
            </p>
          </div>
        </div>

        {/* Transaction History */}
        <div className="card lg:col-span-2">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">Transaction History</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {(transactions?.length ?? 0) === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No transactions found.
              </div>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="p-4 sm:p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${getTransactionColor(tx.type, account?.id, tx.senderAccountId)}`}>
                      {getTransactionIcon(tx.type, account?.id, tx.senderAccountId)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 capitalize">
                        {tx.type.toLowerCase()}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${getAmountSign(tx.type, account?.id, tx.senderAccountId) === '+' ? 'text-green-600' : 'text-slate-900'}`}>
                      {getAmountSign(tx.type, account?.id, tx.senderAccountId)}${Number(tx.amount).toFixed(2)}
                    </p>
                    <p className={`text-xs mt-1 font-bold ${
                      tx.status === 'COMPLETED' ? 'text-green-500' : 
                      tx.status === 'FAILED' ? 'text-red-500' : 'text-amber-500'
                    }`}>
                      {tx.status}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
