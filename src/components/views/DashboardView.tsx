import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import { Flame, Footprints, HeartPulse, Droplets, Moon } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '../../lib/utils';
import { fetchWithAuth, upsertDailyLog } from '../../lib/api';
import { fillWeeklySleepChart } from '../../lib/dates';
import { HEALTH_DATA_UPDATED, notifyHealthDataUpdated } from '../../lib/events';

const moodOptions = [
  { id: 'great', label: 'Great', emoji: '🤩' },
  { id: 'good', label: 'Good', emoji: '😀' },
  { id: 'neutral', label: 'Neutral', emoji: '😐' },
  { id: 'stressed', label: 'Stressed', emoji: '😣' },
  { id: 'sad', label: 'Sad', emoji: '😢' },
];

export default function DashboardView({ refreshKey = 0 }: { refreshKey?: number }) {
  const [summary, setSummary] = useState<any>(null);
  const [sleepData, setSleepData] = useState<{ day: string; hours: number }[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [gadgetToday, setGadgetToday] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [moodError, setMoodError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const [summaryData, sleepChartData, profileData, gadgetData] = await Promise.all([
          fetchWithAuth('/dashboard/summary'),
          fetchWithAuth('/dashboard/charts/weekly?metric=sleep'),
          fetchWithAuth('/profile/'),
          fetchWithAuth('/gadget/sync/today').catch(() => null),
        ]);

        if (cancelled) return;

        setSummary(summaryData);
        setProfile(profileData?.profile || {});
        setGadgetToday(gadgetData);
        setSleepData(fillWeeklySleepChart(sleepChartData || []));
      } catch (err) {
        console.error('Dashboard fetch error', err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadData();

    const onUpdate = () => loadData();
    window.addEventListener(HEALTH_DATA_UPDATED, onUpdate);

    return () => {
      cancelled = true;
      window.removeEventListener(HEALTH_DATA_UPDATED, onUpdate);
    };
  }, [refreshKey]);

  const avgSleep = useMemo(() => {
    const values = sleepData.map((d) => Number(d.hours) || 0).filter((h) => h > 0);
    if (!values.length) return '—';
    return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
  }, [sleepData]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  const selectedMood: string | null = summary?.today?.mood ?? null;
  const userName = profile?.full_name ? profile.full_name.split(' ')[0] : 'Guest';
  const initial = profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : '?';

  const metricCards = [
    {
      label: 'Calories',
      value: summary?.calories_consumed ?? 0,
      unit: 'kcal',
      icon: Flame,
      iconBg: 'bg-orange-50',
      iconColor: 'text-orange-500',
    },
    {
      label: 'Exercise',
      value: summary?.exercise_duration_minutes ?? 0,
      unit: 'min',
      icon: Footprints,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
    },
    {
      label: 'Weight',
      value: summary?.latest_weight?.weight_kg ?? null,
      unit: 'kg',
      icon: HeartPulse,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
    },
    {
      label: 'Water',
      value: summary?.today?.water_intake_glasses ?? 0,
      unit: 'glasses',
      icon: Droplets,
      iconBg: 'bg-cyan-50',
      iconColor: 'text-cyan-500',
    },
  ];

  return (
    <div className="flex flex-col gap-6 sm:gap-8 h-full pb-10">
      <Helmet>
        <title>Dashboard | Lively Health</title>
        <meta
          name="description"
          content="View your daily health overview, including calories, exercise, weight, and sleep data."
        />
      </Helmet>

      <div className="flex justify-between items-end gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 mb-2 tracking-tight truncate">
            Good morning, {userName}
          </h1>
          <p className="text-slate-500 text-sm">Here is your daily health overview.</p>
        </div>
        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full bg-emerald-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-emerald-600 text-lg">
          {initial}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        {metricCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="bg-white rounded-3xl p-4 sm:p-6 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col"
          >
            <div
              className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center mb-4 sm:mb-6',
                card.iconBg,
                card.iconColor
              )}
            >
              <card.icon className="w-5 h-5" />
            </div>
            <div className="mt-auto">
              <p className="text-slate-500 text-xs sm:text-sm font-medium mb-1">{card.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-semibold text-slate-800 tracking-tight">
                  {card.value != null ? card.value : '—'}
                </span>
                <span className="text-xs font-medium text-slate-400">{card.unit}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {gadgetToday && (gadgetToday.total_steps > 0 || gadgetToday.data_points > 0) && (
        <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-[var(--shadow-soft)] border border-slate-50/50 grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div>
            <p className="text-xs text-slate-400 mb-1">Steps</p>
            <p className="text-lg font-semibold text-slate-800">{gadgetToday.total_steps ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Avg HR</p>
            <p className="text-lg font-semibold text-slate-800">
              {gadgetToday.average_heart_rate ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Burned</p>
            <p className="text-lg font-semibold text-slate-800">
              {gadgetToday.total_calories_burned ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Distance</p>
            <p className="text-lg font-semibold text-slate-800">
              {gadgetToday.total_distance_km != null ? `${gadgetToday.total_distance_km} km` : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Active</p>
            <p className="text-lg font-semibold text-slate-800">
              {gadgetToday.total_active_minutes != null
                ? `${gadgetToday.total_active_minutes} min`
                : '—'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 flex-1 min-h-[300px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="lg:col-span-2 bg-white rounded-[2rem] p-5 sm:p-6 lg:p-8 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col relative overflow-hidden min-h-[280px]"
        >
          <div className="flex justify-between items-start mb-6 sm:mb-8 relative z-10 gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 bg-indigo-50 text-indigo-500 rounded-xl shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-800">Sleep Duration</h3>
                <p className="text-xs text-slate-500">Last 7 days</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg whitespace-nowrap">
              Avg {avgSleep}h
            </span>
          </div>

          <div className="flex-1 w-full min-h-[200px] -ml-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sleepData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#94a3b8' }}
                  ticks={[0, 3, 6, 9, 12]}
                />
                <Tooltip
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: 'var(--shadow-soft)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorHours)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white rounded-[2rem] p-5 sm:p-6 lg:p-8 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col"
        >
          <div className="mb-6">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <span className="text-xl">😊</span> Daily Mood
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {selectedMood ? 'How are you feeling today?' : 'Tap to log how you feel today'}
            </p>
            {moodError && <p className="text-xs text-red-500 mt-2">{moodError}</p>}
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2 sm:gap-3">
            {moodOptions.map((mood) => {
              const isSelected = mood.id === selectedMood;
              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={async () => {
                    const previousMood = summary?.today?.mood ?? null;
                    setMoodError('');
                    setSummary((prev: any) => ({
                      ...prev,
                      today: { ...(prev?.today || {}), mood: mood.id },
                    }));
                    try {
                      await upsertDailyLog({ mood: mood.id });
                      notifyHealthDataUpdated();
                    } catch (e: any) {
                      setSummary((prev: any) => ({
                        ...prev,
                        today: { ...(prev?.today || {}), mood: previousMood },
                      }));
                      setMoodError(e.message || 'Failed to update mood');
                    }
                  }}
                  className={cn(
                    'flex items-center justify-between p-3 sm:p-4 rounded-2xl cursor-pointer transition-all duration-300 border text-left',
                    isSelected
                      ? 'bg-emerald-50/50 border-emerald-100 shadow-[var(--shadow-soft)]'
                      : 'bg-slate-50/50 border-transparent hover:bg-slate-50'
                  )}
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="text-xl sm:text-2xl">{mood.emoji}</span>
                    <span
                      className={cn(
                        'font-medium text-sm',
                        isSelected ? 'text-emerald-700' : 'text-slate-600'
                      )}
                    >
                      {mood.label}
                    </span>
                  </div>
                  {isSelected && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
