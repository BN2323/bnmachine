import { useMemo, useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Panel, Readout, Slider, Sliders } from '@/components/ui/controls';
import { Dot } from '@/components/ui/marks';
import { clamp } from '@/lib/format';
import { createRandom } from '@/lib/random';

const HEIGHT = 250;
const RINGS: [number, string][] = [
  [118, 'var(--series-1)'],
  [90, '#fff'],
  [62, 'var(--series-1)'],
  [34, '#fff'],
  [13, 'var(--series-2)'],
];

function describe(bias: number, variance: number) {
  if (bias < 40 && variance < 40) return ['Low bias, low variance.', 'The goal.'];
  if (bias < 40)
    return [
      'High variance.',
      'Right on average but scattered: overfitting. Bagging (random forest) helps.',
    ];
  if (variance < 40)
    return ['High bias.', 'Consistent, but consistently wrong: underfitting. Boosting helps.'];
  return ['High bias and high variance.', 'The worst of both.'];
}

export default function Dartboard() {
  const [bias, setBias] = useState(15);
  const [variance, setVariance] = useState(70);
  const darts = useMemo(() => {
    const random = createRandom(12);
    return Array.from({ length: 14 }, () => [random.gaussian(), random.gaussian()]);
  }, []);
  const [verdict, advice] = describe(bias, variance);

  return (
    <Panel title="Throw darts with bias and variance" span={6}>
      <Chart label="Dartboard" height={HEIGHT}>
        {(width) => {
          const spread = 3 + variance * 0.42;
          return (
            <>
              {RINGS.map(([r, fill]) => (
                <Dot key={r} cx={width / 2} cy={HEIGHT / 2} r={r} fill={fill} />
              ))}
              {darts.map(([dx, dy], i) => (
                <Dot
                  key={i}
                  cx={clamp(width / 2 + bias * 0.7 + dx * spread, 6, width - 6)}
                  cy={clamp(HEIGHT / 2 - bias * 0.55 + dy * spread, 6, HEIGHT - 6)}
                  r={5.5}
                  fill="var(--series-3)"
                />
              ))}
            </>
          );
        }}
      </Chart>
      <Sliders>
        <Slider
          label="Bias"
          value={bias}
          display={`${bias}%`}
          min={0}
          max={100}
          step={1}
          onChange={setBias}
        />
        <Slider
          label="Variance"
          value={variance}
          display={`${variance}%`}
          min={0}
          max={100}
          step={1}
          onChange={setVariance}
        />
      </Sliders>
      <Readout>
        <b>{verdict}</b> {advice}
      </Readout>
    </Panel>
  );
}
