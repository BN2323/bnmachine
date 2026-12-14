import { mean, sum } from './stats';
import type { Line } from './linearRegression';
import { clamp } from './format';

export interface Labelled {
  x: number;
  label: 0 | 1;
}

export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function softmax(scores: readonly number[]): number[] {
  const largest = Math.max(...scores); // subtracting it avoids overflow
  const powers = scores.map((s) => Math.exp(s - largest));
  const total = sum(powers);
  return powers.map((p) => p / total);
}

export function crossEntropy(probabilities: readonly number[], labels: readonly number[]): number {
  return mean(
    probabilities.map((raw, i) => {
      const p = clamp(raw, 1e-9, 1 - 1e-9);
      return -(labels[i] * Math.log(p) + (1 - labels[i]) * Math.log(1 - p));
    }),
  );
}

export function logisticGradient({ w, b }: Line, data: readonly Labelled[]): Line {
  const errors = data.map((d) => sigmoid(w * d.x + b) - d.label);
  return { w: mean(errors.map((e, i) => e * data[i].x)), b: mean(errors) };
}

export interface ConfusionMatrix {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
}

export function confusionMatrix(data: readonly Labelled[], threshold: number): ConfusionMatrix {
  const count = (flagged: boolean, label: 0 | 1) =>
    data.filter((d) => d.x >= threshold === flagged && d.label === label).length;
  return { tp: count(true, 1), fp: count(true, 0), fn: count(false, 1), tn: count(false, 0) };
}

/** `precision` is undefined when nothing was flagged as positive. */
export function classificationMetrics({ tp, fp, fn, tn }: ConfusionMatrix) {
  const precision = tp + fp ? tp / (tp + fp) : undefined;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const p = precision ?? 0;
  return {
    accuracy: (tp + tn) / (tp + fp + fn + tn),
    precision,
    recall,
    f1: p + recall ? (2 * p * recall) / (p + recall) : 0,
  };
}
