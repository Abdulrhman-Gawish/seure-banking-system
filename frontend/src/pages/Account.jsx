import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Wallet, Calendar, ShieldCheck, ArrowRightLeft, Loader2 } from 'lucide-react';
import { accountService } from '../api/account.service';
import { toast } from 'react-hot-toast';

const Account = () => {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await accountService.getMyAccount();
        setAccount(response);
      } catch (err) {
        toast.error('Failed to load account details');
      } finally {
        setLoading(false);
      }
    };
    fetchAccount();
  }, []);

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
          <h2 className="text-2xl font-bold text-slate-900">Banking Account</h2>
          <p className="text-slate-500">No banking account was found for your profile.</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-slate-700 text-lg font-semibold mb-4">Get started with a bank account</p>
          <p className="text-slate-500 mb-6">Submit an application to activate your account and access your dashboard.</p>
          <button
            onClick={() => navigate('/apply')}
            className="bg-primary-600 hover:bg-primary-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
          >
            Apply now
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'bg-green-100 text-green-700 border-green-200';
      case 'PENDING': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'FROZEN': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Banking Account</h2>
        <p className="text-slate-500">View your account status, balance, and limits.</p>
      </div>

      {account?.status === 'PENDING' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 animate-slide-up">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-amber-900">Application Pending Review</h3>
              <p className="text-sm text-amber-700">Please complete your identity information to activate your account.</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/apply')}
            className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-amber-200 transition-all active:scale-[0.95]"
          >
            Complete Application
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-8 flex flex-col md:flex-row gap-8 items-center bg-gradient-to-br from-white to-slate-50">
            <div className="w-24 h-24 bg-primary-100 text-primary-600 rounded-3xl flex items-center justify-center flex-shrink-0">
              <Wallet className="w-12 h-12" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
                <h3 className="text-2xl font-bold text-slate-900">Personal Savings</h3>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(account?.status)}`}>
                  {account?.status || 'N/A'}
                </span>
              </div>
              <p className="text-slate-500 font-mono tracking-widest mb-4">
                {account?.accountNumber ? account.accountNumber.replace(/(\d{4})/g, '$1 ').trim() : 'N/A'}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                <div className="flex items-center gap-2 text-slate-500">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">Created {account?.createdAt ? new Date(account.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span className="text-sm">Secure Account</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="p-6 border-b border-slate-100">
              <h4 className="font-bold text-slate-900">Account Configuration</h4>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <ConfigItem 
                label="Currency" 
                value={account?.currency || 'USD'} 
                description="The default currency for this account." 
              />
              <ConfigItem 
                label="Daily Limit" 
                value={`$${account?.dailyLimit || '1,000.00'}`} 
                description="Maximum amount you can spend per day." 
              />
              <ConfigItem 
                label="Overdraft Protection" 
                value="Enabled" 
                description="Prevents charges that exceed your balance." 
              />
              <ConfigItem 
                label="Automatic Statements" 
                value="Monthly" 
                description="Electronic statements sent to your email." 
              />
            </div>
          </div>
        </div>

        {/* Balance Summary Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-8 bg-slate-900 text-white shadow-xl">
            <p className="text-slate-400 text-sm font-medium mb-2">Available Balance</p>
            <h3 className="text-4xl font-bold mb-8">
              ${account?.balance || '0.00'} <span className="text-xl font-normal text-slate-500">{account?.currency || 'USD'}</span>
            </h3>
            <div className="space-y-4">
              <button 
                onClick={() => navigate('/transactions')} 
                className="w-full btn bg-primary-600 hover:bg-primary-700 text-white border-none py-3 shadow-lg shadow-primary-900/20 flex items-center justify-center gap-2"
              >
                <ArrowRightLeft className="w-4 h-4" />
                Transfer Money
              </button>
              <button className="w-full btn btn-secondary bg-white/5 border-white/10 text-white hover:bg-white/10 py-3">
                Deposit Funds
              </button>
            </div>
          </div>

          <div className="card p-6 border-l-4 border-l-primary-500 bg-primary-50/30">
            <h5 className="font-bold text-slate-900 mb-2">Security Note</h5>
            <p className="text-sm text-slate-600 leading-relaxed">
              Never share your account number or security codes with anyone. Our bank will never ask for your password via email.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const ConfigItem = ({ label, value, description }) => (
  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 transition-colors hover:bg-slate-100">
    <div className="flex justify-between items-start mb-1">
      <p className="text-sm font-bold text-slate-900">{label}</p>
      <span className="text-xs font-bold text-primary-600 cursor-pointer hover:underline">Change</span>
    </div>
    <p className="text-lg font-bold text-slate-800 mb-1">{value}</p>
    <p className="text-xs text-slate-500">{description}</p>
  </div>
);

export default Account;
