import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPTIONS, OUTCOMES, getDominantOptions, getEmotionalReport } from '../lib/ai';

const QUESTION_LABELS = ['After you WIN', 'After you LOSE', 'After you TIE'];

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-emerald-400" aria-label="Match">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.15" />
      <path d="M8 12.5L10.8 15.2L16.5 9.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-rose-400" aria-label="Mismatch">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.15" />
      <path d="M9 9L15 15M15 9L9 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function SelfReport({
  isOpen,
  counts,
  onSubmitReport,
  onKeepPlaying,
  onNewGame,
}) {
  const [answers, setAnswers] = useState([null, null, null]);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const measured = getDominantOptions(counts);
  const emotionReport = getEmotionalReport(counts, 0, 0);
  const allAnswered = answers.every((a) => a !== null);

  const awarenessScore = allAnswered
    ? answers.reduce((acc, ans, idx) => acc + (ans === measured[idx].option ? 1 : 0), 0)
    : 0;

  const handleSelect = (outcomeIdx, optionIdx) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[outcomeIdx] = optionIdx;
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!allAnswered) return;
    setSubmitted(true);
    onSubmitReport(answers, awarenessScore);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0b1020]/95 p-6 shadow-[0_0_60px_rgba(34,211,238,0.18)]"
        >
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                  30 ROUNDS COMPLETE
                </span>
                <h2 className="mt-2 text-xl font-bold text-white">Self-Awareness Check</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Before seeing your full verdict: after you WIN / LOSE / TIE, what do you usually do?
                </p>
              </div>

              <div className="flex flex-col gap-3.5">
                {QUESTION_LABELS.map((label, oIdx) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
                      {label}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {OPTIONS.map((optLabel, sIdx) => {
                        const checked = answers[oIdx] === sIdx;
                        return (
                          <label
                            key={optLabel}
                            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                              checked
                                ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                                : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/25 hover:text-slate-200'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`outcome-${oIdx}`}
                              value={sIdx}
                              checked={checked}
                              onChange={() => handleSelect(oIdx, sIdx)}
                              className="sr-only"
                            />
                            <span>{optLabel}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={!allAnswered}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Reveal What the AI Measured
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">Your Habits vs. Reality</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    People often don&apos;t know their own habits.
                  </p>
                </div>
                <div className="shrink-0 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300">
                    Awareness score
                  </div>
                  <div className="font-mono text-xl font-extrabold text-white">
                    {awarenessScore}/3
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {[0, 1, 2].map((oIdx) => {
                  const userAns = answers[oIdx];
                  const aiTop = measured[oIdx];
                  const matched = userAns === aiTop.option;

                  return (
                    <div
                      key={OUTCOMES[oIdx]}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          After {OUTCOMES[oIdx]} •{' '}
                          <span className="text-fuchsia-300">{emotionReport.rows[oIdx].trait}</span>
                        </div>
                        <div className="mt-1 text-sm text-slate-200">
                          You thought:{' '}
                          <span className="font-semibold text-white">{OPTIONS[userAns]}</span>
                          <span className="mx-2 text-slate-600">•</span>
                          AI measured:{' '}
                          <span className="font-semibold text-cyan-300">
                            {OPTIONS[aiTop.option]} ({aiTop.pct}%)
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {matched ? <CheckIcon /> : <CrossIcon />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={onKeepPlaying}
                  className="rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Keep playing
                </button>
                <button
                  type="button"
                  onClick={onNewGame}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                >
                  New game
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
