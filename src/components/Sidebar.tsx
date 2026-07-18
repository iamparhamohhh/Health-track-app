import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  Watch,
  AlertCircle,
  LogOut,
  User,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export type ViewType = 'dashboard' | 'log' | 'sync' | 'profile' | 'error';

interface SidebarProps {
  currentView: ViewType;
  onChangeView: (view: ViewType) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'log' as const, label: 'Log Data', icon: PlusCircle },
  { id: 'sync' as const, label: 'Sync Watch', icon: Watch },
  { id: 'profile' as const, label: 'Profile', icon: User },
  { id: 'error' as const, label: 'System Error', icon: AlertCircle },
];

const MOBILE_NAV = NAV_ITEMS.filter((item) => item.id !== 'error');

function renderNavItems(
  currentView: ViewType,
  onChangeView: (view: ViewType) => void,
  layoutId: string
) {
  return NAV_ITEMS.map((item) => {
    const isActive = currentView === item.id;
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onChangeView(item.id)}
        className={cn(
          'flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 relative group font-medium text-sm w-full',
          isActive ? 'text-emerald-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
        )}
      >
        {isActive && (
          <motion.div
            layoutId={layoutId}
            className="absolute inset-0 bg-emerald-50 rounded-2xl"
            initial={false}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          />
        )}
        <Icon className="w-5 h-5 relative z-10" />
        <span className="relative z-10">{item.label}</span>
      </button>
    );
  });
}

export default function Sidebar({
  currentView,
  onChangeView,
  onLogout,
  mobileOpen,
  onMobileOpenChange,
}: SidebarProps) {
  return (
    <>
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span className="font-bold text-lg text-slate-800 tracking-tight">Lively</span>
        </div>
        <button
          type="button"
          onClick={() => onMobileOpenChange(!mobileOpen)}
          className="p-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-slate-900/20 z-40"
              onClick={() => onMobileOpenChange(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-[min(18rem,85vw)] bg-white z-50 flex flex-col py-8 px-6 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-10 px-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6"
                  >
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                </div>
                <span className="font-bold text-xl text-slate-800 tracking-tight">Lively</span>
              </div>

              <nav className="flex flex-col gap-2 flex-1">
                {renderNavItems(currentView, onChangeView, 'active-pill-mobile')}
              </nav>

              <button
                type="button"
                onClick={onLogout}
                className="flex items-center gap-4 px-4 py-3 w-full rounded-2xl font-medium text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 mt-4"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside className="w-64 h-screen bg-white shadow-[1px_0_10px_rgba(0,0,0,0.02)] flex-col justify-between py-8 px-6 fixed left-0 top-0 hidden md:flex border-r border-slate-100 z-10">
        <div>
          <div className="flex items-center gap-3 mb-12 px-2">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xl relative overflow-hidden">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6"
              >
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            </div>
            <span className="font-bold text-xl text-slate-800 tracking-tight">Lively</span>
          </div>

          <nav className="flex flex-col gap-2 relative">
            {renderNavItems(currentView, onChangeView, 'active-pill')}
          </nav>
        </div>

        <div className="mt-auto space-y-4">
          <div className="bg-slate-50/80 rounded-3xl p-5 border border-slate-100/50 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full -mr-10 -mt-10 blur-xl opacity-60" />
            <h4 className="font-semibold text-slate-800 text-sm mb-1 relative z-10">Premium Plan</h4>
            <p className="text-indigo-500 text-xs mb-4 relative z-10">Unlock personalized insights</p>
            <button
              type="button"
              className="w-full bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-600 font-medium py-2 rounded-xl text-xs transition-colors shadow-sm relative z-10"
            >
              Upgrade
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-4 px-4 py-3 w-full rounded-2xl transition-all duration-300 font-medium text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 group"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-100 px-2 py-2">
        <div className="grid grid-cols-4 gap-1 max-w-lg mx-auto">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={cn(
                  'flex flex-col items-center gap-1 py-2 px-1 rounded-2xl transition-colors',
                  isActive ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium truncate w-full text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
