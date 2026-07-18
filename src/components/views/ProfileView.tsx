import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { UserCircle, User, Calendar, Activity, HeartPulse, CheckCircle2, Scale } from 'lucide-react';
import { fetchWithAuth, logWeight } from '../../lib/api';
import { buildProfilePayload } from '../../lib/dates';
import { notifyHealthDataUpdated } from '../../lib/events';

export default function ProfileView() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [formData, setFormData] = useState({
    full_name: '',
    birth_date: '',
    gender: 'other',
    height_cm: '',
    weight_kg: '',
    activity_level: 'sedentary',
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const [res, summary] = await Promise.all([
          fetchWithAuth('/profile/'),
          fetchWithAuth('/dashboard/summary').catch(() => null),
        ]);
        if (res?.profile) {
          const latestWeight = summary?.latest_weight?.weight_kg;
          setFormData({
            full_name: res.profile.full_name || '',
            birth_date: res.profile.birth_date || '',
            gender: res.profile.gender || 'other',
            height_cm: res.profile.height_cm ? String(res.profile.height_cm) : '',
            weight_kg: latestWeight
              ? String(latestWeight)
              : res.profile.initial_weight_kg
                ? String(res.profile.initial_weight_kg)
                : '',
            activity_level: res.profile.activity_level || 'sedentary',
          });
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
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
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);

    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-slate-400">Loading profile...</div>;
  }

  const initial = formData.full_name ? formData.full_name.charAt(0).toUpperCase() : '?';

  return (
    <div className="max-w-2xl mx-auto w-full pt-8 pb-12 h-full flex flex-col items-center">
      <Helmet>
        <title>Profile | Lively Health</title>
        <meta name="description" content="View and update your personal health profile." />
      </Helmet>
      
      <div className="text-center mb-10 w-full">
        <h1 className="text-3xl font-semibold text-slate-800 mb-2 tracking-tight">Your Profile</h1>
        <p className="text-slate-500 text-sm">Update your details for personalized insights.</p>
      </div>

      <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-[var(--shadow-soft)] border border-slate-50 w-full relative overflow-hidden">
        
        {/* Success Overlay */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-4 left-4 right-4 z-50 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 text-center shadow-lg"
            >
              {errorMsg}
            </motion.div>
          )}
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center text-emerald-500 rounded-[2rem]"
            >
              <CheckCircle2 className="w-16 h-16 mb-4" />
              <h3 className="text-xl font-semibold text-slate-800">Profile Updated</h3>
              <p className="text-sm text-slate-500 mt-1">Your details have been saved securely.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-4xl shadow-sm mb-4 border-4 border-white">
            {initial}
          </div>
          <h2 className="text-xl font-semibold text-slate-800">{formData.full_name || 'Guest User'}</h2>
        </div>

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2 text-left">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                  type="text" 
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
                  min="50" max="300"
                  value={formData.height_cm}
                  onChange={(e) => setFormData(p => ({ ...p, height_cm: e.target.value }))}
                  placeholder="175" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 text-left">
            <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase ml-1">Current Weight (kg)</label>
            <div className="relative">
              <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="number" 
                min="20" max="500"
                step="0.1"
                value={formData.weight_kg}
                onChange={(e) => setFormData(p => ({ ...p, weight_kg: e.target.value }))}
                placeholder="70" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
              />
            </div>
            <p className="text-xs text-slate-400 ml-1">Saved as today&apos;s weight reading on the dashboard.</p>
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
        </div>

        <div className="pt-8 mt-6 border-t border-slate-100">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center justify-center w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-medium py-4 px-8 rounded-2xl transition-all duration-300 shadow-md shadow-slate-900/10 active:scale-[0.98]"
          >
            {isSaving ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full mr-2"
              />
            ) : null}
            {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>

      </div>
    </div>
  );
}
