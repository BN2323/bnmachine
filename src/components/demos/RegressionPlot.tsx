import { Chart } from '@/components/ui/Chart';
import { Axis, DragHandle, Dot, linePath } from '@/components/ui/marks';
import { clamp } from '@/lib/format';
import { predict, type Line, type Point } from '@/lib/linearRegression';

const HEIGHT = 320;
const LEFT = 24;
const BOTTOM = HEIGHT - 24;

interface Props {
  points: readonly Point[];
  line: Line;
  /** Omit to make the points fixed. */
  onChange?: (points: Point[]) => void;
  /** Two draggable ends of the line, at x = 1 and x = 9. */
  onLineChange?: (line: Line) => void;
  /** A second line to compare with. */
  reference?: Line;
}

/** Points and a line on axes that run from 0 to 10. Dashed lines are the errors. */
export function RegressionPlot({ points, line, onChange, onLineChange, reference }: Props) {
  return (
    <Chart
      label="Scatter plot with a regression line"
      height={HEIGHT}
      onBackgroundClick={onChange && ((p, size) => onChange([...points, toData(p, size.width)]))}
    >
      {(width) => {
        const pixel = (p: Point) => toPixels(p, width);
        const across = (l: Line) =>
          linePath([0, 10].map((x) => pixel({ x, y: clamp(predict(l, x), -1e4, 1e4) })));
        const corner = pixel({ x: 0, y: 0 });
        const ends = [
          { x: 1, y: predict(line, 1) },
          { x: 9, y: predict(line, 9) },
        ];
        return (
          <>
            <Axis from={corner} to={pixel({ x: 10, y: 0 })} />
            <Axis from={corner} to={pixel({ x: 0, y: 10 })} />
            <text x={width - 12} y={HEIGHT - 6} textAnchor="end">
              x
            </text>
            <text x={6} y={18}>
              y
            </text>
            {points.map((p, i) => (
              <path
                key={i}
                d={linePath([pixel(p), pixel({ x: p.x, y: clamp(predict(line, p.x), 0, 10.4) })])}
                stroke="var(--series-2)"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
            ))}
            {reference && <path d={across(reference)} stroke="var(--series-5)" strokeWidth={5} />}
            <path d={across(line)} stroke="var(--series-1)" strokeWidth={5} />
            {points.map((p, i) => {
              const at = pixel(p);
              return onChange ? (
                <DragHandle
                  key={i}
                  {...at}
                  label={`Point ${i + 1}`}
                  color="var(--series-3)"
                  onMove={(to) =>
                    onChange(points.map((old, j) => (j === i ? toData(to, width) : old)))
                  }
                />
              ) : (
                <Dot key={i} cx={at.x} cy={at.y} fill="var(--series-3)" />
              );
            })}
            {onLineChange &&
              ends.map((end, i) => (
                <DragHandle
                  key={end.x}
                  {...pixel(end)}
                  label={i ? 'Right end of your line' : 'Left end of your line'}
                  color="var(--series-1)"
                  onMove={(to) => {
                    const y = toData(to, width).y;
                    const [y1, y2] = i ? [ends[0].y, y] : [y, ends[1].y];
                    const w = (y2 - y1) / 8;
                    onLineChange({ w, b: y1 - w });
                  }}
                />
              ))}
          </>
        );
      }}
    </Chart>
  );
}

const toPixels = (p: Point, width: number) => ({
  x: LEFT + (p.x / 10) * (width - 36),
  y: BOTTOM - (p.y / 10) * (HEIGHT - 36),
});

const toData = (p: Point, width: number) => ({
  x: clamp(((p.x - LEFT) / (width - 36)) * 10, 0, 10),
  y: clamp(((BOTTOM - p.y) / (HEIGHT - 36)) * 10, 0, 10),
});
