import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { UserCircle, ArrowRight, User, Calendar, Activity, HeartPulse, Scale } from 'lucide-react';
import { fetchWithAuth, logWeight } from '../../lib/api';
import { buildProfilePayload } from '../../lib/dates';
import { notifyHealthDataUpdated } from '../../lib/events';

interface OnboardingViewProps {
  onComplete: () => void;
}

export default function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [formData, setFormData] = useState({
    full_name: '',
    birth_date: '',
    gender: 'other',
    height_cm: '',
    weight_kg: '',
    activity_level: 'sedentary',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    
    try {
      const payload = buildProfilePayload(formData);
      
      await fetchWithAuth('/profile/', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (formData.weight_kg) {
        await logWeight(Number(formData.weight_kg));
      }

      notifyHealthDataUpdated();
      onComplete();

    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center p-4 overflow-hidden font-sans">
      <Helmet>
        <title>Setup Profile | Lively Health</title>
      </Helmet>
      
      {/* Decorative background blur */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-emerald-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-xl bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 sm:p-10 shadow-[var(--shadow-soft)] border border-white relative z-10 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
            <UserCircle className="w-8 h-8" />
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-slate-800 tracking-tight mb-2">
            Let's get to know you
          </h1>
          <p className="text-slate-500 text-sm">
            Please fill out your profile so we can personalize your health insights.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <AnimatePresence>
            {errorMsg && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 text-center">
                  {errorMsg}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData(p => ({ ...p, full_name: e.target.value }))}
                  placeholder="Alex Doe" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Birth Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="date" 
                  required
                  value={formData.birth_date}
                  onChange={(e) => setFormData(p => ({ ...p, birth_date: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Gender</label>
              <select 
                value={formData.gender}
                onChange={(e) => setFormData(p => ({ ...p, gender: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] appearance-none"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Height (cm)</label>
              <div className="relative">
                <Activity className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="number" 
                  required
                  min="50" max="300"
                  value={formData.height_cm}
                  onChange={(e) => setFormData(p => ({ ...p, height_cm: e.target.value }))}
                  placeholder="175" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Weight (kg)</label>
              <div className="relative">
                <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="number" 
                  required
                  min="20" max="500"
                  step="0.1"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData(p => ({ ...p, weight_kg: e.target.value }))}
                  placeholder="70" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 text-left">
            <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Activity Level</label>
            <div className="relative">
              <HeartPulse className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <select 
                value={formData.activity_level}
                onChange={(e) => setFormData(p => ({ ...p, activity_level: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] appearance-none"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Lightly Active</option>
                <option value="moderate">Moderately Active</option>
                <option value="active">Active</option>
                <option value="very_active">Very Active</option>
              </select>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-300 text-white font-medium py-4 px-8 rounded-2xl transition-all duration-300 shadow-md shadow-emerald-600/20 active:scale-[0.98] mt-6"
          >
            {isLoading ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
            ) : (
              <>Complete Setup <ArrowRight className="w-5 h-5 ml-1" /></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
