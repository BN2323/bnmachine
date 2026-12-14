import { describe, expect, it } from 'vitest';
import { classificationMetrics, confusionMatrix, sigmoid, softmax } from './classification';
import { cosineSimilarity, euclidean, manhattan } from './distance';
import { entropy, gini } from './impurity';
import { gradientStep, leastSquares, meanSquaredError, rSquared } from './linearRegression';
import { fitPolynomial } from './polynomial';

const points = [
  { x: 1, y: 2 },
  { x: 2, y: 2.6 },
  { x: 3, y: 4.2 },
  { x: 5, y: 5.6 },
];

describe('linear regression', () => {
  it('takes one gradient step as worked out by hand', () => {
    const step = gradientStep({ w: 1, b: 0 }, [{ x: 2, y: 6 }], 0.1);
    expect(step.w).toBeCloseTo(1.8);
    expect(step.b).toBeCloseTo(0.4);
  });

  it('converges to the exact least-squares line', () => {
    let line = { w: -0.5, b: 9 };
    for (let i = 0; i < 8000; i++) line = gradientStep(line, points, 0.05);
    const exact = leastSquares(points);
    expect(line.w).toBeCloseTo(exact.w, 5);
    expect(line.b).toBeCloseTo(exact.b, 5);
  });

  it('reports R squared of 0 for always predicting the mean', () => {
    const average = (2 + 2.6 + 4.2 + 5.6) / 4;
    expect(rSquared({ w: 0, b: average }, points)).toBeCloseTo(0);
  });

  it('agrees with a degree 1 polynomial fit', () => {
    const line = leastSquares(points);
    expect(fitPolynomial(points, 1)(4)).toBeCloseTo(line.w * 4 + line.b);
    expect(meanSquaredError(line, points)).toBeGreaterThan(0);
  });
});

describe('classification', () => {
  it('computes sigmoid and softmax', () => {
    expect(sigmoid(0)).toBe(0.5);
    const probabilities = softmax([2, 1, 0]);
    [0.665, 0.245, 0.09].forEach((p, i) => expect(probabilities[i]).toBeCloseTo(p, 3));
    expect(softmax([1000, 0])[0]).toBeCloseTo(1);
  });

  it('computes accuracy, precision, recall and F1', () => {
    const metrics = classificationMetrics({ tp: 60, fp: 15, fn: 20, tn: 105 });
    expect(metrics).toMatchObject({ accuracy: 0.825, precision: 0.8, recall: 0.75 });
    expect(metrics.f1).toBeCloseTo(0.774, 3);
  });

  it('has no precision when nothing is flagged', () => {
    const matrix = confusionMatrix([{ x: 0.2, label: 1 }], 0.5);
    expect(matrix).toEqual({ tp: 0, fp: 0, fn: 1, tn: 0 });
    expect(classificationMetrics(matrix).precision).toBeUndefined();
  });
});

describe('impurity and distance', () => {
  it('scores mixed and pure groups', () => {
    expect(entropy(0.75)).toBeCloseTo(0.811, 3);
    expect(gini(0.75)).toBe(0.375);
    expect([entropy(0), entropy(1), gini(1)]).toEqual([0, 0, 0]);
  });

  it('measures three distances', () => {
    const [a, b] = [
      { x: 2, y: 1 },
      { x: 5, y: 5 },
    ];
    expect(euclidean(a, b)).toBe(5);
    expect(manhattan(a, b)).toBe(7);
    expect(cosineSimilarity(a, b)).toBeCloseTo(0.949, 3);
    expect(cosineSimilarity({ x: 0, y: 0 }, b)).toBeUndefined();
  });
});
