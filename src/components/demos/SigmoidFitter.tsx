import { Chart } from '@/components/ui/Chart';
import { Panel, Readout, Row, Slider, Sliders } from '@/components/ui/controls';
import { Curve, Dot } from '@/components/ui/marks';
import { useSimulation } from '@/hooks/useSimulation';
import { crossEntropy, logisticGradient, sigmoid, type Labelled } from '@/lib/classification';
import { formatNumber, plural } from '@/lib/format';
import type { Line } from '@/lib/linearRegression';

const HEIGHT = 300;
const PEOPLE: Labelled[] = [
  ...[1, 1.8, 2.6, 3.3, 4.1, 5.4].map((x) => ({ x, label: 0 as const })),
  ...[4.8, 5.9, 6.6, 7.3, 8.1, 9].map((x) => ({ x, label: 1 as const })),
];
const EXTREME: Labelled = { x: 19, label: 1 };

interface Model extends Line {
  threshold: number;
  data: Labelled[];
}

/** Many small gradient steps per frame. The bias gets a larger step so training is quick to watch. */
function train(model: Model): Model | null {
  let { w, b } = model;
  let size = 0;
  for (let i = 0; i < 60; i++) {
    const g = logisticGradient({ w, b }, model.data);
    w -= 0.03 * g.w;
    b -= 0.09 * g.b;
    size = Math.hypot(g.w, g.b);
  }
  return size < 0.002 ? null : { ...model, w, b };
}

export default function SigmoidFitter() {
  const { state, set, run, stop, running } = useSimulation<Model>({
    w: 0.4,
    b: -1,
    threshold: 0.5,
    data: PEOPLE,
  });
  const { w, b, threshold, data } = state;
  const probability = (x: number) => sigmoid(w * x + b);
  const isWrong = (d: Labelled) => probability(d.x) >= threshold !== (d.label === 1);
  const mistakes = data.filter(isWrong).length;
  const hasExtreme = data.includes(EXTREME);
  const change = (update: Partial<Model>) => {
    stop();
    set({ ...state, ...update });
  };

  return (
    <Panel title="Squash a line into a probability" span={7}>
      <Chart label="Sigmoid curve with two classes" height={HEIGHT}>
        {(width) => {
          const maxX = hasExtreme ? 20 : 10;
          const x = (v: number) => 34 + (v / maxX) * (width - 46);
          const y = (p: number) => HEIGHT - 38 - p * (HEIGHT - 70);
          const boundary = w ? (Math.log(threshold / (1 - threshold)) - b) / w : -1;
          const [from, to] = w > 0 ? [boundary, maxX] : [0, boundary];
          const isVisible = boundary > 0 && boundary < maxX;
          return (
            <>
              {isVisible && (
                <rect
                  x={x(from)}
                  y={y(1) - 18}
                  width={x(to) - x(from)}
                  height={y(0) - y(1) + 36}
                  fill="var(--tint)"
                />
              )}
              {[0, 0.5, 1].map((p) => (
                <g key={p}>
                  <line x1={34} x2={width - 12} y1={y(p)} y2={y(p)} stroke="var(--rule)" />
                  <text x={28} y={y(p) + 5} textAnchor="end">
                    {p}
                  </text>
                </g>
              ))}
              {isVisible && (
                <line
                  x1={x(boundary)}
                  x2={x(boundary)}
                  y1={y(1) - 18}
                  y2={y(0) + 18}
                  stroke="var(--ink)"
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
              )}
              <Curve
                points={Array.from({ length: 121 }, (_, i) => (i / 120) * maxX).map((v) => ({
                  x: x(v),
                  y: y(probability(v)),
                }))}
                color="var(--series-1)"
                width={5}
              />
              {data.map((d) => (
                <g key={d.x}>
                  <Dot
                    cx={x(d.x)}
                    cy={y(d.label)}
                    fill={d.label ? 'var(--series-2)' : 'var(--series-3)'}
                  />
                  {isWrong(d) && (
                    <Dot cx={x(d.x)} cy={y(d.label)} r={14} fill="none" strokeWidth={2.5} />
                  )}
                </g>
              ))}
              <text x={38} y={y(1) - 8}>
                passed = 1
              </text>
              <text x={38} y={y(0) + 26}>
                failed = 0
              </text>
              <text x={width - 12} y={HEIGHT - 6} textAnchor="end">
                hours studied →
              </text>
            </>
          );
        }}
      </Chart>
      <Sliders>
        <Slider
          label="Weight w"
          value={w}
          min={-3}
          max={4}
          step={0.05}
          onChange={(v) => change({ w: v })}
        />
        <Slider
          label="Bias b"
          value={b}
          min={-16}
          max={8}
          step={0.1}
          onChange={(v) => change({ b: v })}
        />
        <Slider
          label="Threshold"
          value={threshold}
          min={0.05}
          max={0.95}
          step={0.05}
          onChange={(v) => change({ threshold: v })}
        />
      </Sliders>
      <Row>
        <button className="primary" onClick={running ? stop : () => run(train)}>
          {running ? 'Stop' : 'Train it'}
        </button>
        <button onClick={() => change({ data: hasExtreme ? PEOPLE : [...PEOPLE, EXTREME] })}>
          {hasExtreme ? 'Remove the extreme point' : 'Add an extreme point'}
        </button>
      </Row>
      <Readout>
        <b>{plural(mistakes, 'mistake')}</b>
        {mistakes > 0 && ' (ringed)'}, cross-entropy{' '}
        {formatNumber(
          crossEntropy(
            data.map((d) => probability(d.x)),
            data.map((d) => d.label),
          ),
          3,
        )}
        . The shaded side is predicted as class 1.
        {hasExtreme &&
          ' The far point sits on the flat part, so it barely pulls the curve. It would tilt a straight line.'}
      </Readout>
    </Panel>
  );
}
