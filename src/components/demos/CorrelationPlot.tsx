import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Panel, Readout, Row } from '@/components/ui/controls';
import { Axis, DragHandle, linePath } from '@/components/ui/marks';
import { clamp, formatNumber } from '@/lib/format';
import { leastSquares, predict, type Point } from '@/lib/linearRegression';
import { pearson } from '@/lib/stats';

const HEIGHT = 270;
const PAD = 14;
const XS = [12, 20, 28, 36, 44, 56, 64, 72, 80, 88];
const JITTER = [4, -5, 6, -3, 5, -6, 3, -4, 5, -2];

const PRESETS: Record<string, Point[]> = {
  'Strong +': XS.map((x, i) => ({ x, y: 12 + x * 0.8 + JITTER[i] })),
  'Strong −': XS.map((x, i) => ({ x, y: 92 - x * 0.8 + JITTER[i] })),
  None: [70, 28, 55, 85, 20, 62, 38, 80, 25, 58].map((y, i) => ({ x: XS[i], y })),
  Curve: XS.map((x) => ({ x, y: 15 + (x - 50) ** 2 / 24 })),
};

function describe(r: number) {
  const size = Math.abs(r);
  if (size < 0.3) {
    return 'Little or no linear relationship. There may still be a curve: Pearson only sees straight lines.';
  }
  return `${size > 0.7 ? 'Strong' : 'Moderate'} ${r > 0 ? 'positive' : 'negative'} linear relationship.`;
}

export default function CorrelationPlot() {
  const [points, setPoints] = useState(PRESETS['Strong +']);
  const r = pearson(
    points.map((p) => p.x),
    points.map((p) => p.y),
  );
  const line = leastSquares(points);

  return (
    <Panel title="Pearson correlation: drag the points" span={6}>
      <Chart label="Scatter plot with movable points" height={HEIGHT}>
        {(width) => {
          const toPixels = (p: Point) => ({
            x: PAD + (p.x / 100) * (width - 2 * PAD),
            y: HEIGHT - PAD - (p.y / 100) * (HEIGHT - 2 * PAD),
          });
          const toData = (p: Point) => ({
            x: clamp(((p.x - PAD) / (width - 2 * PAD)) * 100, 0, 100),
            y: clamp(((HEIGHT - PAD - p.y) / (HEIGHT - 2 * PAD)) * 100, 0, 100),
          });
          const corner = toPixels({ x: 0, y: 0 });
          return (
            <>
              <Axis from={corner} to={toPixels({ x: 100, y: 0 })} />
              <Axis from={corner} to={toPixels({ x: 0, y: 100 })} />
              <path
                d={linePath([0, 100].map((x) => toPixels({ x, y: predict(line, x) })))}
                stroke="var(--series-2)"
                strokeWidth={3}
              />
              {points.map((point, i) => (
                <DragHandle
                  key={i}
                  {...toPixels(point)}
                  label={`Point ${i + 1}`}
                  color="var(--series-1)"
                  onMove={(p) => setPoints(points.map((old, j) => (j === i ? toData(p) : old)))}
                />
              ))}
            </>
          );
        }}
      </Chart>
      <Row>
        {Object.entries(PRESETS).map(([name, preset]) => (
          <button key={name} onClick={() => setPoints(preset)}>
            {name}
          </button>
        ))}
      </Row>
      <Readout>
        <b>r = {formatNumber(r)}.</b> {describe(r)}
      </Readout>
    </Panel>
  );
}
