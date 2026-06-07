import React from 'react';
import { LayoutDashboard, PlusCircle, Watch, AlertCircle, LogOut, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export type ViewType = 'dashboard' | 'log' | 'sync' | 'profile' | 'error';

interface SidebarProps {
  currentView: ViewType;
  onChangeView: (view: ViewType) => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'log', label: 'Log Data', icon: PlusCircle },
  { id: 'sync', label: 'Sync Watch', icon: Watch },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'error', label: 'System Error', icon: AlertCircle },
] as const;

export default function Sidebar({ currentView, onChangeView, onLogout }: SidebarProps) {
  return (
    <aside className="w-64 h-screen bg-white shadow-[1px_0_10px_rgba(0,0,0,0.02)] flex flex-col justify-between py-8 px-6 fixed left-0 top-0 hidden md:flex border-r border-slate-100 z-10">
      
      <div>
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xl relative overflow-hidden">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span className="font-bold text-xl text-slate-800 tracking-tight">Lively</span>
        </div>

        <nav className="flex flex-col gap-2 relative">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id as ViewType)}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 relative group font-medium text-sm",
                  isActive ? "text-emerald-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-pill"
                    className="absolute inset-0 bg-emerald-50 rounded-2xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto space-y-4">
        <div className="bg-slate-50/80 rounded-3xl p-5 border border-slate-100/50 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-full -mr-10 -mt-10 blur-xl opacity-60"></div>
          <h4 className="font-semibold text-slate-800 text-sm mb-1 relative z-10">Premium Plan</h4>
          <p className="text-indigo-500 text-xs mb-4 relative z-10">Unlock personalized insights</p>
          <button className="w-full bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-600 font-medium py-2 rounded-xl text-xs transition-colors shadow-sm relative z-10">
            Upgrade
          </button>
        </div>
        
        <button 
          onClick={onLogout}
          className="flex items-center gap-4 px-4 py-3 w-full rounded-2xl transition-all duration-300 font-medium text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 group"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
      
    </aside>
  );
}
