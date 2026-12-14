import { describe, expect, it } from 'vitest';
import {
  fewestMoves,
  informationGain,
  makeModelReport,
  makeOutlierRound,
  makeSigmoidQuestion,
  makeSplits,
  makeVacuumLevel,
  robotMoves,
} from './gameLevels';
import { createRandom } from './random';
import { boxSummary } from './stats';

const seeds = Array.from({ length: 40 }, (_, i) => i * 97 + 1);

describe('game levels', () => {
  it('always lets the player beat the robot', () => {
    for (const seed of seeds) {
      const level = makeVacuumLevel(createRandom(seed));
      expect(level.dirt).toHaveLength(5);
      expect(fewestMoves(level.robot, level.dirt)).toBeLessThan(robotMoves(level));
    }
  });

  it('has between zero and two outliers per round', () => {
    const counts = seeds.map((s) => boxSummary(makeOutlierRound(createRandom(s))).outliers.length);
    expect(new Set(counts)).toEqual(new Set([0, 1, 2]));
  });

  it('never asks about a point on the decision boundary', () => {
    for (const seed of seeds) {
      const { w, b, x } = makeSigmoidQuestion(createRandom(seed));
      expect(Math.abs(w * x + b)).toBeGreaterThanOrEqual(0.5);
    }
  });

  it('keeps the three diagnoses apart', () => {
    for (const seed of seeds) {
      const random = createRandom(seed);
      const under = makeModelReport(random, 'underfitting');
      const over = makeModelReport(random, 'overfitting');
      const good = makeModelReport(random, 'good fit');
      expect(under.train).toBeGreaterThanOrEqual(30);
      expect(over.test - over.train).toBeGreaterThanOrEqual(20);
      expect(good.test).toBeLessThanOrEqual(12);
    }
  });

  it('computes information gain', () => {
    const gain = informationGain([
      { yes: 4, no: 1 },
      { yes: 1, no: 4 },
    ]);
    expect(gain).toBeCloseTo(0.278, 3);
  });

  it('offers one clearly best split', () => {
    for (const seed of seeds) {
      const gains = makeSplits(createRandom(seed))
        .map(informationGain)
        .sort((a, b) => b - a);
      expect(gains[0] - gains[1]).toBeGreaterThan(0.12);
    }
  });
});
