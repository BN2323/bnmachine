import { Dot } from '@/components/ui/marks';
import type { Point } from '@/lib/linearRegression';
import { FLOOR } from '@/lib/vacuumAgent';

const SPECKS = [
  [0.3, 0.4, 5],
  [0.6, 0.3, 4],
  [0.55, 0.65, 6],
  [0.35, 0.7, 3],
];

interface Props {
  robot: Point;
  dirt: readonly Point[];
  target?: Point;
  width: number;
  height: number;
}

export function Floor({ robot, dirt, target, width, height }: Props) {
  const tileWidth = width / FLOOR.columns;
  const tileHeight = height / FLOOR.rows;
  const centre = (p: Point) => ({ x: (p.x + 0.5) * tileWidth, y: (p.y + 0.5) * tileHeight });
  const { x, y } = centre(robot);
  const radius = Math.min(tileWidth, tileHeight) * 0.4;
  const goal = target && centre(target);

  return (
    <>
      {Array.from({ length: FLOOR.columns * FLOOR.rows }, (_, i) => (
        <rect
          key={i}
          x={(i % FLOOR.columns) * tileWidth + 1}
          y={Math.floor(i / FLOOR.columns) * tileHeight + 1}
          width={tileWidth - 2}
          height={tileHeight - 2}
          fill="var(--tint)"
        />
      ))}
      {dirt.map((tile) =>
        SPECKS.map(([dx, dy, r]) => (
          <Dot
            key={`${tile.x}-${tile.y}-${dx}`}
            cx={(tile.x + dx) * tileWidth}
            cy={(tile.y + dy) * tileHeight}
            r={r}
            fill="var(--series-2)"
            strokeWidth={1}
          />
        )),
      )}
      {goal && (
        <line
          x1={x}
          y1={y}
          x2={goal.x}
          y2={goal.y}
          stroke="var(--series-1)"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
      )}
      <Dot cx={x} cy={y} r={radius} fill="var(--series-3)" />
      <Dot cx={x} cy={y} r={radius * 0.62} fill="#fff" />
      <circle cx={x - radius * 0.25} cy={y - radius * 0.1} r={radius * 0.14} fill="var(--black)" />
      <circle cx={x + radius * 0.25} cy={y - radius * 0.1} r={radius * 0.14} fill="var(--black)" />
    </>
  );
}
