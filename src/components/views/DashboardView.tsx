import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import { Flame, Footprints, HeartPulse, Droplets, Moon } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '../../lib/utils';
import { fetchWithAuth } from '../../lib/api';

const moodOptions = [
  { id: 'tired', label: 'Tired', emoji: '😴' },
  { id: 'okay', label: 'Okay', emoji: '😐' },
  { id: 'good', label: 'Good', emoji: '😀' },
  { id: 'great', label: 'Great', emoji: '🤩' },
];

export default function DashboardView() {
  const [summary, setSummary] = useState<any>(null);
  const [sleepData, setSleepData] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [summaryData, sleepChartData, profileData] = await Promise.all([
          fetchWithAuth('/dashboard/summary'),
          fetchWithAuth('/dashboard/charts/weekly?metric=sleep'),
          fetchWithAuth('/profile/')
        ]);
        
        setSummary(summaryData);
        setProfile(profileData?.profile || {});
        // Map backend dates to short weekdays
        const formattedSleep = sleepChartData.map((s: any) => {
          const date = new Date(s.date);
          return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            hours: s.value || 0
          };
        });
        
        setSleepData(formattedSleep.length ? formattedSleep : [
          { day: 'Mon', hours: 0 }, { day: 'Tue', hours: 0 },
          { day: 'Wed', hours: 0 }, { day: 'Thu', hours: 0 },
          { day: 'Fri', hours: 0 }, { day: 'Sat', hours: 0 }, { day: 'Sun', hours: 0 }
        ]);
      } catch (err) {
        console.error("Dashboard fetch error", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading) {
    return <div className="h-full flex items-center justify-center text-slate-400">Loading dashboard...</div>;
  }

  const selectedMood = summary?.today?.mood || 'good';
  const userName = profile?.full_name ? profile.full_name.split(' ')[0] : 'Guest';
  const initial = profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : '?';
  
  const metricCards = [
    { label: 'Calories', value: summary?.calories_consumed || '0', unit: 'kcal', icon: Flame, iconBg: 'bg-orange-50', iconColor: 'text-orange-500' },
    { label: 'Exercise', value: summary?.exercise_duration_minutes || '0', unit: 'min', icon: Footprints, iconBg: 'bg-blue-50', iconColor: 'text-blue-500' },
    { label: 'Weight', value: summary?.latest_weight?.weight_kg || '--', unit: 'kg', icon: HeartPulse, iconBg: 'bg-red-50', iconColor: 'text-red-500' },
    { label: 'Water', value: summary?.today?.water_intake_glasses || '0', unit: 'glasses', icon: Droplets, iconBg: 'bg-cyan-50', iconColor: 'text-cyan-500' },
  ];

  return (
    <div className="flex flex-col gap-8 h-full pb-10">
      <Helmet>
        <title>Dashboard | Lively Health</title>
        <meta name="description" content="View your daily health overview, including calories, exercise, weight, and sleep data." />
      </Helmet>
      
      {/* Header section */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-semibold text-slate-800 mb-2 tracking-tight">Good morning, {userName}</h1>
          <p className="text-slate-500 text-sm">Here is your daily health overview.</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-emerald-100 border-2 border-white shadow-sm flex items-center justify-center font-bold text-emerald-600 text-lg">
          {initial}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {metricCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="bg-white rounded-3xl p-6 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col"
          >
            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center mb-6", card.iconBg, card.iconColor)}>
              <card.icon className="w-5 h-5" />
            </div>
            <div className="mt-auto">
              <p className="text-slate-500 text-sm font-medium mb-1">{card.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-semibold text-slate-800 tracking-tight">{card.value}</span>
                <span className="text-xs font-medium text-slate-400">{card.unit}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bottom Section: Chart & Mood */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[300px]">
        
        {/* Chart Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="lg:col-span-2 bg-white rounded-[2rem] p-6 lg:p-8 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col relative overflow-hidden"
        >
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-500 rounded-xl">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">Sleep Duration</h3>
                <p className="text-xs text-slate-500">Last 7 days</p>
              </div>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg">Avg 7.4h</span>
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
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: 'var(--shadow-soft)' }}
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

        {/* Mood Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
          className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-[var(--shadow-soft)] border border-slate-50/50 flex flex-col"
        >
          <div className="mb-6">
            <h3 className="font-semibold text-slate-800 flex items-center gap-2">
              <span className="text-xl">😊</span> Daily Mood
            </h3>
            <p className="text-xs text-slate-500 mt-1">How are you feeling today?</p>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-3">
            {moodOptions.map((mood) => {
              const isSelected = mood.id === (summary?.today?.mood || 'good');
              return (
                <div 
                  key={mood.id}
                  onClick={async () => {
                    const today = new Date().toISOString().split('T')[0];
                    try {
                      await fetchWithAuth(`/logs/`, {
                        method: 'POST', 
                        body: JSON.stringify({ log_date: today, mood: mood.id })
                      });
                    } catch (e: any) {
                      if (e.message && e.message.includes('409') || e.message.includes('exists')) {
                        await fetchWithAuth(`/logs/${today}`, {
                          method: 'PUT',
                          body: JSON.stringify({ mood: mood.id })
                        });
                      }
                    }
                    // Optimistically update the UI
                    setSummary((prev: any) => ({
                      ...prev,
                      today: { ...prev?.today, mood: mood.id }
                    }));
                  }}
                  className={cn(
                    "flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all duration-300 border",
                    isSelected 
                      ? "bg-emerald-50/50 border-emerald-100 shadow-[var(--shadow-soft)]" 
                      : "bg-slate-50/50 border-transparent hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{mood.emoji}</span>
                    <span className={cn("font-medium", isSelected ? "text-emerald-700" : "text-slate-600")}>
                      {mood.label}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

      </div>
    </div>
  );
}
