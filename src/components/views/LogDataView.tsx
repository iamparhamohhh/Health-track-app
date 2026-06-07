import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { Utensils, Dumbbell, Smile, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { fetchWithAuth } from '../../lib/api';

type Tab = 'meal' | 'workout' | 'mood';

export default function LogDataView() {
  const [activeTab, setActiveTab] = useState<Tab>('meal');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Form state
  const [mealName, setMealName] = useState("");
  const [mealCalories, setMealCalories] = useState("");
  const [exerciseType, setExerciseType] = useState("");
  const [exerciseDuration, setExerciseDuration] = useState("");
  const [exerciseIntensity, setExerciseIntensity] = useState("medium");
  const [mood, setMood] = useState('good');
  const [moodNotes, setMoodNotes] = useState("");

  const handleSave = async () => {
    if (!mealName && activeTab === 'meal') return setErrorMsg("Meal name required");
    if (!exerciseType && activeTab === 'workout') return setErrorMsg("Activity type required");

    setIsSaving(true);
    setErrorMsg("");
    const today = new Date().toISOString().split('T')[0];

    try {
      if (activeTab === 'meal') {
        await fetchWithAuth(`/logs/${today}/nutrition`, {
          method: 'POST',
          body: JSON.stringify({
            meal_type: 'snack', // Defaulting for simple entry
            description: mealName,
            calories: Number(mealCalories) || 0
          })
        });
        setMealName(""); setMealCalories("");
      } else if (activeTab === 'workout') {
        await fetchWithAuth(`/logs/${today}/exercises`, {
          method: 'POST',
          body: JSON.stringify({
            exercise_type: exerciseType,
            duration_minutes: Number(exerciseDuration) || 0,
            intensity: exerciseIntensity
          })
        });
        setExerciseType(""); setExerciseDuration("");
      } else if (activeTab === 'mood') {
        try {
          await fetchWithAuth(`/logs/`, {
             method: 'POST', 
             body: JSON.stringify({ log_date: today, mood, notes: moodNotes })
          });
        } catch (e: any) {
           // If log already exists, fallback to PUT update
           if (e.message && e.message.includes('409') || e.message.includes('exists')) {
              await fetchWithAuth(`/logs/${today}`, {
                method: 'PUT',
                body: JSON.stringify({ mood, notes: moodNotes })
              });
           } else {
             throw e;
           }
        }
        setMoodNotes("");
      }

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save log.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto w-full pt-8 pb-12 h-full flex flex-col items-center">
      <Helmet>
        <title>Log Activity | Lively Health</title>
        <meta name="description" content="Log your meals, workouts, and daily mood to track your health progress." />
      </Helmet>
      <div className="text-center mb-10 w-full">
        <h1 className="text-3xl font-semibold text-slate-800 mb-2 tracking-tight">Log Activity</h1>
        <p className="text-slate-500 text-sm">Keep track of your daily health metrics.</p>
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
              <h3 className="text-xl font-semibold text-slate-800">Saved Successfully</h3>
              <p className="text-sm text-slate-500 mt-1">Your log has been recorded securely.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Segmented Control */}
        <div className="flex p-1 bg-slate-50/80 border border-slate-100 rounded-2xl mb-8 relative">
          {(['meal', 'workout', 'mood'] as Tab[]).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-colors relative z-10",
                  isActive ? "text-emerald-700" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="log-tab"
                    className="absolute inset-0 bg-white shadow-sm rounded-xl border border-slate-100/50"
                    initial={false}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2 capitalize">
                  {tab === 'meal' && <Utensils className="w-4 h-4" />}
                  {tab === 'workout' && <Dumbbell className="w-4 h-4" />}
                  {tab === 'mood' && <Smile className="w-4 h-4" />}
                  {tab}
                </span>
              </button>
            )
          })}
        </div>

        {/* Forms Container */}
        <div className="min-h-[280px]">
          {activeTab === 'meal' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Meal Name</label>
                <input 
                  type="text" 
                  value={mealName}
                  onChange={e => setMealName(e.target.value)}
                  placeholder="e.g. Avocado Toast" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Calories</label>
                  <input 
                    type="number" 
                    value={mealCalories}
                    onChange={e => setMealCalories(e.target.value)}
                    placeholder="kcal" 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Time</label>
                  <div className="relative">
                    <input 
                      type="time" 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'workout' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Activity Type</label>
                <input 
                  type="text" 
                  value={exerciseType}
                  onChange={e => setExerciseType(e.target.value)}
                  placeholder="e.g. Morning Run" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Duration (Min)</label>
                  <input 
                    type="number" 
                    value={exerciseDuration}
                    onChange={e => setExerciseDuration(e.target.value)}
                    placeholder="45" 
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Intensity</label>
                  <select 
                    value={exerciseIntensity}
                    onChange={e => setExerciseIntensity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] appearance-none">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'mood' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5 text-slate-400"
            >
               <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase block mb-1">How's your mental energy?</label>
               <div className="grid grid-cols-2 gap-3">
                 {[
                   { id: 'tired', icon: '😴', label: 'Tired' },
                   { id: 'okay', icon: '😐', label: 'Okay' },
                   { id: 'good', icon: '😀', label: 'Good' },
                   { id: 'great', icon: '🤩', label: 'Great' }
                 ].map(m => (
                   <div 
                     key={m.id}
                     onClick={() => setMood(m.id)}
                     className={cn(
                       "flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all border",
                       mood === m.id 
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-700 shadow-[var(--shadow-soft)]'
                        : 'bg-slate-50/50 border-transparent text-slate-600 hover:bg-slate-50'
                     )}
                   >
                     <span className="text-2xl">{m.icon}</span>
                     <span className="font-medium text-sm">{m.label}</span>
                   </div>
                 ))}
               </div>
               
               <div className="space-y-2 mt-4">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">Optional Notes</label>
                <textarea 
                  value={moodNotes}
                  onChange={e => setMoodNotes(e.target.value)}
                  placeholder="Anything special happen today?" 
                  rows={2}
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] resize-none"
                />
              </div>
            </motion.div>
          )}
        </div>

        <div className="pt-8 mt-2 border-t border-slate-100">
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
            {isSaving ? 'Saving...' : 'Save Entry'}
          </button>
        </div>

      </div>
    </div>
  );
}
