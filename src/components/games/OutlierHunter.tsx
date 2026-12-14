import { useState } from 'react';
import { formatNumber } from '@/lib/format';
import { makeOutlierRound } from '@/lib/gameLevels';
import { boxSummary } from '@/lib/stats';
import { Game } from './Game';

function Round({ values, onFinish }: { values: number[]; onFinish: (won: boolean) => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [isChecked, setChecked] = useState(false);
  const box = boxSummary(values);
  const isCorrect =
    picked.length === box.outliers.length && picked.every((v) => box.outliers.includes(v));

  const toggle = (value: number) =>
    setPicked(picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);

  const className = (value: number) => {
    if (!isChecked) return undefined;
    if (box.outliers.includes(value)) return 'is-right';
    return picked.includes(value) ? 'is-wrong' : undefined;
  };

  return (
    <>
      <p>
        Q1 is the median of the first four numbers and Q3 of the last four. There may be no outlier,
        one or two.
      </p>
      <div className="choices choices--numbers">
        {values.map((value) => (
          <button
            key={value}
            aria-pressed={picked.includes(value)}
            className={className(value)}
            disabled={isChecked}
            onClick={() => toggle(value)}
          >
            {formatNumber(value, 0)}
          </button>
        ))}
      </div>
      {!isChecked && (
        <button
          className="primary game-next"
          onClick={() => {
            setChecked(true);
            onFinish(isCorrect);
          }}
        >
          {picked.length ? 'Check my outliers' : 'There is no outlier'}
        </button>
      )}
      <p aria-live="polite">
        {isChecked && (
          <>
            <b>{isCorrect ? 'Correct.' : 'Not quite.'}</b> Q1 = {formatNumber(box.q1, 1)}, Q3 ={' '}
            {formatNumber(box.q3, 1)}, IQR = {formatNumber(box.iqr, 1)}. Keep values from{' '}
            {formatNumber(box.lowerFence, 2)} to {formatNumber(box.upperFence, 2)}. Outliers:{' '}
            {box.outliers.map((v) => formatNumber(v, 0)).join(', ') || 'none'}.
          </>
        )}
      </p>
    </>
  );
}

export default function OutlierHunter() {
  return (
    <Game
      id="data"
      title="Outlier hunter"
      rules="Eight sorted numbers. Find Q1, Q3 and the IQR on paper, then select every number outside the fences. This is exactly the sum an exam likes to ask."
      rounds={5}
      makeLevel={makeOutlierRound}
    >
      {(values, onFinish) => <Round values={values} onFinish={onFinish} />}
    </Game>
  );
}
