export const sum = (values: readonly number[]) => values.reduce((total, v) => total + v, 0);
export const mean = (values: readonly number[]) => sum(values) / values.length;

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Population standard deviation (divides by n). */
export function standardDeviation(values: readonly number[]): number {
  const m = mean(values);
  return Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
}

export interface BoxSummary {
  q1: number;
  median: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  inliers: number[];
  outliers: number[];
}

/** Quartiles are the medians of the lower and upper halves. */
export function boxSummary(values: readonly number[]): BoxSummary {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const q1 = median(sorted.slice(0, half));
  const q3 = median(sorted.slice(-half));
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const isInside = (v: number) => v >= lowerFence && v <= upperFence;
  return {
    q1,
    median: median(sorted),
    q3,
    iqr,
    lowerFence,
    upperFence,
    inliers: sorted.filter(isInside),
    outliers: sorted.filter((v) => !isInside(v)),
  };
}

export function minMaxScale(values: readonly number[]): number[] {
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  return values.map((v) => (range ? (v - min) / range : 0));
}

export function standardise(values: readonly number[]): number[] {
  const m = mean(values);
  const sd = standardDeviation(values);
  return values.map((v) => (sd ? (v - m) / sd : 0));
}

/** Pearson correlation. Returns 0 when either variable never changes. */
export function pearson(x: readonly number[], y: readonly number[]): number {
  const mx = mean(x);
  const my = mean(y);
  const covariance = sum(x.map((v, i) => (v - mx) * (y[i] - my)));
  const spread = Math.sqrt(sum(x.map((v) => (v - mx) ** 2)) * sum(y.map((v) => (v - my) ** 2)));
  return spread ? covariance / spread : 0;
}
