import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Bars, Panel, Readout, Slider } from '@/components/ui/controls';
import { Curve, Dot } from '@/components/ui/marks';
import { clamp, formatNumber } from '@/lib/format';
import type { Point } from '@/lib/linearRegression';
import { fitPolynomial } from '@/lib/polynomial';
import { mean } from '@/lib/stats';

const HEIGHT = 290;
const truth = (x: number) => Math.sin(2.6 * x + 0.4);
const TRAIN: Point[] = [0.2, -0.16, 0.22, -0.1, -0.2, 0.17, -0.14, 0.2, -0.22, 0.1].map(
  (noise, i) => {
    const x = -1 + (i * 2) / 9;
    return { x, y: truth(x) + noise };
  },
);
const TEST: Point[] = [
  [-0.9, -0.1],
  [-0.62, 0.12],
  [-0.33, -0.08],
  [-0.08, 0.14],
  [0.16, -0.12],
  [0.42, 0.06],
  [0.7, -0.13],
  [0.93, 0.09],
].map(([x, noise]) => ({ x, y: truth(x) + noise }));

const errorOn = (model: (x: number) => number, points: readonly Point[]) =>
  mean(points.map((p) => (model(p.x) - p.y) ** 2));

export default function OverfittingLab() {
  const [degree, setDegree] = useState(1);
  const model = fitPolynomial(TRAIN, degree);
  const trainError = errorOn(model, TRAIN);
  const testError = errorOn(model, TEST);

  return (
    <Panel title="Raise the complexity until it overfits">
      <Chart label="Polynomial fitted to training points" height={HEIGHT}>
        {(width) => {
          const x = (v: number) => 20 + ((v + 1) / 2) * (width - 40);
          const y = (v: number) => HEIGHT / 2 + 10 - v * HEIGHT * 0.29;
          const square = (cx: number, cy: number, key?: number) => (
            <rect
              key={key}
              x={cx - 6}
              y={cy - 6}
              width={12}
              height={12}
              fill="var(--series-2)"
              stroke="var(--ink)"
              strokeWidth={1.5}
            />
          );
          return (
            <>
              <Curve
                points={Array.from({ length: 201 }, (_, i) => -1 + i / 100).map((v) => ({
                  x: x(v),
                  y: clamp(y(model(v)), -40, HEIGHT + 40),
                }))}
                color="var(--series-1)"
                width={5}
              />
              {TRAIN.map((p) => (
                <Dot key={p.x} cx={x(p.x)} cy={y(p.y)} fill="var(--series-3)" />
              ))}
              {TEST.map((p) => square(x(p.x), y(p.y), p.x))}
              <Dot cx={22} cy={16} r={7} fill="var(--series-3)" />
              <text x={36} y={21}>
                training data
              </text>
              {square(148, 16)}
              <text x={162} y={21}>
                test data
              </text>
            </>
          );
        }}
      </Chart>
      <Slider
        label="Polynomial degree"
        value={degree}
        display={`${degree}`}
        min={0}
        max={9}
        step={1}
        onChange={setDegree}
      />
      <Bars
        bars={[
          { label: 'Train error', share: trainError / 0.6, text: formatNumber(trainError, 3) },
          { label: 'Test error', share: testError / 0.6, text: formatNumber(testError, 3) },
        ]}
      />
      <Readout>
        {degree < 2 && (
          <>
            <b>Underfitting.</b> High bias: both errors are high.
          </>
        )}
        {degree >= 2 && degree < 8 && (
          <>
            <b>{degree < 6 ? 'Good balance.' : 'Getting risky.'}</b>{' '}
            {degree < 6
              ? 'Both errors are low.'
              : 'Training error still falls, but test error has stopped improving.'}
          </>
        )}
        {degree >= 8 && (
          <>
            <b>Overfitting.</b> High variance: training error keeps falling while test error climbs.
          </>
        )}
      </Readout>
    </Panel>
  );
}
