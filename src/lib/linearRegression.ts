import { mean } from './stats';

export interface Point {
  x: number;
  y: number;
}

export interface Line {
  w: number;
  b: number;
}

export const predict = ({ w, b }: Line, x: number) => w * x + b;

export function meanSquaredError(line: Line, points: readonly Point[]): number {
  return points.length ? mean(points.map((p) => (predict(line, p.x) - p.y) ** 2)) : 0;
}

/** Share of the variance explained. Undefined when y never changes. */
export function rSquared(line: Line, points: readonly Point[]): number | undefined {
  if (!points.length) return undefined;
  const average = mean(points.map((p) => p.y));
  const total = mean(points.map((p) => (p.y - average) ** 2));
  return total ? 1 - meanSquaredError(line, points) / total : undefined;
}

/** Gradient without the factor 2, which is absorbed into the learning rate. */
export function gradient(line: Line, points: readonly Point[]): Line {
  const errors = points.map((p) => predict(line, p.x) - p.y);
  return { w: mean(errors.map((e, i) => e * points[i].x)), b: mean(errors) };
}

export function gradientStep(line: Line, points: readonly Point[], learningRate: number): Line {
  const g = gradient(line, points);
  return { w: line.w - learningRate * g.w, b: line.b - learningRate * g.b };
}

/** The exact least-squares line. */
export function leastSquares(points: readonly Point[]): Line {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const spread = mean(points.map((p) => (p.x - mx) ** 2));
  const w = spread ? mean(points.map((p) => (p.x - mx) * (p.y - my))) / spread : 0;
  return { w, b: my - w * mx };
}
