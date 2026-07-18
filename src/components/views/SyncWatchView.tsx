import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'motion/react';
import {
  Watch,
  CheckCircle2,
  Footprints,
  Heart,
  Flame,
  AlertCircle,
  Link2,
  Timer,
  Route,
  RefreshCw,
} from 'lucide-react';
import { fetchWithAuth } from '../../lib/api';

type LinkState = 'idle' | 'linking' | 'linked' | 'error';

const DEVICE_ID = 'lively-watch-01';
const DEVICE_LINKED_KEY = 'gadget_device_linked';

interface SyncEntry {
  id: string;
  steps?: number | null;
  heart_rate?: number | null;
  calories_burned?: number | null;
  distance_km?: number | null;
  active_minutes?: number | null;
  recorded_at?: string;
}

function hasWearableMetrics(entry: SyncEntry | null | undefined): boolean {
  if (!entry) return false;
  return (
    (entry.steps != null && entry.steps > 0) ||
    (entry.heart_rate != null && entry.heart_rate > 0) ||
    (entry.calories_burned != null && entry.calories_burned > 0) ||
    (entry.distance_km != null && entry.distance_km > 0) ||
    (entry.active_minutes != null && entry.active_minutes > 0)
  );
}

function hasTodayData(summary: any): boolean {
  if (!summary || !summary.data_points) return false;
  return (
    (summary.total_steps != null && summary.total_steps > 0) ||
    (summary.average_heart_rate != null && summary.average_heart_rate > 0) ||
    (summary.total_calories_burned != null && summary.total_calories_burned > 0) ||
    (summary.total_distance_km != null && summary.total_distance_km > 0) ||
    (summary.total_active_minutes != null && summary.total_active_minutes > 0)
  );
}

