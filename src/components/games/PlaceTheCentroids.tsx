import { useMemo, useState } from 'react';
import { KMeansMap } from '@/components/demos/KMeansMap';
import { Row } from '@/components/ui/controls';
import { formatNumber } from '@/lib/format';
import { elbowCurve, makeBlobs, wcss } from '@/lib/kmeans';
import type { Point } from '@/lib/linearRegression';
import { createRandom } from '@/lib/random';
import { Feedback } from './Feedback';
import { Game } from './Game';

const TOLERANCE = 1.25;

interface Level {
  points: Point[];
  k: number;
}

function Round({ points, k, onFinish }: Level & { onFinish: (won: boolean) => void }) {
  const [centroids, setCentroids] = useState<Point[]>([]);
  const [aspect, setAspect] = useState(2);
  const [isLocked, setLocked] = useState(false);
  const best = useMemo(
    () => elbowCurve(points, k, createRandom(3), aspect, 20)[k - 1],
    [points, k, aspect],
  );
  const yours = centroids.length ? wcss(points, centroids, aspect) : 0;
  const won = yours <= best * TOLERANCE;
  const left = k - centroids.length;

  return (
    <>
      <p>
        {left
          ? `Click the map to place ${left} more ${left === 1 ? 'centroid' : 'centroids'}.`
          : 'All placed. Lock them in, or clear and try again.'}
      </p>
      <KMeansMap
        points={points}
        centroids={centroids}
        height={320}
        label="Map for placing centroids"
        onPick={
          left
            ? (point, ratio) => {
                setAspect(ratio);
                setCentroids([...centroids, point]);
              }
            : undefined
        }
      />
      {!isLocked && (
        <Row>
          <button
            className="primary"
            disabled={left > 0}
            onClick={() => {
              setLocked(true);
              onFinish(won);
            }}
          >
            Lock them in
          </button>
          <button disabled={!centroids.length} onClick={() => setCentroids([])}>
            Clear
          </button>
        </Row>
      )}
      <Feedback won={isLocked ? won : undefined}>
        <b>{won ? 'You cluster like a computer.' : 'K-means did better.'}</b> Your WCSS is{' '}
        {formatNumber(yours)} and the best found is {formatNumber(best)}. The best spot for a
        centroid is the mean of its group.
      </Feedback>
    </>
  );
}

export default function PlaceTheCentroids() {
  return (
    <Game<Level>
      id="clus"
      makeLevel={(random, round) => ({ points: makeBlobs(9, random), k: [4, 3, 4, 2][round] })}
    >
      {(level, onFinish) => <Round {...level} onFinish={onFinish} />}
    </Game>
  );
}
