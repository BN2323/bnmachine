import { describe, expect, it } from 'vitest';
import { CHART_CASES, LEARNING_CASES, METRIC_CASES } from './choiceData';
import { GAMES, starsFor } from './gameInfo';

describe('games', () => {
  it('asks every prepared question once', () => {
    expect(GAMES.ml.rounds).toBe(LEARNING_CASES.length);
    expect(GAMES.viz.rounds).toBe(CHART_CASES.length);
    expect(GAMES.eval.rounds).toBe(METRIC_CASES.length * 2);
  });

  it('gives stars for half, three quarters and full marks', () => {
    expect([0, 3, 4, 5, 6, 7, 8].map((score) => starsFor(score, 8))).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });
});
