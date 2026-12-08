// Pure Rock-Paper-Scissors habit-learning AI (no React dependencies).
// Moves:    0 = Rock, 1 = Paper, 2 = Scissors
// Outcomes: 0 = Win,  1 = Loss,  2 = Tie (from the player's perspective)
// Options:  0 = Stay, 1 = Forward (+1 mod 3), 2 = Backward (+2 mod 3)

export const MOVES = ['Rock', 'Paper', 'Scissors'];
export const OUTCOMES = ['Win', 'Loss', 'Tie'];
export const OPTIONS = ['Stay', 'Forward', 'Backward'];

const OPTION_PHRASES = [
  'stay with the same move',
  'shift forward',
  'shift backward',
];

const OUTCOME_PHRASES = ['After a win', 'After a loss', 'After a tie'];

export function createEmptyCounts() {
  return [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
}

export function rowSum(counts, outcome) {
  return counts[outcome][0] + counts[outcome][1] + counts[outcome][2];
}

/**
 * Determine round outcome from the player's view:
 * 0 = win, 1 = loss, 2 = tie.
 */
export function getOutcome(playerMove, aiMove) {
  if (playerMove === aiMove) return 2;
  if ((playerMove - aiMove + 3) % 3 === 1) return 0;
  return 1;
}

/**
 * Pure transition update: records how the player shifted from prevMove -> newMove
 * conditioned on prevOutcome. Returns a new 3x3 counts matrix.
 */
export function updateCounts(counts, prevMove, prevOutcome, newMove) {
  const next = counts.map((row) => [...row]);
  if (prevMove === null || prevOutcome === null || prevMove === undefined || prevOutcome === undefined) {
    return next;
  }
  const option = (newMove - prevMove + 3) % 3;
  next[prevOutcome][option] += 1;
  return next;
}

/**
 * Smoothed probability P(option s | outcome o) using a Dirichlet(1,1,1) prior.
 */
export function prob(counts, o, s) {
  return (1 + counts[o][s]) / (3 + rowSum(counts, o));
}

/**
 * Marginal information gain proxy for observing one more sample in outcome row o.
 */
export function gain(counts, o) {
  return 1 / (3 + rowSum(counts, o));
}

/**
 * Predict probability distribution [pRock, pPaper, pScissors] for the player's next move.
 */
export function predictPlayer(counts, lastMove, lastOutcome) {
  if (lastMove === null || lastOutcome === null || lastMove === undefined || lastOutcome === undefined) {
    return [1 / 3, 1 / 3, 1 / 3];
  }
  const probs = [0, 0, 0];
  for (let s = 0; s < 3; s += 1) {
    const move = (lastMove + s) % 3;
    probs[move] += prob(counts, lastOutcome, s);
  }
  return probs;
}

/**
 * Return the index of the highest value in probs, breaking ties randomly.
 */
export function argmax(probs) {
  const maxVal = Math.max(...probs);
  const tied = [];
  for (let i = 0; i < probs.length; i += 1) {
    if (Math.abs(probs[i] - maxVal) < 1e-12) {
      tied.push(i);
    }
  }
  return tied[Math.floor(Math.random() * tied.length)];
}

/**
 * ACTIVE AI: picks the move `a` that maximizes expected information gain
 * across the three resulting outcomes (tie / player loses / player wins).
 */
export function chooseActive(counts, lastMove, lastOutcome) {
  const probs = predictPlayer(counts, lastMove, lastOutcome);
  const gains = [0, 1, 2].map((a) => {
    return (
      probs[a] * gain(counts, 2) +           // tie
      probs[(a + 2) % 3] * gain(counts, 1) + // player loses
      probs[(a + 1) % 3] * gain(counts, 0)   // player wins
    );
  });
  return argmax(gains);
}

/**
 * PASSIVE AI: picks Rock, Paper, or Scissors uniformly at random.
 */
export function choosePassive() {
  return Math.floor(Math.random() * 3);
}

/**
 * Pick the strongest learned habit cell among rows with at least `minSamples` observations.
 */
export function getStrongestInsight(counts, minSamples = 5) {
  let best = null;
  for (let o = 0; o < 3; o += 1) {
    const n = rowSum(counts, o);
    if (n < minSamples) continue;
    for (let s = 0; s < 3; s += 1) {
      const p = prob(counts, o, s);
      if (!best || p > best.probability) {
        best = {
          outcome: o,
          option: s,
          probability: p,
          pct: Math.round(p * 100),
          samples: n,
          sentence: `${OUTCOME_PHRASES[o]}, you ${OPTION_PHRASES[s]} ${Math.round(p * 100)}% of the time.`,
        };
      }
    }
  }
  return best;
}

/**
 * For each outcome row (Win / Loss / Tie), return the dominant measured option and its %.
 */
export function getDominantOptions(counts) {
  return [0, 1, 2].map((o) => {
    const probs = [0, 1, 2].map((s) => prob(counts, o, s));
    let topOption = 0;
    for (let s = 1; s < 3; s += 1) {
      if (probs[s] > probs[topOption]) topOption = s;
    }
    return {
      outcome: o,
      option: topOption,
      pct: Math.round(probs[topOption] * 100),
      samples: rowSum(counts, o),
    };
  });
}

const EMOTION_MAP = {
  0: [
    { trait: 'Confidence Lock-In', detail: 'Winning makes you comfortable repeating the move that just worked.' },
    { trait: 'Momentum Shift', detail: 'Even after a win, you advance forward to stay ahead of an expected counter.' },
    { trait: 'Cautious Pivot', detail: 'Winning triggers anticipation of a counter, nudging you backward.' },
  ],
  1: [
    { trait: 'Stubborn Anchor', detail: 'Losses make you hold your ground and double down on the same choice.' },
    { trait: 'Frustration Shift', detail: 'A loss triggers an immediate urge to break away and shift forward.' },
    { trait: 'Defensive Retreat', detail: 'After losing, you instinctively step backward in the cycle.' },
  ],
  2: [
    { trait: 'Deadlock Persistence', detail: 'Mirror rounds make you hold steady and test the opponent again.' },
    { trait: 'Impatience Pivot', detail: 'Ties create urgency to break the stalemate by moving forward.' },
    { trait: 'Contrarian Reset', detail: 'After a tie, you break symmetry by stepping backward.' },
  ],
};

/**
 * Translates the 3x3 counts matrix into a human-readable behavioral & emotional report.
 */
export function getEmotionalReport(counts, accuracyPct, totalPredictions) {
  const dominant = getDominantOptions(counts);
  const rows = dominant.map((d) => {
    const ready = d.samples >= 2;
    const profile = EMOTION_MAP[d.outcome][d.option];
    return {
      outcome: d.outcome,
      outcomeLabel: OUTCOMES[d.outcome],
      optionLabel: OPTIONS[d.option],
      pct: d.pct,
      samples: d.samples,
      ready,
      trait: ready ? profile.trait : 'Observing...',
      detail: ready
        ? profile.detail
        : `Need at least 2 rounds after a ${OUTCOMES[d.outcome].toLowerCase()} to read this reaction.`,
    };
  });

  let level = 'Balanced / Unpredictable';
  let summary = 'Play a few rounds so Adaptive RPS can map how wins, losses, and ties steer your next move.';
  if (totalPredictions >= 6) {
    if (accuracyPct >= 50) {
      level = 'Strong Habit Signature';
      summary = 'Your emotional reactions follow a clear pattern—the AI is consistently anticipating your shifts.';
    } else if (accuracyPct >= 38) {
      level = 'Emerging Pattern';
      summary = 'Subtle post-outcome tendencies are starting to show above random 33% chance.';
    } else {
      level = 'High Variance';
      summary = 'You are mixing your transitions well enough to keep the AI close to random guessing.';
    }
  }

  return { rows, level, summary };
}
