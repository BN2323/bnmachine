import { useMemo, useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Panel, Readout, Slider } from '@/components/ui/controls';
import { Dot } from '@/components/ui/marks';
import { squaredDistance } from '@/lib/kmeans';
import { makeDataset, type Sample } from '@/lib/neuralNetwork';
import { createRandom } from '@/lib/random';
import { mean } from '@/lib/stats';

const HEIGHT = 340;

/** Copy the label of the closest known example (1-nearest neighbour). */
const guess = (examples: readonly Sample[], target: Sample) =>
  [...examples].sort((a, b) => squaredDistance(a, target) - squaredDistance(b, target))[0].label;

export default function LearningFromExamples() {
  const [count, setCount] = useState(4);
  const [train, test] = useMemo(() => {
    const random = createRandom(31);
    return [makeDataset('ring', random, 60), makeDataset('ring', random, 80)];
  }, []);
  const examples = train.slice(0, count);
  const results = test.map((s) => ({ ...s, correct: guess(examples, s) === s.label }));
  const accuracy = mean(results.map((r) => Number(r.correct)));

  return (
    <Panel title="More experience, better performance">
      <Chart label="Examples and test points" height={HEIGHT}>
        {(width) => {
          const scale = Math.min(width, HEIGHT) / 2 - 8;
          const at = (s: Sample) => ({ cx: width / 2 + s.x * scale, cy: HEIGHT / 2 - s.y * scale });
          return (
            <>
              {results.map((s, i) => (
                <text
                  key={i}
                  x={at(s).cx}
                  y={at(s).cy + 5}
                  textAnchor="middle"
                  style={{
                    fill: s.correct ? 'var(--ink-soft)' : 'var(--series-2)',
                    fontWeight: 700,
                  }}
                >
                  {s.correct ? '·' : '✕'}
                </text>
              ))}
              {examples.map((s, i) => (
                <Dot key={i} {...at(s)} fill={s.label ? 'var(--series-3)' : 'var(--series-1)'} />
              ))}
            </>
          );
        }}
      </Chart>
      <Slider
        label="Experience E: labelled examples seen"
        value={count}
        display={`${count}`}
        min={1}
        max={60}
        step={1}
        onChange={setCount}
      />
      <Readout>
        <b>Performance P: {Math.round(accuracy * 100)}% of 80 new points correct.</b> The task T is
        to tell the inner group (yellow) from the outer ring (blue). Nobody wrote a rule: each new
        point copies its nearest example. Crosses are mistakes.
      </Readout>
    </Panel>
  );
}
