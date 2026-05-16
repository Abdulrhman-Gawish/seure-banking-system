import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { accountService } from '../api/account.service';
import { userService } from '../api/user.service';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Info, 
  Loader2, 
  Search,
  ChevronRight,
  ShieldCheck,
  AlertCircle,
  FileText
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('PENDING');

  useEffect(() => {
    fetchAccounts();
  }, [statusFilter]);

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const response = await accountService.getAllAccounts(statusFilter);
      setAccounts(response || []);
    } catch (err) {
      toast.error('Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (account) => {
    setSelectedAccount(account);
    setDetailsLoading(true);
    try {
      const response = await userService.getProfileById(account.authUserId);
      setUserDetails(response || null);
    } catch (err) {
      toast.error('Failed to fetch user profile');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleUpdateStatus = async (accountId, newStatus) => {
    if (!selectedAccount) return;
    const isApproved = newStatus === 'ACTIVE';
    const reason = isApproved ? 'Admin approved KYC review' : 'Admin rejected KYC review';
    const userStatus = isApproved ? 'ACTIVE' : 'SUSPENDED';
    try {
      await accountService.updateAccountStatus(accountId, newStatus, reason);
      await userService.updateUserStatus(selectedAccount.authUserId, userStatus, reason);
      toast.success(`Account ${newStatus.toLowerCase()} successfully`);
      setSelectedAccount(null);
      fetchAccounts();
    } catch (err) {
      toast.error('Failed to update account status');
    }
  };

  if (loading && (accounts?.length ?? 0) === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage account applications and reviews</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/admin/transactions"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50"
          >
            <FileText className="h-4 w-4" />
            Transaction Logs
          </Link>

          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {['PENDING', 'ACTIVE', 'FROZEN'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === status 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-600" />
              <h2 className="font-semibold text-slate-800">
                {statusFilter === 'PENDING' ? 'Pending Applications' : `${statusFilter} Accounts`}
              </h2>
              <span className="ml-auto bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full text-xs font-bold">
                {accounts?.length ?? 0}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {(accounts?.length ?? 0) === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShieldCheck className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">No {statusFilter.toLowerCase()} accounts found</p>
                </div>
              ) : (
                accounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => handleViewDetails(account)}
                    className={`w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors text-left ${
                      selectedAccount?.id === account.id ? 'bg-primary-50 hover:bg-primary-50 ring-1 ring-inset ring-primary-200' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold">
                        {account.accountNumber.slice(-2)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{account.accountNumber}</p>
                        <p className="text-xs text-slate-500">Created {new Date(account.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        account.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 
                        account.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {account.status}
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${selectedAccount?.id === account.id ? 'rotate-90 text-primary-600' : ''}`} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-1">
          {selectedAccount ? (
            <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden sticky top-6">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">Application Review</h2>
                <button 
                  onClick={() => setSelectedAccount(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {detailsLoading ? (
                <div className="p-12 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                  <p className="text-sm text-slate-500">Loading user profile...</p>
                </div>
              ) : (
                <div className="p-6 space-y-6">
                  {/* User Profile Info */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-primary-700 text-xl font-bold">
                        {userDetails?.fullName?.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{userDetails?.fullName}</h3>
                        <p className="text-sm text-slate-500">{userDetails?.email}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 pt-4">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">National ID / Passport</p>
                        <p className="text-sm text-slate-700 font-medium">{userDetails?.nationalId || 'Not provided'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</p>
                        <p className="text-sm text-slate-700 font-medium">{userDetails?.phone || 'Not provided'}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Residential Address</p>
                        <p className="text-sm text-slate-700 font-medium">{userDetails?.address || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl">
                      <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-blue-800">Review Checklist</p>
                        <ul className="text-[11px] text-blue-700 mt-1 list-disc list-inside space-y-0.5">
                          <li>Verify ID document authenticity</li>
                          <li>Check residential address validity</li>
                          <li>Screen for AML/KYC requirements</li>
                        </ul>
                      </div>
                    </div>

                    {selectedAccount.status === 'PENDING' && (
                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <button 
                          onClick={() => handleUpdateStatus(selectedAccount.id, 'ACTIVE')}
                          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-green-100 transition-all active:scale-[0.98]"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Approve
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(selectedAccount.id, 'SUSPENDED')}
                          className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-[0.98]"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}

                    {selectedAccount.status === 'FROZEN' && (
                      <button 
                        onClick={() => handleUpdateStatus(selectedAccount.id, 'ACTIVE')}
                        className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary-100 transition-all active:scale-[0.98]"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Re-activate Account
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center h-[400px]">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <Users className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium max-w-[200px]">Select an application to view details and take action</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
