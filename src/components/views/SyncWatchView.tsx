import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import { Watch, CheckCircle2 } from 'lucide-react';
import { fetchWithAuth } from '../../lib/api';

export default function SyncWatchView() {
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'success'>('idle');

  const handleSync = async () => {
    setSyncState('syncing');
    try {
      await fetchWithAuth('/profile/sync_watch', {
        method: 'POST'
      });
      setSyncState('success');
    } catch (err) {
      console.error("Sync error", err);
      setSyncState('idle'); // or you could have an 'error' state, keeping it simple
    }
  };

  // Auto reset for demo purposes
  useEffect(() => {
    if (syncState === 'success') {
      const timer = setTimeout(() => {
        setSyncState('idle');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [syncState]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center h-full min-h-[70vh]">
      <Helmet>
        <title>Sync Device | Lively Health</title>
        <meta name="description" content="Sync your smartwatch or fitness tracker to import health data seamlessly." />
      </Helmet>
      <div className="mb-12">
        <h1 className="text-3xl font-semibold text-slate-800 mb-2 tracking-tight">Device Sync</h1>
        <p className="text-slate-500 text-sm">Connect your smartwatch to update health metrics.</p>
      </div>

      <div className="relative w-64 h-64 mb-16 flex items-center justify-center">
        {/* Animated Rings Background */}
        {syncState === 'syncing' && (
          <>
            <motion.div
              className="absolute inset-0 rounded-[3rem] border-2 border-emerald-100"
              animate={{ scale: [1, 1.5, 2], opacity: [0.6, 0, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
            />
            <motion.div
              className="absolute inset-0 rounded-[3rem] border-2 border-emerald-50"
              animate={{ scale: [1, 1.5, 2], opacity: [0.6, 0, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.6, ease: "easeOut" }}
            />
            <motion.div
              className="absolute inset-0 rounded-[3rem] border-2 border-slate-50"
              animate={{ scale: [1, 1.5, 2], opacity: [0.6, 0, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 1.2, ease: "easeOut" }}
            />
          </>
        )}

        {/* Device Card */}
        <motion.div 
          className="w-48 h-48 bg-white rounded-[2.5rem] shadow-[var(--shadow-soft)] flex flex-col items-center justify-center relative z-10 border border-slate-50 overflow-hidden"
          layout
          animate={syncState === 'success' ? { scale: 1.05, borderColor: '#10b981' } : { scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          {syncState === 'success' ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-emerald-500"
            >
              <CheckCircle2 className="w-12 h-12 mb-3" />
              <span className="text-sm font-medium">Synced</span>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center text-slate-400">
              <Watch className={`w-12 h-12 mb-3 ${syncState === 'syncing' ? 'text-emerald-400 animate-pulse' : ''}`} />
              <span className={`text-sm font-medium ${syncState === 'syncing' ? 'text-emerald-500' : ''}`}>
                {syncState === 'syncing' ? 'Syncing...' : 'Ready to sync'}
              </span>
            </div>
          )}
        </motion.div>
      </div>

      <button 
        onClick={handleSync}
        disabled={syncState !== 'idle'}
        className={`w-64 py-4 rounded-2xl font-medium transition-all duration-300 shadow-md ${
          syncState === 'idle' 
            ? 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20 active:scale-95' 
            : syncState === 'syncing'
              ? 'bg-emerald-50 text-emerald-600 shadow-emerald-100 cursor-not-allowed'
              : 'bg-emerald-500 text-white shadow-emerald-500/20'
        }`}
      >
        {syncState === 'idle' ? 'Start Sync' : syncState === 'syncing' ? 'Syncing...' : 'Complete'}
      </button>

    </div>
  );
}
