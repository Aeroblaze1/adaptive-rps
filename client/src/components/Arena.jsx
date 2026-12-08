import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOVES } from '../lib/ai';
import MoveIcon from './MoveIcon';

const OUTCOME_BANNER = {
  0: {
    label: 'YOU WIN',
    pill: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_25px_rgba(34,211,238,0.3)]',
    flash: 'from-cyan-500/15 via-transparent to-transparent',
  },
  1: {
    label: 'AI WINS',
    pill: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/50 shadow-[0_0_25px_rgba(232,121,249,0.3)]',
    flash: 'from-fuchsia-500/15 via-transparent to-transparent',
  },
  2: {
    label: 'TIE',
    pill: 'bg-slate-400/15 text-slate-200 border-slate-400/40 shadow-[0_0_20px_rgba(148,163,184,0.2)]',
    flash: 'from-slate-400/10 via-transparent to-transparent',
  },
};

export default function Arena({
  mode,
  onModeChange,
  rounds,
  scores,
  streak,
  phase,
  beatText,
  playerMove,
  aiMove,
  lastOutcome,
  onPlayMove,
  onNewGame,
  isBusy,
}) {
  const banner = phase === 'revealed' && lastOutcome !== null ? OUTCOME_BANNER[lastOutcome] : null;

  const streakLabel =
    streak.count >= 2
      ? `${streak.count} ${streak.type === 'win' ? 'Win' : streak.type === 'loss' ? 'Loss' : 'Tie'} Streak`
      : streak.count === 1
      ? `1 ${streak.type === 'win' ? 'Win' : streak.type === 'loss' ? 'Loss' : 'Tie'}`
      : 'No streak';

  return (
    <section className="relative flex flex-col gap-5 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Subtle outcome colour flash on reveal */}
      <AnimatePresence>
        {banner && (
          <motion.div
            key={`flash-${rounds}`}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${banner.flash}`}
          />
        )}
      </AnimatePresence>

      {/* Top controls: AI Mode toggle + New Game */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-xl border border-white/10 bg-black/40 p-1"
          role="group"
          aria-label="AI Mode"
        >
          {[
            { id: 'active', label: 'ACTIVE AI', hint: 'Info-Gain' },
            { id: 'passive', label: 'PASSIVE AI', hint: 'Random' },
          ].map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onModeChange(item.id)}
                disabled={isBusy}
                className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-lg ${
                      item.id === 'active'
                        ? 'bg-gradient-to-r from-cyan-500/30 to-fuchsia-500/30 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                        : 'bg-white/10 border border-white/20'
                    }`}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>{item.label}</span>
                  <span className="hidden sm:inline text-[10px] opacity-70 font-normal">
                    ({item.hint})
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onNewGame}
          disabled={isBusy || rounds === 0}
          className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/25 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          New game
        </button>
      </div>

      {/* Scoreboard + Round + Streak */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/25 px-4 py-3">
        <div className="flex items-center gap-5">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-cyan-300/80 block">You</span>
            <span className="font-mono text-xl font-bold text-cyan-300">{scores.player}</span>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Ties</span>
            <span className="font-mono text-xl font-bold text-slate-200">{scores.ties}</span>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-[11px] uppercase tracking-wider text-fuchsia-300/80 block">AI</span>
            <span className="font-mono text-xl font-bold text-fuchsia-300">{scores.ai}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Round</span>
            <span className="font-mono text-base font-bold text-white">{rounds}</span>
          </div>
          <div className="h-6 w-px bg-white/10" />
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">Streak</span>
            <span
              className={`text-xs font-semibold ${
                streak.type === 'win'
                  ? 'text-cyan-300'
                  : streak.type === 'loss'
                  ? 'text-fuchsia-300'
                  : 'text-slate-300'
              }`}
            >
              {streakLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Duel Stage: Player vs AI hands */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 py-2">
        {/* Player Hand */}
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border p-5 min-h-[164px] transition-colors ${
            banner && lastOutcome === 0
              ? 'border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_30px_rgba(34,211,238,0.18)]'
              : 'border-white/10 bg-black/30'
          }`}
        >
          <span className="mb-2 text-xs font-semibold uppercase tracking-widest text-cyan-300/90">
            You
          </span>
          <AnimatePresence mode="wait">
            {phase === 'shaking' ? (
              <motion.div
                key="player-shake"
                animate={{ y: [0, -14, 0, -14, 0, -14, 0], rotate: [0, -8, 0, -8, 0, -8, 0] }}
                transition={{ duration: 0.54, ease: 'easeInOut' }}
                className="text-cyan-300"
              >
                <MoveIcon move={0} className="w-16 h-16 sm:w-20 sm:h-20" />
              </motion.div>
            ) : phase === 'revealed' && playerMove !== null ? (
              <motion.div
                key={`player-reveal-${rounds}-${playerMove}`}
                initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="flex flex-col items-center gap-1.5 text-cyan-300"
              >
                <MoveIcon move={playerMove} className="w-16 h-16 sm:w-20 sm:h-20" />
                <span className="text-sm font-semibold text-white">{MOVES[playerMove]}</span>
              </motion.div>
            ) : (
              <motion.div
                key="player-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-2 text-slate-500"
              >
                <MoveIcon move={null} className="w-14 h-14 sm:w-16 sm:h-16" />
                <span className="text-xs">Choose a move</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Center Beat / Result Banner */}
        <div className="flex flex-col items-center justify-center min-w-[120px] min-h-[48px]">
          <AnimatePresence mode="wait">
            {phase === 'shaking' ? (
              <motion.div
                key={beatText}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1.05, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="rounded-full border border-cyan-400/30 bg-white/5 px-4 py-1.5 font-mono text-sm font-bold tracking-wider text-cyan-200"
              >
                {beatText}
              </motion.div>
            ) : banner ? (
              <motion.div
                key={`banner-${rounds}`}
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                className={`rounded-full border px-5 py-1.5 text-sm font-extrabold tracking-widest ${banner.pill}`}
              >
                {banner.label}
              </motion.div>
            ) : (
              <span className="font-mono text-xs font-bold tracking-[0.25em] text-slate-500">
                VS
              </span>
            )}
          </AnimatePresence>
        </div>

        {/* AI Hand */}
        <div
          className={`flex flex-col items-center justify-center rounded-2xl border p-5 min-h-[164px] transition-colors ${
            banner && lastOutcome === 1
              ? 'border-fuchsia-400/60 bg-fuchsia-500/10 shadow-[0_0_30px_rgba(232,121,249,0.18)]'
              : 'border-white/10 bg-black/30'
          }`}
        >
          <span className="mb-2 text-xs font-semibold uppercase tracking-widest text-fuchsia-300/90">
            Adaptive AI
          </span>
          <AnimatePresence mode="wait">
            {phase === 'shaking' ? (
              <motion.div
                key="ai-shake"
                animate={{ y: [0, -14, 0, -14, 0, -14, 0], rotate: [0, 8, 0, 8, 0, 8, 0] }}
                transition={{ duration: 0.54, ease: 'easeInOut' }}
                className="text-fuchsia-300"
              >
                <MoveIcon move={0} className="w-16 h-16 sm:w-20 sm:h-20" />
              </motion.div>
            ) : phase === 'revealed' && aiMove !== null ? (
              <motion.div
                key={`ai-reveal-${rounds}-${aiMove}`}
                initial={{ scale: 0.6, opacity: 0, rotate: 10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                className="flex flex-col items-center gap-1.5 text-fuchsia-300"
              >
                <MoveIcon move={aiMove} className="w-16 h-16 sm:w-20 sm:h-20" />
                <span className="text-sm font-semibold text-white">{MOVES[aiMove]}</span>
              </motion.div>
            ) : (
              <motion.div
                key="ai-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-2 text-slate-500"
              >
                <MoveIcon move={null} className="w-14 h-14 sm:w-16 sm:h-16" />
                <span className="text-xs">Waiting for move</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Move Buttons */}
      <div className="relative z-10 grid grid-cols-3 gap-3">
        {[0, 1, 2].map((move) => (
          <motion.button
            key={move}
            type="button"
            disabled={isBusy}
            whileHover={isBusy ? undefined : { y: -3, scale: 1.02 }}
            whileTap={isBusy ? undefined : { scale: 0.95 }}
            onClick={() => onPlayMove(move)}
            className="group relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] py-4 px-3 text-slate-200 transition-all hover:border-cyan-400/50 hover:text-cyan-200 hover:shadow-[0_0_24px_rgba(34,211,238,0.22)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MoveIcon
              move={move}
              className="w-10 h-10 sm:w-12 sm:h-12 transition-transform group-hover:scale-105"
            />
            <span className="text-sm font-bold tracking-wide">{MOVES[move]}</span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
