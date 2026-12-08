import React from 'react';
import { getEmotionalReport } from '../lib/ai';

export default function EmotionAndHowItWorks({
  counts,
  accuracyPct,
  totalPredictions,
  mode,
}) {
  const report = getEmotionalReport(counts, accuracyPct, totalPredictions);

  return (
    <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Detailed Emotion & Behavioral Report */}
      <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white">
              Detailed Emotion &amp; Habit Report
            </h2>
            <p className="mt-1 text-xs text-slate-400">{report.summary}</p>
          </div>
          <span className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-200">
            {report.level}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {report.rows.map((row) => (
            <div
              key={row.outcome}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/25 p-4"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-semibold uppercase tracking-wider">
                    After {row.outcomeLabel}
                  </span>
                  <span className="font-mono">n={row.samples}</span>
                </div>

                <div className="mt-2 text-sm font-bold text-white">{row.trait}</div>

                {row.ready && (
                  <div className="mt-1 font-mono text-xs text-cyan-300">
                    {row.optionLabel} • {row.pct}%
                  </div>
                )}

                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {row.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How Adaptive RPS Self-Learns (Description on the website) */}
      <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">How Adaptive RPS Self-Learns</h2>
        <p className="mt-1 text-xs text-slate-400">
          Currently running in{' '}
          <span className="font-semibold text-slate-200">
            {mode === 'active' ? 'ACTIVE (Info-Gain)' : 'PASSIVE (Random)'}
          </span>{' '}
          mode.
        </p>

        <ol className="mt-4 flex flex-col gap-3 text-xs leading-relaxed text-slate-300">
          <li className="rounded-xl border border-white/5 bg-black/20 p-3">
            <span className="font-semibold text-cyan-300">1. Tracks reactions, not static picks: </span>
            After every Win, Loss, or Tie, the AI records whether you <strong className="text-white">Stay</strong>, shift <strong className="text-white">Forward</strong> (R→P→S), or shift <strong className="text-white">Backward</strong>.
          </li>
          <li className="rounded-xl border border-white/5 bg-black/20 p-3">
            <span className="font-semibold text-cyan-300">2. Smooth Bayesian updating: </span>
            Each cell begins at an unbiased <span className="font-mono">33%</span> prior and updates smoothly with every round via <span className="font-mono text-slate-200">(1 + count) / (3 + row total)</span>.
          </li>
          <li className="rounded-xl border border-white/5 bg-black/20 p-3">
            <span className="font-semibold text-fuchsia-300">3. Active vs. Passive learning: </span>
            <strong className="text-white">ACTIVE AI</strong> chooses moves that maximize expected information gain across under-tested outcomes to expose your habits faster, while <strong className="text-white">PASSIVE AI</strong> picks uniformly at random.
          </li>
        </ol>
      </section>
    </div>
  );
}
