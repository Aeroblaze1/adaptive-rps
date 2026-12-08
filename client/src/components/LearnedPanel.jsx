import React from 'react';
import { motion } from 'framer-motion';
import { OPTIONS, OUTCOMES, getStrongestInsight, prob, rowSum } from '../lib/ai';

const COLUMN_SUBTITLES = ['same', '+1 move', '-1 move'];

function getCellStyle(probability) {
  const baseline = 1 / 3;
  if (probability <= baseline + 0.01) {
    // Neutral at 1/3; slightly dimmer below 1/3
    const dimFactor = Math.max(0, Math.min(1, probability / baseline));
    return {
      backgroundColor: `rgba(15, 23, 42, ${0.4 + 0.25 * dimFactor})`,
      borderColor: `rgba(255, 255, 255, ${0.06 + 0.05 * dimFactor})`,
      boxShadow: 'none',
    };
  }

  // Scale brightness smoothly from 33% -> 100%
  const intensity = Math.min(1, (probability - baseline) / (1 - baseline));
  const bgAlpha = 0.14 + intensity * 0.46;
  const borderAlpha = 0.28 + intensity * 0.62;
  const glowAlpha = intensity * 0.38;

  return {
    backgroundColor: `rgba(34, 211, 238, ${bgAlpha.toFixed(3)})`,
    borderColor: `rgba(103, 232, 249, ${borderAlpha.toFixed(3)})`,
    boxShadow: `0 0 ${Math.round(10 + intensity * 18)}px rgba(34, 211, 238, ${glowAlpha.toFixed(3)})`,
  };
}

export default function LearnedPanel({ counts, accuracyPct, correctCount, totalPredictions }) {
  const insight = getStrongestInsight(counts, 5);
  const clampedAccuracy = Math.max(0, Math.min(100, accuracyPct));
  const beatChance = totalPredictions > 0 && accuracyPct > 33.3;

  return (
    <section className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 backdrop-blur-xl">
      <div>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-white">
            What the AI learned about you
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live 3×3 habit heatmap conditioned on the previous round
          </p>
        </div>

        {/* Live Prediction Accuracy Gauge */}
        <div className="mt-5 rounded-xl border border-white/10 bg-black/35 p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-slate-200">
              AI can predict your next move{' '}
              <span
                className={`font-mono text-base font-bold ${
                  beatChance ? 'text-cyan-300' : 'text-white'
                }`}
              >
                {totalPredictions > 0 ? `${accuracyPct.toFixed(0)}%` : '—'}
              </span>{' '}
              of the time
            </p>
            <span className="font-mono text-[11px] text-slate-400">
              {totalPredictions > 0 ? `${correctCount}/${totalPredictions} hits` : 'Waiting for round 1'}
            </span>
          </div>

          {/* Gauge bar with 33% chance reference marker */}
          <div className="relative mt-3 h-3 w-full rounded-full bg-slate-900/90 border border-white/10 overflow-visible">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400"
              initial={{ width: '0%' }}
              animate={{ width: `${totalPredictions > 0 ? clampedAccuracy : 0}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />
            {/* 33% random chance line */}
            <div
              className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-amber-300/90 shadow-[0_0_8px_rgba(252,211,77,0.7)]"
              style={{ left: '33.33%' }}
              title="33% random chance baseline"
            />
          </div>
          <div className="relative mt-1.5 flex justify-between text-[10px] font-mono text-slate-500">
            <span>0%</span>
            <span
              className="absolute -translate-x-1/2 text-amber-300/90 font-semibold"
              style={{ left: '33.33%' }}
            >
              33% chance
            </span>
            <span>100%</span>
          </div>
        </div>

        {/* 3x3 Habit Heatmap */}
        <div className="mt-5">
          <div className="grid grid-cols-[88px_repeat(3,1fr)] sm:grid-cols-[104px_repeat(3,1fr)] gap-2 items-center mb-2">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Previous
            </div>
            {OPTIONS.map((opt, idx) => (
              <div key={opt} className="text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  {opt}
                </div>
                <div className="text-[10px] text-slate-500">{COLUMN_SUBTITLES[idx]}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((o) => {
              const total = rowSum(counts, o);
              const rowProbs = [0, 1, 2].map((s) => prob(counts, o, s));
              const maxProb = Math.max(...rowProbs);

              return (
                <div
                  key={OUTCOMES[o]}
                  className="grid grid-cols-[88px_repeat(3,1fr)] sm:grid-cols-[104px_repeat(3,1fr)] gap-2 items-stretch"
                >
                  <div className="flex flex-col justify-center rounded-xl border border-white/5 bg-black/25 px-2.5 py-2">
                    <span className="text-xs font-semibold text-slate-200">
                      After {OUTCOMES[o].toUpperCase()}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">n={total}</span>
                  </div>

                  {[0, 1, 2].map((s) => {
                    const p = rowProbs[s];
                    const pct = Math.round(p * 100);
                    const isDominant = total > 0 && Math.abs(p - maxProb) < 1e-9 && p > 1 / 3 + 0.02;

                    return (
                      <motion.div
                        key={`${o}-${s}`}
                        layout
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.35 }}
                        style={getCellStyle(p)}
                        className={`relative flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 transition-all duration-500 ${
                          isDominant ? 'ring-1 ring-cyan-300/60' : ''
                        }`}
                      >
                        <span
                          className={`font-mono text-base sm:text-lg font-bold ${
                            p > 0.45 ? 'text-white' : 'text-slate-200'
                          }`}
                        >
                          {pct}%
                        </span>
                        <span className="font-mono text-[10px] text-slate-300/70">
                          {counts[o][s]}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Insight Sentence (unlocked once a row reaches n >= 5) */}
      <div className="rounded-xl border border-cyan-400/20 bg-gradient-to-r from-cyan-500/[0.08] to-fuchsia-500/[0.08] px-4 py-3">
        {insight ? (
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
            <p className="text-sm font-medium text-cyan-100">{insight.sentence}</p>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Play more rounds to unlock habit insights (requires at least <span className="font-mono text-slate-300">n=5</span> samples in an outcome row).
          </p>
        )}
      </div>
    </section>
  );
}
