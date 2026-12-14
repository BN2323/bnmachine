import { useSimulation } from '@/hooks/useSimulation';
import { haveSettled, makeBlobs, moveCentroids, pickCentroids } from '@/lib/kmeans';
import type { Point } from '@/lib/linearRegression';
import { createRandom } from '@/lib/random';

interface KMeansState {
  points: Point[];
  centroids: Point[];
  moves: number;
  settled: boolean;
}

interface Options {
  k: number;
  pointsPerBlob: number;
  seed: number;
  /** Start with every centroid inside one blob, which makes the moves easier to follow. */
  crowdedStart?: boolean;
}

const freshRandom = () => createRandom(Math.floor(Math.random() * 1e9) + 1);

export function useKMeans({ k, pointsPerBlob, seed, crowdedStart }: Options) {
  const simulation = useSimulation<KMeansState>(() => {
    const random = createRandom(seed);
    const points = makeBlobs(pointsPerBlob, random);
    const candidates = crowdedStart ? points.slice(0, pointsPerBlob) : points;
    return { points, centroids: pickCentroids(candidates, k, random), moves: 0, settled: false };
  });
  const { state, set, run, stop } = simulation;

  const step = (aspect: number) => (s: KMeansState) => {
    if (s.settled) return null;
    const centroids = moveCentroids(s.points, s.centroids, aspect);
    const settled = haveSettled(s.centroids, centroids);
    return { ...s, centroids, settled, moves: settled ? s.moves : s.moves + 1 };
  };

  const restart = (points = state.points, count = state.centroids.length) => {
    stop();
    set({
      points,
      centroids: pickCentroids(points, count, freshRandom()),
      moves: 0,
      settled: false,
    });
  };

  return {
    ...state,
    run: (aspect: number) => run(step(aspect), 550),
    moveOnce: (aspect: number) => {
      stop();
      set(step(aspect)(state) ?? state);
    },
    addPoint: (point: Point) => set({ ...state, points: [...state.points, point], settled: false }),
    restart: () => restart(),
    newData: () => restart(makeBlobs(pointsPerBlob, freshRandom())),
    setK: (count: number) => restart(state.points, count),
  };
}

export function describeProgress(s: { moves: number; settled: boolean }) {
  const moves = `${s.moves} move${s.moves === 1 ? '' : 's'}`;
  if (s.settled) return `Settled after ${moves}.`;
  return s.moves ? `${moves} so far.` : 'Random start.';
}
