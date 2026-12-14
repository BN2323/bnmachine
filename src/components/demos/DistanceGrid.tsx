import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { DragHandle, linePath } from '@/components/ui/marks';
import { Figures, Panel } from '@/components/ui/controls';
import { cosineSimilarity, euclidean, manhattan } from '@/lib/distance';
import { clamp, formatNumber } from '@/lib/format';
import type { Point } from '@/lib/linearRegression';

const HEIGHT = 320;
const MAX_Y = 7;
const LEFT = 30;
const BOTTOM = HEIGHT - 26;

export default function DistanceGrid() {
  const [a, setA] = useState<Point>({ x: 1, y: 2 });
  const [b, setB] = useState<Point>({ x: 4, y: 6 });
  const cosine = cosineSimilarity(a, b);

  return (
    <Panel title="Drag a and b to compare distances">
      <Chart label="Grid with two movable points" height={HEIGHT}>
        {(width) => {
          const cell = Math.min((width - 60) / 8, (HEIGHT - 50) / MAX_Y);
          const maxX = Math.floor((width - 44) / cell);
          const toPixels = (p: Point) => ({ x: LEFT + p.x * cell, y: BOTTOM - p.y * cell });
          const toGrid = (p: Point) => ({
            x: clamp(Math.round((p.x - LEFT) / cell), 0, maxX),
            y: clamp(Math.round((BOTTOM - p.y) / cell), 0, MAX_Y),
          });
          const [pa, pb, origin] = [a, b, { x: 0, y: 0 }].map(toPixels);
          return (
            <>
              {Array.from({ length: maxX + 1 }, (_, x) => {
                const p = toPixels({ x, y: 0 });
                return (
                  <g key={x}>
                    <path d={linePath([p, toPixels({ x, y: MAX_Y })])} stroke="var(--rule)" />
                    <text x={p.x} y={HEIGHT - 6} textAnchor="middle">
                      {x}
                    </text>
                  </g>
                );
              })}
              {Array.from({ length: MAX_Y + 1 }, (_, y) => {
                const p = toPixels({ x: 0, y });
                return (
                  <g key={y}>
                    <path d={linePath([p, toPixels({ x: maxX, y })])} stroke="var(--rule)" />
                    <text x={22} y={p.y + 5} textAnchor="end">
                      {y}
                    </text>
                  </g>
                );
              })}
              <path
                d={linePath([pa, origin, pb])}
                fill="none"
                stroke="var(--series-6)"
                strokeWidth={3}
              />
              <path
                d={linePath([pa, { x: pb.x, y: pa.y }, pb])}
                fill="none"
                stroke="var(--series-2)"
                strokeWidth={4}
                strokeDasharray="9 6"
              />
              <path d={linePath([pa, pb])} stroke="var(--series-1)" strokeWidth={5} />
              {(
                [
                  ['a', a, pa, setA],
                  ['b', b, pb, setB],
                ] as const
              ).map(([name, value, pixel, setValue]) => (
                <g key={name}>
                  <DragHandle
                    {...pixel}
                    label={`Point ${name} at ${value.x}, ${value.y}`}
                    color="var(--series-3)"
                    keyStep={cell}
                    onMove={(p) => setValue(toGrid(p))}
                  />
                  <text className="strong" x={pixel.x + 14} y={pixel.y - 10}>
                    {name} ({value.x}, {value.y})
                  </text>
                </g>
              ))}
            </>
          );
        }}
      </Chart>
      <Figures
        items={[
          { label: 'Euclidean: solid blue, straight', value: formatNumber(euclidean(a, b)) },
          { label: 'Manhattan: dashed, along the grid', value: `${manhattan(a, b)}` },
          {
            label: 'Cosine similarity: violet, angle at the origin',
            value: cosine === undefined ? 'n/a' : formatNumber(cosine, 3),
          },
        ]}
      />
    </Panel>
  );
}
