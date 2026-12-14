import { useEffect, useRef, useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { ButtonGroup, Panel, Readout, Slider } from '@/components/ui/controls';
import { createRandom, shuffle } from '@/lib/random';

const HEIGHT = 250;

/** Places are fractions of the chart. The first one is the target. */
function makeField(distractors: number, mode: Mode, seed: number) {
  const random = createRandom(seed);
  const columns = Math.ceil(Math.sqrt((distractors + 1) * 1.6));
  const rows = Math.ceil((distractors + 1) / columns);
  const places = Array.from({ length: columns * rows }, (_, i) => ({
    x: ((i % columns) + 0.5 + (random.next() - 0.5) * 0.35) / columns,
    y: (Math.floor(i / columns) + 0.5 + (random.next() - 0.5) * 0.35) / rows,
  }));
  return shuffle(places, random)
    .slice(0, distractors + 1)
    .map((place, i) => {
      const isTarget = i === 0;
      const isDecoy = mode === 'both' && !isTarget && i % 2 === 0;
      return { ...place, isTarget, isBlue: isTarget || isDecoy, isSquare: isDecoy };
    });
}

type Mode = 'colour' | 'both';

export default function PopOut() {
  const [mode, setMode] = useState<Mode>('colour');
  const [distractors, setDistractors] = useState(60);
  const [seed, setSeed] = useState(1);
  const [seconds, setSeconds] = useState<number>();
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
  }, [mode, distractors, seed]);

  const found = () => {
    setSeconds((performance.now() - startedAt.current) / 1000);
    setSeed(seed + 1);
  };
  const reset = () => setSeconds(undefined);

  return (
    <Panel title="Find the blue circle" span={5}>
      <Chart label="Field of shapes with one blue circle" height={HEIGHT}>
        {(width) => {
          const r = Math.min(8, 150 / Math.sqrt(distractors + 20));
          return makeField(distractors, mode, seed).map((item, i) => {
            const [cx, cy] = [item.x * width, item.y * HEIGHT];
            const fill = item.isBlue ? 'var(--series-1)' : 'var(--series-2)';
            if (item.isSquare) {
              return (
                <rect key={i} x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={fill} />
              );
            }
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                onClick={item.isTarget ? found : undefined}
                style={item.isTarget ? { cursor: 'pointer' } : undefined}
              />
            );
          });
        }}
      </Chart>
      <ButtonGroup
        label="Difficulty"
        value={mode}
        onChange={(next) => {
          setMode(next);
          reset();
        }}
        options={[
          { value: 'colour', label: 'Colour only' },
          { value: 'both', label: 'Colour and shape' },
        ]}
      />
      <Slider
        label="Distractors"
        value={distractors}
        display={`${distractors}`}
        min={10}
        max={150}
        step={10}
        onChange={(next) => {
          setDistractors(next);
          reset();
        }}
      />
      <Readout>
        {seconds !== undefined && <b>{seconds.toFixed(1)} seconds. </b>}
        {mode === 'colour'
          ? 'Colour is pre-attentive: the target pops out however many dots there are.'
          : 'Blue squares and red circles are decoys. Combining two features makes you search one by one.'}
      </Readout>
    </Panel>
  );
}
