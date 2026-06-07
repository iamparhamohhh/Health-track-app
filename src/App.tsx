import React, { useState, useEffect } from 'react';
import Sidebar, { ViewType } from './components/Sidebar';
import DashboardView from './components/views/DashboardView';
import LogDataView from './components/views/LogDataView';
import SyncWatchView from './components/views/SyncWatchView';
import ErrorView from './components/views/ErrorView';
import LoginView from './components/views/LoginView';
import ProfileView from './components/views/ProfileView';
import OnboardingView from './components/views/OnboardingView';
import { AnimatePresence, motion } from 'motion/react';
import { fetchWithAuth } from './lib/api';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  useEffect(() => {
    if (isAuthenticated) {
      setIsCheckingProfile(true);
      fetchWithAuth('/profile/')
        .then((res) => {
          if (res?.profile?.full_name) {
            setIsOnboardingComplete(true);
          } else {
            setIsOnboardingComplete(false);
          }
        })
        .catch(() => {
          // Default to complete on error so they aren't stuck
          setIsOnboardingComplete(true);
        })
        .finally(() => setIsCheckingProfile(false));
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <LoginView onLogin={() => setIsAuthenticated(true)} />
      </AnimatePresence>
    );
  }

  if (isCheckingProfile) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-400">Loading...</div>;
  }

  if (!isOnboardingComplete) {
    return (
      <AnimatePresence mode="wait">
        <OnboardingView onComplete={() => setIsOnboardingComplete(true)} />
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex transition-colors duration-500 relative font-sans">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} onLogout={() => setIsAuthenticated(false)} />
      
      <main className="flex-1 md:ml-64 p-6 md:p-10 lg:p-12 min-h-screen">
        <div className="max-w-6xl mx-auto h-full flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex-1 flex flex-col h-full"
            >
              {currentView === 'dashboard' && <DashboardView />}
              {currentView === 'log' && <LogDataView />}
              {currentView === 'sync' && <SyncWatchView />}
              {currentView === 'profile' && <ProfileView />}
              {currentView === 'error' && <ErrorView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
