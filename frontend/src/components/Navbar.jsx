import React from 'react';
import { Bell, Search, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-lg w-96">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search transactions, bills..."
          className="bg-transparent border-none focus:outline-none text-sm w-full"
        />
      </div>

      <div className="flex items-center gap-6">
        <button className="relative text-slate-500 hover:text-primary-600 transition-colors">
          <Bell className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
          <div className="text-right">
            <p className="text-sm font-semibold text-slate-900">{user?.fullName || 'User Name'}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role || 'Member'}</p>
          </div>
          <div className="w-10 h-10 bg-primary-100 text-primary-600 flex items-center justify-center rounded-full font-bold">
            {user?.fullName?.charAt(0) || <UserIcon className="w-6 h-6" />}
          </div>
        </div>
      </div>
    </header>
  );
};
