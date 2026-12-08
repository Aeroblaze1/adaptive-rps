import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError('Could not reach the stats API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const totalSessions = stats ? stats.active.sessions + stats.passive.sessions : 0;

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Active vs. Passive AI Benchmark</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Average prediction accuracy across recorded sessions
          </p>
        </div>
        <button
          type="button"
          onClick={loadStats}
          disabled={loading}
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:bg-white/10 disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {loading && !stats ? (
        <div className="py-16 text-center text-sm text-slate-400">Loading session stats...</div>
      ) : error ? (
        <div className="mt-6 rounded-xl border border-rose-500/20 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error}
        </div>
      ) : !stats?.dbConnected || totalSessions === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-black/25 p-10 text-center">
          <p className="text-base font-semibold text-slate-200">
            {stats?.dbConnected === false
              ? 'Database not connected'
              : 'No saved sessions yet'}
          </p>
          <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
            {stats?.dbConnected === false
              ? 'Running in local memory-only mode (MONGODB_URI is not configured). Games still work live in the Arena!'
              : 'Play at least 10 rounds and click "New game" or complete the 30-round Self-Report check to save a session.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {/* Simple plain-div bar chart with 33.3% random chance reference */}
          <div className="relative rounded-2xl border border-white/10 bg-black/35 p-6">
            <div className="flex flex-col gap-6">
              {[
                {
                  key: 'active',
                  label: 'ACTIVE AI (Info-Gain)',
                  data: stats.active,
                  barClass: 'from-cyan-400 to-sky-500 shadow-[0_0_20px_rgba(34,211,238,0.35)]',
                  textClass: 'text-cyan-300',
                },
                {
                  key: 'passive',
                  label: 'PASSIVE AI (Random)',
                  data: stats.passive,
                  barClass: 'from-fuchsia-400 to-purple-500 shadow-[0_0_20px_rgba(232,121,249,0.3)]',
                  textClass: 'text-fuchsia-300',
                },
              ].map((item) => (
                <div key={item.key} className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-200">{item.label}</span>
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-slate-400">
                        {item.data.sessions} {item.data.sessions === 1 ? 'session' : 'sessions'}
                      </span>
                      <span className={`font-mono text-lg font-bold ${item.textClass}`}>
                        {item.data.avgAccuracy.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="relative h-8 w-full rounded-xl border border-white/10 bg-slate-900/90 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, item.data.avgAccuracy)}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className={`h-full rounded-xl bg-gradient-to-r ${item.barClass}`}
                    />
                    {/* 33.3% chance marker */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-amber-300/80"
                      style={{ left: '33.33%' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>0%</span>
              <span className="font-mono text-amber-300/90">
                Yellow line = 33.3% random chance
              </span>
              <span>100%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4">
              <div className="text-xs uppercase tracking-wider text-cyan-300/80">
                Active Sessions
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.active.sessions}
              </div>
            </div>
            <div className="rounded-xl border border-fuchsia-400/20 bg-fuchsia-500/[0.06] p-4">
              <div className="text-xs uppercase tracking-wider text-fuchsia-300/80">
                Passive Sessions
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.passive.sessions}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
