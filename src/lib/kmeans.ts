import { clamp } from './format';
import { mean, sum } from './stats';
import type { Point } from './linearRegression';
import { shuffle, type Random } from './random';

/*
 * Points are stored as fractions of the map (0 to 1 on both axes). `aspect` is the
 * map's width divided by its height, so distances match what is drawn on screen.
 */
export function squaredDistance(a: Point, b: Point, aspect = 1): number {
  return ((a.x - b.x) * aspect) ** 2 + (a.y - b.y) ** 2;
}

export function nearestCentroid(point: Point, centroids: readonly Point[], aspect = 1): number {
  let best = 0;
  centroids.forEach((c, i) => {
    if (squaredDistance(point, c, aspect) < squaredDistance(point, centroids[best], aspect))
      best = i;
  });
  return best;
}

/** One k-means move: assign every point, then shift each centroid to its group's mean. */
export function moveCentroids(points: readonly Point[], centroids: readonly Point[], aspect = 1) {
  const groups = points.map((p) => nearestCentroid(p, centroids, aspect));
  return centroids.map((centroid, i) => {
    const members = points.filter((_, j) => groups[j] === i);
    if (!members.length) return centroid;
    return { x: mean(members.map((p) => p.x)), y: mean(members.map((p) => p.y)) };
  });
}

export const haveSettled = (before: readonly Point[], after: readonly Point[]) =>
  after.every((c, i) => squaredDistance(c, before[i]) < 1e-12);

/** Within-cluster sum of squares, also called inertia. */
export function wcss(points: readonly Point[], centroids: readonly Point[], aspect = 1): number {
  return sum(
    points.map((p) => squaredDistance(p, centroids[nearestCentroid(p, centroids, aspect)], aspect)),
  );
}

export function pickCentroids(points: readonly Point[], k: number, random: Random): Point[] {
  return shuffle(points, random).slice(0, k);
}

/** Best WCSS found for k = 1 to maxK, trying several random starts for each. */
export function elbowCurve(
  points: readonly Point[],
  maxK: number,
  random: Random,
  aspect = 1,
  restarts = 12,
): number[] {
  return Array.from({ length: maxK }, (_, index) => {
    const scores = Array.from({ length: restarts }, () => {
      let centroids = pickCentroids(points, index + 1, random);
      for (let move = 0; move < 15; move++) centroids = moveCentroids(points, centroids, aspect);
      return wcss(points, centroids, aspect);
    });
    return Math.min(...scores);
  });
}

const BLOB_CENTRES = [
  [0.2, 0.3],
  [0.5, 0.75],
  [0.8, 0.28],
  [0.83, 0.78],
];

export function makeBlobs(pointsPerBlob: number, random: Random): Point[] {
  return BLOB_CENTRES.flatMap(([x, y]) =>
    Array.from({ length: pointsPerBlob }, () => ({
      x: clamp(x + random.gaussian() * 0.055, 0.03, 0.97),
      y: clamp(y + random.gaussian() * 0.085, 0.05, 0.95),
    })),
  );
}

/** Keep the part of a polygon that is closer to `own` than to `other`. */
function clipToNearest(polygon: Point[], own: Point, other: Point): Point[] {
  const middle = { x: (own.x + other.x) / 2, y: (own.y + other.y) / 2 };
  const side = (p: Point) =>
    (p.x - middle.x) * (other.x - own.x) + (p.y - middle.y) * (other.y - own.y);
  return polygon.flatMap((p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    const [sp, sq] = [side(p), side(q)];
    const kept = sp <= 0 ? [p] : [];
    if (sp * sq < 0) {
      const t = sp / (sp - sq);
      kept.push({ x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) });
    }
    return kept;
  });
}

/** The region of a width by height map belonging to each site (a Voronoi diagram). */
export function voronoiCells(sites: readonly Point[], width: number, height: number): Point[][] {
  const map = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  return sites.map((site) =>
    sites.reduce(
      (cell, other) =>
        other.x === site.x && other.y === site.y ? cell : clipToNearest(cell, site, other),
      map,
    ),
  );
}
