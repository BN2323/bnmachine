import { useState } from 'react';
import { RegressionPlot } from '@/components/demos/RegressionPlot';
import { formatNumber } from '@/lib/format';
import { makeLinePoints } from '@/lib/gameLevels';
import { leastSquares, meanSquaredError, type Line, type Point } from '@/lib/linearRegression';
import { Game } from './Game';

/** You win the point if your MSE is at most this many times the best possible. */
const TOLERANCE = 1.3;

function Round({ points, onFinish }: { points: Point[]; onFinish: (won: boolean) => void }) {
  const [line, setLine] = useState<Line>({ w: 0, b: 5 });
  const [isLocked, setLocked] = useState(false);
  const best = leastSquares(points);
  const [yours, lowest] = [line, best].map((l) => meanSquaredError(l, points));
  const won = yours <= lowest * TOLERANCE;

  return (
    <>
      <p>Drag the two blue handles until the dashed errors are as small as possible.</p>
      <RegressionPlot
        points={points}
        line={line}
        onLineChange={isLocked ? undefined : setLine}
        reference={isLocked ? best : undefined}
      />
      {!isLocked && (
        <button
          className="primary game-next"
          onClick={() => {
            setLocked(true);
            onFinish(won);
          }}
        >
          Lock in my line
        </button>
      )}
      <p aria-live="polite">
        {isLocked && (
          <>
            <b>{won ? 'Great eye.' : 'Not close enough.'}</b> Your MSE is {formatNumber(yours)} and
            the lowest possible is {formatNumber(lowest)}, at ŷ = {formatNumber(best.w)}x +{' '}
            {formatNumber(best.b)} (the green line).
          </>
        )}
      </p>
    </>
  );
}

export default function EyeballTheLine() {
  return (
    <Game
      id="lin"
      title="Eyeball the line"
      rules="Be the gradient descent. Place the best straight line by eye. You get the point if your MSE is within 30% of the lowest possible."
      rounds={4}
      makeLevel={makeLinePoints}
    >
      {(points, onFinish) => <Round points={points} onFinish={onFinish} />}
    </Game>
  );
}
