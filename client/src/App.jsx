import React, { useEffect, useRef, useState } from 'react';
import {
  argmax,
  chooseActive,
  choosePassive,
  createEmptyCounts,
  getOutcome,
  predictPlayer,
  updateCounts,
} from './lib/ai';
import Arena from './components/Arena';
import LearnedPanel from './components/LearnedPanel';
import EmotionAndHowItWorks from './components/EmotionAndHowItWorks';
import SelfReport from './components/SelfReport';
import Stats from './components/Stats';

const INITIAL_SCORES = { player: 0, ai: 0, ties: 0 };
const INITIAL_STREAK = { type: null, count: 0 };
const INITIAL_PRED = { correct: 0, total: 0 };

export default function App() {
  const [tab, setTab] = useState(() =>
    window.location.pathname === '/stats' ? 'stats' : 'arena'
  );
  const [mode, setMode] = useState('active');
  const [counts, setCounts] = useState(createEmptyCounts);
  const [lastMove, setLastMove] = useState(null);
  const [lastOutcome, setLastOutcome] = useState(null);
  const [rounds, setRounds] = useState(0);
  const [scores, setScores] = useState(INITIAL_SCORES);
  const [streak, setStreak] = useState(INITIAL_STREAK);
  const [predictionStats, setPredictionStats] = useState(INITIAL_PRED);

  const [phase, setPhase] = useState('idle');
  const [beatText, setBeatText] = useState('');
  const [revealedMoves, setRevealedMoves] = useState({ player: null, ai: null });

  const [showSelfReport, setShowSelfReport] = useState(false);
  const [selfReportTriggered, setSelfReportTriggered] = useState(false);
  const [sessionSaved, setSessionSaved] = useState(false);

  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    const onPopState = () => {
      setTab(window.location.pathname === '/stats' ? 'stats' : 'arena');
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      clearTimers();
    };
  }, []);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    const nextPath = nextTab === 'stats' ? '/stats' : '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  const accuracyPct =
    predictionStats.total > 0 ? (predictionStats.correct / predictionStats.total) * 100 : 0;

  const saveSession = async (extra = {}) => {
    if (rounds === 0) return;
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          rounds,
          accuracy: Number(accuracyPct.toFixed(1)),
          counts,
          ...extra,
        }),
      });
    } catch {
      // Persistence is optional; ignore network errors gracefully
    }
  };

  const resetGame = (nextMode = mode) => {
    clearTimers();
    setMode(nextMode);
    setCounts(createEmptyCounts());
    setLastMove(null);
    setLastOutcome(null);
    setRounds(0);
    setScores(INITIAL_SCORES);
    setStreak(INITIAL_STREAK);
    setPredictionStats(INITIAL_PRED);
    setPhase('idle');
    setBeatText('');
    setRevealedMoves({ player: null, ai: null });
    setShowSelfReport(false);
    setSelfReportTriggered(false);
    setSessionSaved(false);
  };

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    resetGame(nextMode);
  };

  const handleNewGame = () => {
    if (rounds >= 10 && !sessionSaved) {
      saveSession();
    }
    resetGame(mode);
  };

  const handlePlayMove = (playerMove) => {
    if (phase === 'shaking') return;
    clearTimers();

    // Compute AI choice and prediction BEFORE revealing this round
    const aiMove =
      mode === 'active'
        ? chooseActive(counts, lastMove, lastOutcome)
        : choosePassive();

    const predictedProbs = predictPlayer(counts, lastMove, lastOutcome);
    const predictedMove = argmax(predictedProbs);
    const isCorrectPrediction = predictedMove === playerMove;

    setPhase('shaking');
    setBeatText('Rock...');

    const t1 = setTimeout(() => setBeatText('Paper...'), 160);
    const t2 = setTimeout(() => setBeatText('Scissors...'), 320);
    const t3 = setTimeout(() => setBeatText('SHOOT!'), 480);

    const t4 = setTimeout(() => {
      const outcome = getOutcome(playerMove, aiMove);
      const nextCounts = updateCounts(counts, lastMove, lastOutcome, playerMove);
      const nextRounds = rounds + 1;

      setCounts(nextCounts);
      setLastMove(playerMove);
      setLastOutcome(outcome);
      setRounds(nextRounds);
      setRevealedMoves({ player: playerMove, ai: aiMove });
      setPhase('revealed');

      setScores((prev) => ({
        player: prev.player + (outcome === 0 ? 1 : 0),
        ai: prev.ai + (outcome === 1 ? 1 : 0),
        ties: prev.ties + (outcome === 2 ? 1 : 0),
      }));

      const outcomeType = outcome === 0 ? 'win' : outcome === 1 ? 'loss' : 'tie';
      setStreak((prev) =>
        prev.type === outcomeType
          ? { type: outcomeType, count: prev.count + 1 }
          : { type: outcomeType, count: 1 }
      );

      setPredictionStats((prev) => ({
        correct: prev.correct + (isCorrectPrediction ? 1 : 0),
        total: prev.total + 1,
      }));

      if (nextRounds >= 30 && !selfReportTriggered) {
        setSelfReportTriggered(true);
        const modalTimer = setTimeout(() => setShowSelfReport(true), 650);
        timersRef.current.push(modalTimer);
      }
    }, 560);

    timersRef.current = [t1, t2, t3, t4];
  };

  const handleSubmitReport = (selfReport, awarenessScore) => {
    setSessionSaved(true);
    saveSession({ selfReport, awarenessScore });
  };

  return (
    <div className="relative min-h-screen bg-[#070913] text-slate-100 overflow-hidden">
      {/* Subtle animated gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-drift-slow absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[130px]" />
        <div className="animate-drift-reverse absolute -bottom-40 -right-32 h-[460px] w-[460px] rounded-full bg-fuchsia-500/15 blur-[140px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header + Navigation */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Adaptive <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">RPS</span>
            </h1>
            <p className="text-xs text-slate-400">
              Rock-Paper-Scissors with live emotional &amp; habit inference
            </p>
          </div>

          <nav className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
            {[
              { id: 'arena', label: 'Arena' },
              { id: 'stats', label: 'Stats' },
            ].map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-white/15 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </header>

        {/* Main View */}
        {tab === 'arena' ? (
          <main>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 flex flex-col">
                <Arena
                  mode={mode}
                  onModeChange={handleModeChange}
                  rounds={rounds}
                  scores={scores}
                  streak={streak}
                  phase={phase}
                  beatText={beatText}
                  playerMove={revealedMoves.player}
                  aiMove={revealedMoves.ai}
                  lastOutcome={lastOutcome}
                  onPlayMove={handlePlayMove}
                  onNewGame={handleNewGame}
                  isBusy={phase === 'shaking'}
                />
              </div>
              <div className="lg:col-span-5 flex flex-col">
                <LearnedPanel
                  counts={counts}
                  accuracyPct={accuracyPct}
                  correctCount={predictionStats.correct}
                  totalPredictions={predictionStats.total}
                />
              </div>
            </div>

            <EmotionAndHowItWorks
              counts={counts}
              accuracyPct={accuracyPct}
              totalPredictions={predictionStats.total}
              mode={mode}
            />
          </main>
        ) : (
          <main>
            <Stats />
          </main>
        )}
      </div>

      {/* 30-Round Self-Awareness Modal */}
      {showSelfReport && (
        <SelfReport
          isOpen={showSelfReport}
          counts={counts}
          onSubmitReport={handleSubmitReport}
          onKeepPlaying={() => setShowSelfReport(false)}
          onNewGame={() => resetGame(mode)}
        />
      )}
    </div>
  );
}
