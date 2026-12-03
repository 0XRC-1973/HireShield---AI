import React from 'react';
import { ShieldAlert, Search, Building2, History, LayoutDashboard, User, LogIn, LogOut } from 'lucide-react';
import type { UserProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const navItems = [
    { id: 'scanner', label: 'Job Scanner', icon: Search },
    { id: 'verify', label: 'Company Verify', icon: Building2 },
    { id: 'history', label: 'Scan History', icon: History },
    { id: 'dashboard', label: 'Dashboard V57', icon: LayoutDashboard },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-3">
        <div
          onClick={() => setActiveTab('scanner')}
          className="flex cursor-pointer items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/25 to-indigo-500/25 border border-cyan-400/40 text-cyan-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              HireShield <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </span>
            <p className="text-[11px] text-slate-400">V57 Glass Intelligence Suite</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-white/10 text-cyan-300 border border-cyan-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div>
          {user ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 hover:border-cyan-400/40 transition"
              >
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.full_name}
                    className="h-7 w-7 rounded-lg object-cover border border-cyan-400/40"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-xs font-bold text-cyan-300">
                    {user.full_name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-semibold text-slate-100 leading-tight">{user.full_name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-cyan-400">{user.role}</p>
                </div>
              </button>

              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 transition"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};