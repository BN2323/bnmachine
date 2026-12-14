import { Chart } from '@/components/ui/Chart';
import { Figures, Panel, Readout, Row, Slider, Sliders } from '@/components/ui/controls';
import { Axis, Curve, Dot } from '@/components/ui/marks';
import { useSimulation } from '@/hooks/useSimulation';
import { clamp, formatNumber } from '@/lib/format';
import {
  gradient,
  gradientStep,
  meanSquaredError,
  rSquared,
  type Line,
  type Point,
} from '@/lib/linearRegression';
import { RegressionPlot } from './RegressionPlot';

const START_LINE: Line = { w: -0.5, b: 9 };
const START_POINTS = [
  [1, 2],
  [2, 2.6],
  [3, 4.2],
  [4.2, 4],
  [5, 5.6],
  [6.3, 6],
  [7.2, 7.8],
  [8.4, 7.6],
  [9.2, 9],
].map(([x, y]) => ({ x, y }));

type Status = 'ready' | 'manual' | 'learning' | 'converged' | 'diverged';

interface Model {
  points: Point[];
  line: Line;
  learningRate: number;
  steps: number;
  status: Status;
}

function learn(model: Model): Model | null {
  const { points, line, learningRate } = model;
  if (!points.length || model.status === 'converged' || model.status === 'diverged') return null;
  const slope = gradient(line, points);
  if (Math.hypot(slope.w, slope.b) < 0.004) return { ...model, status: 'converged' };
  const next = gradientStep(line, points, learningRate);
  const status = meanSquaredError(next, points) > 1e7 ? 'diverged' : 'learning';
  return { ...model, line: next, steps: model.steps + 1, status };
}

/** Slow at first so each step is visible, then faster. */
function learnFrame(model: Model): Model | null {
  let current = model;
  for (let i = 0; i < (model.steps < 40 ? 1 : 6); i++) {
    const next = learn(current);
    if (!next) return current === model ? null : current;
    current = next;
  }
  return current;
}

function describe({ status, steps, line, learningRate }: Model) {
  switch (status) {
    case 'ready':
      return 'Press run and watch the ball roll to the bottom of the cost curve.';
    case 'manual':
      return 'Fitting by hand. Try to beat gradient descent.';
    case 'learning':
      return learningRate < 0.005
        ? 'Learning, but slowly: the steps are tiny.'
        : 'Learning: each step moves against the gradient.';
    case 'converged':
      return `Converged after ${steps} steps at ŷ = ${formatNumber(line.w)}x + ${formatNumber(line.b)}.`;
    case 'diverged':
      return 'Diverged. The learning rate is too high, so every step jumps further away. Lower it and reset.';
  }
}

function CostCurve({ points, line }: { points: readonly Point[]; line: Line }) {
  return (
    <Chart label="Cost for each value of w" height={230}>
      {(width, height) => {
        if (!points.length) return null;
        const weights = Array.from({ length: 61 }, (_, i) => -4 + i * 0.15);
        const costs = weights.map((w) => meanSquaredError({ ...line, b: line.b, w }, points));
        const lowest = Math.min(...costs);
        const highest = Math.min(Math.max(...costs), lowest + 320);
        const x = (w: number) => 10 + ((w + 4) / 9) * (width - 20);
        const y = (cost: number) =>
          height - 34 - ((cost - lowest) / (highest - lowest)) * (height - 60);
        return (
          <>
            <Curve
              points={weights.map((w, i) => ({ x: x(w), y: y(costs[i]) }))}
              color="var(--ink)"
              width={3}
            />
            <Dot
              cx={clamp(x(line.w), 8, width - 8)}
              cy={clamp(y(meanSquaredError(line, points)), 10, height - 34)}
              r={9}
              fill="var(--series-2)"
            />
            <Axis from={{ x: 10, y: height - 24 }} to={{ x: width - 10, y: height - 24 }} />
            <text x={width / 2} y={height - 6} textAnchor="middle">
              weight w
            </text>
            <text x={width / 2} y={16} textAnchor="middle">
              cost J
            </text>
          </>
        );
      }}
    </Chart>
  );
}

export default function LineFitter() {
  const {
    state: model,
    set,
    run,
    stop,
    running,
  } = useSimulation<Model>({
    points: START_POINTS,
    line: START_LINE,
    learningRate: 0.02,
    steps: 0,
    status: 'ready',
  });
  const { points, line, learningRate, steps } = model;
  const cost = meanSquaredError(line, points);
  const fit = rSquared(line, points);

  const change = (update: Partial<Model>) => {
    stop();
    set({ ...model, ...update });
  };
  const changePoints = (next: Point[]) => change({ points: next, status: 'ready', steps: 0 });

  return (
    <>
      <Panel title="Click to add points, drag to move them" span={7}>
        <RegressionPlot points={points} line={line} onChange={changePoints} />
        <Figures
          items={[
            { label: 'MSE', value: cost > 1e5 ? 'huge' : formatNumber(cost) },
            { label: 'R²', value: fit === undefined || cost > 1e5 ? 'n/a' : formatNumber(fit) },
            { label: 'Steps', value: `${steps}` },
          ]}
        />
        <Row>
          <button className="primary" onClick={running ? stop : () => run(learnFrame)}>
            {running ? 'Stop' : 'Run gradient descent'}
          </button>
          <button onClick={() => change(learn(model) ?? {})}>One step</button>
          <button onClick={() => change({ line: START_LINE, steps: 0, status: 'ready' })}>
            Reset line
          </button>
          <button onClick={() => changePoints([])}>Clear points</button>
        </Row>
      </Panel>
      <Panel title="The cost as w changes, with b held still" span={5}>
        <CostCurve points={points} line={line} />
        <Sliders>
          <Slider
            label="Weight w"
            value={clamp(line.w, -3, 4)}
            min={-3}
            max={4}
            step={0.05}
            display={Math.abs(line.w) > 100 ? 'huge' : formatNumber(line.w)}
            onChange={(w) => change({ line: { ...line, w }, steps: 0, status: 'manual' })}
          />
          <Slider
            label="Bias b"
            value={clamp(line.b, -6, 12)}
            min={-6}
            max={12}
            step={0.1}
            display={Math.abs(line.b) > 100 ? 'huge' : formatNumber(line.b)}
            onChange={(b) => change({ line: { ...line, b }, steps: 0, status: 'manual' })}
          />
          <Slider
            label="Learning rate η"
            value={learningRate}
            min={0.001}
            max={0.07}
            step={0.001}
            display={learningRate.toFixed(3)}
            onChange={(rate) => set({ ...model, learningRate: rate })}
          />
        </Sliders>
        <Readout>{describe(model)}</Readout>
      </Panel>
    </>
  );
}
