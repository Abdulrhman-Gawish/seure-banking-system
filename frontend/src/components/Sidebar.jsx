import React from 'react';
import { NavLink } from 'react-router-dom';
import { User, CreditCard, LogOut, LayoutDashboard, ArrowRightLeft, ShieldAlert, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const Sidebar = () => {
  const { logout, user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const userMenuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: User, label: 'Profile', path: '/profile' },
    { icon: CreditCard, label: 'Account', path: '/account' },
    { icon: ArrowRightLeft, label: 'Transactions', path: '/transactions' },
  ];

  const adminMenuItems = [
    { icon: ShieldAlert, label: 'Admin Dashboard', path: '/admin' },
    { icon: FileText, label: 'Transaction Logs', path: '/admin/transactions' },
  ];

  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary-600 flex items-center gap-2">
          <CreditCard className="w-8 h-8" />
          <span>SecureBank</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                isActive
                  ? "bg-primary-50 text-primary-600 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-primary-600"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
