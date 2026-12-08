// Simulates a "win-stay, lose-shift" player for 200 rounds against ACTIVE and PASSIVE AI.

async function main() {
  const {
    OUTCOMES,
    argmax,
    chooseActive,
    choosePassive,
    createEmptyCounts,
    getOutcome,
    predictPlayer,
    prob,
    rowSum,
    updateCounts,
  } = await import('../client/src/lib/ai.js');

  /**
   * Simulated human habit:
   * - After WIN:  stay (90%), otherwise shift
   * - After LOSS: shift forward (85%), otherwise stay/backward
   * - After TIE:  shift backward (70%), otherwise stay/forward
   */
  function sampleHumanMove(lastMove, lastOutcome) {
    if (lastMove === null || lastOutcome === null) {
      return Math.floor(Math.random() * 3);
    }
    const r = Math.random();
    let option;
    if (lastOutcome === 0) {
      option = r < 0.9 ? 0 : r < 0.95 ? 1 : 2;
    } else if (lastOutcome === 1) {
      option = r < 0.85 ? 1 : r < 0.925 ? 0 : 2;
    } else {
      option = r < 0.7 ? 2 : r < 0.85 ? 0 : 1;
    }
    return (lastMove + option) % 3;
  }

  function runSimulation(mode, rounds = 200) {
    let counts = createEmptyCounts();
    let lastMove = null;
    let lastOutcome = null;
    let correctPredictions = 0;

    for (let round = 1; round <= rounds; round += 1) {
      const aiMove =
        mode === 'active'
          ? chooseActive(counts, lastMove, lastOutcome)
          : choosePassive();

      const predictedProbs = predictPlayer(counts, lastMove, lastOutcome);
      const predictedMove = argmax(predictedProbs);
      const playerMove = sampleHumanMove(lastMove, lastOutcome);

      if (predictedMove === playerMove) {
        correctPredictions += 1;
      }

      if (lastMove !== null && lastOutcome !== null) {
        counts = updateCounts(counts, lastMove, lastOutcome, playerMove);
      }

      lastMove = playerMove;
      lastOutcome = getOutcome(playerMove, aiMove);
    }

    const accuracy = ((correctPredictions / rounds) * 100).toFixed(1);
    return { counts, accuracy };
  }

  function printReport(label, result) {
    console.log(`\n=== ${label} (200 rounds) ===`);
    console.log(`Prediction accuracy: ${result.accuracy}% (chance: 33.3%)`);
    console.log('Outcome   | Stay         | Forward      | Backward     | n');
    console.log('----------|--------------|--------------|--------------|----');
    for (let o = 0; o < 3; o += 1) {
      const cells = [0, 1, 2].map((s) => {
        const pct = Math.round(prob(result.counts, o, s) * 100);
        return `${String(pct).padStart(3)}% (${String(result.counts[o][s]).padStart(3)})`;
      });
      console.log(
        `${OUTCOMES[o].padEnd(9)} | ${cells.join(' | ')} | ${rowSum(result.counts, o)}`
      );
    }
  }

  printReport('ACTIVE AI (Info-Gain)', runSimulation('active', 200));
  printReport('PASSIVE AI (Random)', runSimulation('passive', 200));
}

main();