export default function SyncWatchView() {
  const [linkState, setLinkState] = useState<LinkState>(() =>
    localStorage.getItem(DEVICE_LINKED_KEY) === 'true' ? 'linked' : 'idle'
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [history, setHistory] = useState<SyncEntry[]>([]);
  const [todaySummary, setTodaySummary] = useState<any>(null);

  const loadHistory = async () => {
    setIsRefreshing(true);
    try {
      const [entries, today] = await Promise.all([
        fetchWithAuth('/gadget/sync?limit=5'),
        fetchWithAuth('/gadget/sync/today').catch(() => null),
      ]);
      setHistory(Array.isArray(entries) ? entries : []);
      setTodaySummary(today);
      setErrorMsg('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not load wearable data.');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleLinkDevice = async () => {
    setLinkState('linking');
    setErrorMsg('');

    try {
      const auth = await fetchWithAuth('/gadget/auth/request', {
        method: 'POST',
        body: JSON.stringify({
          device_id: DEVICE_ID,
          device_type: 'generic_wearable',
        }),
      });

      await fetchWithAuth('/gadget/auth/token', {
        method: 'POST',
        body: JSON.stringify({
          user_code: auth.user_code,
          device_id: DEVICE_ID,
        }),
      });

      localStorage.setItem(DEVICE_LINKED_KEY, 'true');
      setLinkState('linked');
      await loadHistory();
    } catch (err: any) {
      setErrorMsg(err.message || 'Could not link device.');
      setLinkState('error');
    }
  };

  const latestEntry = history.find(hasWearableMetrics) ?? null;
  const showToday = hasTodayData(todaySummary);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 text-center h-full min-h-[60vh]">
      <Helmet>
        <title>Sync Device | Lively Health</title>
        <meta
          name="description"
          content="Link your smartwatch and view imported health data when available."
        />
      </Helmet>

      <div className="mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl font-semibold text-slate-800 mb-2 tracking-tight">
          Device Sync
        </h1>
        <p className="text-slate-500 text-sm max-w-md mx-auto">
          Link a wearable device to import steps, heart rate, and activity. No mock data is
          generated — readings appear only when your device sends them.
        </p>
        {linkState === 'linked' && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
            <Link2 className="w-3.5 h-3.5" />
            Device linked — waiting for real sync data
          </p>
        )}
      </div>

      <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-8 flex items-center justify-center">
        {linkState === 'linking' && (
          <motion.div
            className="absolute inset-0 rounded-[3rem] border-2 border-emerald-100"
            animate={{ scale: [1, 1.5, 2], opacity: [0.6, 0, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeOut' }}
          />
        )}

        <div className="w-44 h-44 sm:w-48 sm:h-48 bg-white rounded-[2.5rem] shadow-[var(--shadow-soft)] flex flex-col items-center justify-center relative z-10 border border-slate-50 px-4">
          {linkState === 'linked' ? (
            <div className="flex flex-col items-center text-emerald-500">
              <CheckCircle2 className="w-12 h-12 mb-3" />
              <span className="text-sm font-medium text-center">Linked</span>
            </div>
          ) : linkState === 'error' ? (
            <div className="flex flex-col items-center text-red-400">
              <AlertCircle className="w-12 h-12 mb-3" />
              <span className="text-sm font-medium">Link failed</span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-slate-400">
              <Watch className={`w-12 h-12 mb-3 ${linkState === 'linking' ? 'animate-pulse text-emerald-400' : ''}`} />
              <span className="text-sm font-medium text-center">
                {linkState === 'linking' ? 'Linking...' : 'No device linked'}
              </span>
            </div>
          )}
        </div>
      </div>

      {errorMsg && <p className="text-sm text-red-500 mb-4 max-w-sm">{errorMsg}</p>}

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs mb-8">
        {linkState !== 'linked' && (
          <button
            type="button"
            onClick={handleLinkDevice}
            disabled={linkState === 'linking'}
            className="flex-1 py-4 rounded-2xl font-medium bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-700 shadow-md"
          >
            {linkState === 'linking' ? 'Linking...' : 'Link Device'}
          </button>
        )}
        <button
          type="button"
          onClick={loadHistory}
          disabled={isRefreshing}
          className="flex-1 py-4 rounded-2xl font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {latestEntry && hasWearableMetrics(latestEntry) && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6 w-full max-w-lg">
          {latestEntry.steps != null && latestEntry.steps > 0 && (
            <MetricCard icon={<Footprints className="w-4 h-4 text-blue-500" />} label="Steps" value={latestEntry.steps} />
          )}
          {latestEntry.heart_rate != null && latestEntry.heart_rate > 0 && (
            <MetricCard icon={<Heart className="w-4 h-4 text-red-500" />} label="HR" value={latestEntry.heart_rate} />
          )}
          {latestEntry.calories_burned != null && latestEntry.calories_burned > 0 && (
            <MetricCard icon={<Flame className="w-4 h-4 text-orange-500" />} label="kcal" value={latestEntry.calories_burned} />
          )}
          {latestEntry.distance_km != null && latestEntry.distance_km > 0 && (
            <MetricCard icon={<Route className="w-4 h-4 text-indigo-500" />} label="km" value={latestEntry.distance_km} />
          )}
          {latestEntry.active_minutes != null && latestEntry.active_minutes > 0 && (
            <MetricCard icon={<Timer className="w-4 h-4 text-violet-500" />} label="active min" value={latestEntry.active_minutes} />
          )}
        </div>
      )}

      {showToday ? (
        <div className="mt-4 w-full max-w-lg text-left">
          <h3 className="text-sm font-semibold text-slate-700 mb-3 text-center sm:text-left">
            Today&apos;s wearable summary
          </h3>
          <div className="bg-white rounded-3xl p-5 shadow-[var(--shadow-soft)] border border-slate-50 grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            {todaySummary.total_steps > 0 && (
              <SummaryCell label="Steps" value={todaySummary.total_steps} />
            )}
            {todaySummary.average_heart_rate != null && (
              <SummaryCell label="Avg HR" value={todaySummary.average_heart_rate} />
            )}
            {todaySummary.total_calories_burned > 0 && (
              <SummaryCell label="Burned" value={todaySummary.total_calories_burned} />
            )}
            {todaySummary.total_distance_km != null && todaySummary.total_distance_km > 0 && (
              <SummaryCell label="Distance km" value={todaySummary.total_distance_km} />
            )}
            {todaySummary.total_active_minutes != null && todaySummary.total_active_minutes > 0 && (
              <SummaryCell label="Active min" value={todaySummary.total_active_minutes} />
            )}
          </div>
        </div>
      ) : linkState === 'linked' ? (
        <p className="text-sm text-slate-400 max-w-md">
          Device is linked but no readings yet. Data will appear here once your wearable sends
          metrics to the server.
        </p>
      ) : (
        <p className="text-sm text-slate-400 max-w-md">
          Link your device to start receiving wearable data.
        </p>
      )}

      {history.filter(hasWearableMetrics).length > 0 && (
        <div className="mt-8 w-full max-w-lg text-left">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent syncs</h3>
          <div className="space-y-2">
            {history.filter(hasWearableMetrics).map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-2xl px-4 py-3 shadow-[var(--shadow-soft)] border border-slate-50 text-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="text-slate-500 truncate">
                    {entry.recorded_at || 'Unknown time'}
                  </div>
                  <div className="text-slate-700 font-medium whitespace-nowrap">
                    {entry.steps != null && entry.steps > 0 ? `${entry.steps} steps` : '—'}
                  </div>
                </div>
                {(entry.distance_km != null || entry.active_minutes != null) && (
                  <p className="text-xs text-slate-400 mt-1">
                    {entry.distance_km != null && entry.distance_km > 0 ? `${entry.distance_km} km` : ''}
                    {entry.distance_km != null && entry.distance_km > 0 && entry.active_minutes != null && entry.active_minutes > 0 ? ' · ' : ''}
                    {entry.active_minutes != null && entry.active_minutes > 0 ? `${entry.active_minutes} min active` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-white rounded-2xl p-3 shadow-[var(--shadow-soft)] border border-slate-50">
      <div className="mx-auto mb-1 w-fit">{icon}</div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-semibold text-slate-800 text-sm">{value}</p>
    </div>
  );
}

function SummaryCell({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="font-semibold text-slate-800">{value}</p>
    </div>
  );
}
