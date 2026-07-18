import React, { useState, useEffect, useCallback } from 'react';
import Sidebar, { ViewType } from './components/Sidebar';
import DashboardView from './components/views/DashboardView';
import LogDataView from './components/views/LogDataView';
import SyncWatchView from './components/views/SyncWatchView';
import ErrorView from './components/views/ErrorView';
import LoginView from './components/views/LoginView';
import ProfileView from './components/views/ProfileView';
import OnboardingView from './components/views/OnboardingView';
import { AnimatePresence, motion } from 'motion/react';
import { fetchWithAuth, isLoggedIn, logoutFromApi } from './lib/api';
import { HEALTH_DATA_UPDATED } from './lib/events';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => isLoggedIn());
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [isCheckingProfile, setIsCheckingProfile] = useState(false);
  const [profileCheckError, setProfileCheckError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dashboardRefreshKey, setDashboardRefreshKey] = useState(0);

  useEffect(() => {
    const bumpDashboard = () => setDashboardRefreshKey((k) => k + 1);
    window.addEventListener(HEALTH_DATA_UPDATED, bumpDashboard);
    return () => window.removeEventListener(HEALTH_DATA_UPDATED, bumpDashboard);
  }, []);

  useEffect(() => {
    const onLogout = () => {
      setIsAuthenticated(false);
      setIsOnboardingComplete(false);
      setProfileCheckError(null);
      setCurrentView('dashboard');
    };
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const checkProfile = useCallback(async () => {
    setIsCheckingProfile(true);
    setProfileCheckError(null);

    try {
      const res = await fetchWithAuth('/profile/');
      const name = res?.profile?.full_name?.trim();
      setIsOnboardingComplete(Boolean(name));
    } catch (err: any) {
      if (err.status === 401) {
        return;
      }
      setIsOnboardingComplete(false);
      setProfileCheckError(err.message || 'Could not load your profile. Please try again.');
    } finally {
      setIsCheckingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    checkProfile();
  }, [isAuthenticated, checkProfile]);

  const handleLogout = async () => {
    await logoutFromApi();
    setIsAuthenticated(false);
    setIsOnboardingComplete(false);
    setProfileCheckError(null);
    setCurrentView('dashboard');
    setMobileMenuOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <LoginView onLogin={() => setIsAuthenticated(true)} />
      </AnimatePresence>
    );
  }

  if (isCheckingProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-400">
        Loading...
      </div>
    );
  }

  if (profileCheckError) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center gap-4">
        <p className="text-red-500 text-sm max-w-md">{profileCheckError}</p>
        <button
          type="button"
          onClick={checkProfile}
          className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-sm font-medium hover:bg-slate-800"
        >
          Retry
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          Sign out
        </button>
      </div>
    );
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
      <Sidebar
        currentView={currentView}
        onChangeView={(view) => {
          setCurrentView(view);
          setMobileMenuOpen(false);
        }}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onMobileOpenChange={setMobileMenuOpen}
      />

      <main className="flex-1 md:ml-64 p-4 sm:p-6 md:p-10 lg:p-12 min-h-screen pt-20 md:pt-10 lg:pt-12 pb-24 md:pb-12">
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
              {currentView === 'dashboard' && (
                <DashboardView refreshKey={dashboardRefreshKey} />
              )}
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
