import { formatNumber } from '@/lib/format';
import type { BoxSummary } from '@/lib/stats';

const AXIS_Y = 180;
const BOX_Y = 80;

export function boxScale([min, max]: [number, number], width: number) {
  const inner = width - 40;
  return {
    toPixel: (value: number) => 20 + ((value - min) / (max - min)) * inner,
    toValue: (pixel: number) => min + ((pixel - 20) / inner) * (max - min),
  };
}

interface Props {
  summary: BoxSummary;
  range: [number, number];
  width: number;
  showFences?: boolean;
}

export function BoxPlot({ summary, range, width, showFences }: Props) {
  const { toPixel } = boxScale(range, width);
  const { q1, median, q3, inliers, lowerFence, upperFence } = summary;
  const [low, high] = [inliers[0], inliers[inliers.length - 1]];
  const spacing = ((range[1] - range[0]) / 11) * (width < 520 ? 2 : 1);
  const ticks = Array.from(
    { length: Math.floor((range[1] - range[0]) / spacing) + 1 },
    (_, i) => range[0] + i * spacing,
  );
  const line = (x1: number, y1: number, x2: number, y2: number, extra = {}) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink)" strokeWidth={1.5} {...extra} />
  );
  const left = Math.max(2, toPixel(lowerFence));
  const right = Math.min(width - 2, toPixel(upperFence));
  const fence = { stroke: 'var(--series-2)', strokeWidth: 2, strokeDasharray: '6 5' };

  return (
    <>
      {showFences && (
        <>
          <rect
            x={left}
            y={30}
            width={Math.max(0, right - left)}
            height={AXIS_Y - 30}
            fill="var(--tint)"
          />
          {line(left, 30, left, AXIS_Y, fence)}
          {line(right, 30, right, AXIS_Y, fence)}
          <text x={width / 2} y={20} textAnchor="middle">
            Fences {formatNumber(lowerFence, 1)} and {formatNumber(upperFence, 1)}
          </text>
        </>
      )}
      {line(20, AXIS_Y, width - 20, AXIS_Y, { stroke: 'var(--rule)' })}
      {ticks.map((tick) => (
        <text key={tick} x={toPixel(tick)} y={203} textAnchor="middle">
          {formatNumber(tick, 0)}
        </text>
      ))}
      {line(toPixel(low), BOX_Y, toPixel(q1), BOX_Y)}
      {line(toPixel(q3), BOX_Y, toPixel(high), BOX_Y)}
      {line(toPixel(low), BOX_Y - 10, toPixel(low), BOX_Y + 10)}
      {line(toPixel(high), BOX_Y - 10, toPixel(high), BOX_Y + 10)}
      <rect
        x={toPixel(q1)}
        y={BOX_Y - 24}
        width={Math.max(1, toPixel(q3) - toPixel(q1))}
        height={48}
        fill="var(--series-3)"
        stroke="var(--ink)"
        strokeWidth={1.5}
      />
      {line(toPixel(median), BOX_Y - 24, toPixel(median), BOX_Y + 24, {
        stroke: 'var(--black)',
        strokeWidth: 4,
      })}
    </>
  );
}
