import type { Point } from './linearRegression';

export const euclidean = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const manhattan = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Undefined when either point is the origin, which has no direction. */
export function cosineSimilarity(a: Point, b: Point): number | undefined {
  const lengths = Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y);
  return lengths ? (a.x * b.x + a.y * b.y) / lengths : undefined;
}
