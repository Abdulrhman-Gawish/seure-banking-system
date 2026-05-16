import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, ArrowUpRight, ArrowDownLeft, Wallet, TrendingUp, ArrowRightLeft } from 'lucide-react';
import { accountService } from '../api/account.service';
import { transactionService } from '../api/transaction.service';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const accResponse = await accountService.getMyAccount();
        if (!accResponse) {
          setAccount(null);
          return;
        }

        setAccount(accResponse);
        if (accResponse.id) {
          const txResponse = await transactionService.getHistory(accResponse.id, 1, 5);
          setTransactions(txResponse || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  if (!loading && !account) {
    return (
      <div className="space-y-8 animate-fade-in">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome back, {user?.fullName}!</h2>
          <p className="text-slate-500">We could not find a banking account for your profile.</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-slate-700 text-lg font-semibold mb-4">No account found</p>
          <p className="text-slate-500 mb-6">Please submit an application to get your banking account activated.</p>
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
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {user?.fullName}!</h2>
        <p className="text-slate-500">Here's what's happening with your account today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="md:col-span-2 bg-primary-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-primary-200">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-12">
              <div>
                <p className="text-primary-100 text-sm font-medium mb-1">Total Balance</p>
                <h3 className="text-4xl font-bold">
                  {loading ? '...' : `${account?.balance || '0.00'} ${account?.currency || 'USD'}`}
                </h3>
              </div>
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Wallet className="w-8 h-8 text-white" />
              </div>
            </div>
            
            <div className="flex justify-between items-end">
              <div>
                <p className="text-primary-100 text-xs font-medium uppercase tracking-wider mb-1">Account Number</p>
                <p className="text-xl font-mono tracking-[0.2em]">
                  {loading ? '•••• •••• ••••' : (account?.accountNumber ? `**** **** ${account.accountNumber.slice(-4)}` : 'N/A')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-primary-100 text-xs font-medium uppercase tracking-wider mb-1">Status</p>
                <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-bold backdrop-blur-md">
                  {account?.status || 'PENDING'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Decorative background circles */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-white/10 rounded-full"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-48 h-48 bg-white/5 rounded-full"></div>
        </div>

        {/* Quick Stats */}
        <div className="card p-6 flex flex-col justify-between animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-green-600 text-sm font-bold">+12.5%</span>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Monthly Growth</p>
            <h4 className="text-2xl font-bold text-slate-900">$2,450.00</h4>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <button className="text-primary-600 text-sm font-bold hover:underline">View reports</button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Transactions</h3>
          <button onClick={() => navigate('/transactions')} className="btn btn-secondary text-sm px-4">See All</button>
        </div>
        <div className="p-6">
          <div className="space-y-6">
            {loading ? (
              <p className="text-slate-500 text-center text-sm py-4">Loading transactions...</p>
            ) : (transactions?.length ?? 0) === 0 ? (
              <p className="text-slate-500 text-center text-sm py-4">No recent transactions.</p>
            ) : (
              transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between group cursor-pointer hover:bg-slate-50 p-2 -mx-2 rounded-xl transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${getTransactionColor(tx.type, account?.id, tx.senderAccountId)}`}>
                      {getTransactionIcon(tx.type, account?.id, tx.senderAccountId)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 capitalize">{tx.type.toLowerCase()}</p>
                      <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleDateString()} • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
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

export default Dashboard;
