import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'motion/react';
import { Utensils, Dumbbell, Smile, Moon, Droplets, Scale, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { fetchWithAuth, upsertDailyLog, logWeight } from '../../lib/api';
import { getLocalLogDate } from '../../lib/dates';
import { notifyHealthDataUpdated } from '../../lib/events';

type Tab = 'meal' | 'sleep' | 'workout' | 'mood' | 'water' | 'weight';

const MOOD_OPTIONS = [
  { id: 'great', icon: '🤩', label: 'Great' },
  { id: 'good', icon: '😀', label: 'Good' },
  { id: 'neutral', icon: '😐', label: 'Neutral' },
  { id: 'stressed', icon: '😣', label: 'Stressed' },
  { id: 'sad', icon: '😢', label: 'Sad' },
] as const;

const SLEEP_QUALITY = [
  { id: 'poor', label: 'Poor' },
  { id: 'fair', label: 'Fair' },
  { id: 'good', label: 'Good' },
  { id: 'excellent', label: 'Excellent' },
] as const;

export default function LogDataView() {
  const [activeTab, setActiveTab] = useState<Tab>('meal');
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [mealType, setMealType] = useState('snack');
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState('good');
  const [waterGlasses, setWaterGlasses] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [exerciseType, setExerciseType] = useState('');
  const [exerciseDuration, setExerciseDuration] = useState('');
  const [exerciseIntensity, setExerciseIntensity] = useState('medium');
  const [mood, setMood] = useState('good');
  const [moodNotes, setMoodNotes] = useState('');

  const handleSave = async () => {
    if (activeTab === 'meal' && !mealName.trim()) {
      return setErrorMsg('Meal name required');
    }
    if (activeTab === 'sleep' && !sleepHours) {
      return setErrorMsg('Sleep hours required');
    }
    if (activeTab === 'water' && !waterGlasses) {
      return setErrorMsg('Water intake required');
    }
    if (activeTab === 'weight' && !weightKg) {
      return setErrorMsg('Weight required');
    }
    if (activeTab === 'workout' && !exerciseType.trim()) {
      return setErrorMsg('Activity type required');
    }

    setIsSaving(true);
    setErrorMsg('');
    const today = getLocalLogDate();

    try {
      if (activeTab === 'meal') {
        await fetchWithAuth(`/logs/${today}/nutrition`, {
          method: 'POST',
          body: JSON.stringify({
            meal_type: mealType,
            description: mealName,
            calories: Number(mealCalories) || 0,
          }),
        });
        setMealName('');
        setMealCalories('');
      } else if (activeTab === 'sleep') {
        await upsertDailyLog({
          sleep_hours: Number(sleepHours),
          sleep_quality: sleepQuality,
        });
        setSleepHours('');
      } else if (activeTab === 'water') {
        await upsertDailyLog({
          water_intake_glasses: Number(waterGlasses),
        });
        setWaterGlasses('');
      } else if (activeTab === 'weight') {
        await logWeight(Number(weightKg));
        setWeightKg('');
      } else if (activeTab === 'workout') {
        await fetchWithAuth(`/logs/${today}/exercises`, {
          method: 'POST',
          body: JSON.stringify({
            exercise_type: exerciseType,
            duration_minutes: Number(exerciseDuration) || 0,
            intensity: exerciseIntensity,
          }),
        });
        setExerciseType('');
        setExerciseDuration('');
      } else if (activeTab === 'mood') {
        await upsertDailyLog({ mood, notes: moodNotes || undefined });
        setMoodNotes('');
      }

      setShowSuccess(true);
      notifyHealthDataUpdated();
      setTimeout(() => setShowSuccess(false), 2500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save log.');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'meal', label: 'Meal', icon: <Utensils className="w-4 h-4" /> },
    { id: 'sleep', label: 'Sleep', icon: <Moon className="w-4 h-4" /> },
    { id: 'water', label: 'Water', icon: <Droplets className="w-4 h-4" /> },
    { id: 'weight', label: 'Weight', icon: <Scale className="w-4 h-4" /> },
    { id: 'workout', label: 'Activity', icon: <Dumbbell className="w-4 h-4" /> },
    { id: 'mood', label: 'Mood', icon: <Smile className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-xl mx-auto w-full pt-2 sm:pt-8 pb-12 h-full flex flex-col items-center">
      <Helmet>
        <title>Log Activity | Lively Health</title>
        <meta
          name="description"
          content="Log your meals, sleep, water, workouts, and daily mood to track your health progress."
        />
      </Helmet>

      <div className="text-center mb-8 sm:mb-10 w-full">
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 mb-2 tracking-tight">
          Log Activity
        </h1>
        <p className="text-slate-500 text-sm">Keep track of your daily health metrics.</p>
      </div>

      <div className="bg-white rounded-[2rem] p-5 sm:p-8 shadow-[var(--shadow-soft)] border border-slate-50 w-full relative overflow-hidden">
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

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-1 bg-slate-50/80 border border-slate-100 rounded-2xl mb-8 relative">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorMsg('');
                }}
                className={cn(
                  'flex items-center justify-center gap-1 py-2.5 sm:py-3 rounded-xl text-xs font-medium transition-colors relative z-10',
                  isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-700'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="log-tab"
                    className="absolute inset-0 bg-white shadow-sm rounded-xl border border-slate-100/50"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex flex-col sm:flex-row items-center gap-0.5 sm:gap-1.5">
                  {tab.icon}
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="min-h-[280px]">
          {activeTab === 'meal' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Meal Name
                </label>
                <input
                  type="text"
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  placeholder="e.g. Avocado Toast"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Meal Type
                  </label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] appearance-none"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Calories
                  </label>
                  <input
                    type="number"
                    value={mealCalories}
                    onChange={(e) => setMealCalories(e.target.value)}
                    placeholder="kcal"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'sleep' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Sleep Hours
                </label>
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.1"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  placeholder="e.g. 7.5"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Sleep Quality
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {SLEEP_QUALITY.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setSleepQuality(q.id)}
                      className={cn(
                        'p-4 rounded-2xl text-sm font-medium border transition-all',
                        sleepQuality === q.id
                          ? 'bg-indigo-50/70 border-indigo-100 text-indigo-700 shadow-[var(--shadow-soft)]'
                          : 'bg-slate-50/50 border-transparent text-slate-600 hover:bg-slate-50'
                      )}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'water' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Glasses of Water Today
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={waterGlasses}
                  onChange={(e) => setWaterGlasses(e.target.value)}
                  placeholder="e.g. 8"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <p className="text-xs text-slate-400">
                One glass is roughly 250 ml. Update anytime during the day.
              </p>
            </motion.div>
          )}

          {activeTab === 'weight' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  min="20"
                  max="500"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 72.5"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <p className="text-xs text-slate-400">
                Records your weight for today. Updating again replaces today&apos;s entry.
              </p>
            </motion.div>
          )}

          {activeTab === 'workout' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-5"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Activity Type
                </label>
                <input
                  type="text"
                  value={exerciseType}
                  onChange={(e) => setExerciseType(e.target.value)}
                  placeholder="e.g. Morning Run"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Duration (Min)
                  </label>
                  <input
                    type="number"
                    value={exerciseDuration}
                    onChange={(e) => setExerciseDuration(e.target.value)}
                    placeholder="45"
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)]"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Intensity
                  </label>
                  <select
                    value={exerciseIntensity}
                    onChange={(e) => setExerciseIntensity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all shadow-[var(--shadow-soft-inner)] appearance-none"
                  >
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
              className="space-y-5"
            >
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase block mb-1">
                How's your mental energy?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={cn(
                      'flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all border text-left',
                      mood === m.id
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-700 shadow-[var(--shadow-soft)]'
                        : 'bg-slate-50/50 border-transparent text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    <span className="text-2xl">{m.icon}</span>
                    <span className="font-medium text-sm">{m.label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-2 mt-4">
                <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  Optional Notes
                </label>
                <textarea
                  value={moodNotes}
                  onChange={(e) => setMoodNotes(e.target.value)}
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
            type="button"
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
