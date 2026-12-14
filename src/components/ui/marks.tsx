import { useRef, type KeyboardEvent, type PointerEvent, type SVGProps } from 'react';
import type { Point } from '@/lib/linearRegression';

export const SERIES = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
];

export function Dot({ r = 8, ...props }: SVGProps<SVGCircleElement>) {
  return <circle r={r} stroke="var(--ink)" strokeWidth={1.5} {...props} />;
}

export function Axis({ from, to }: { from: Point; to: Point }) {
  return <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--ink)" strokeWidth={1.5} />;
}

export const linePath = (points: readonly Point[]) =>
  points.length ? `M${points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}` : '';

export function Curve({
  points,
  color,
  width = 4,
}: {
  points: readonly Point[];
  color: string;
  width?: number;
}) {
  return <path d={linePath(points)} fill="none" stroke={color} strokeWidth={width} />;
}

interface HandleProps extends Point {
  label: string;
  color: string;
  /** How far one arrow-key press moves the handle, in pixels. */
  keyStep?: number;
  onMove: (position: Point) => void;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** A point that can be dragged, or moved with the arrow keys when focused. */
export function DragHandle({ x, y, label, color, keyStep = 8, onMove }: HandleProps) {
  const dragging = useRef(false);

  const handlePointerMove = (event: PointerEvent<SVGCircleElement>) => {
    if (!dragging.current) return;
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    onMove({ x: event.clientX - box.left, y: event.clientY - box.top });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = ARROWS[event.key];
    if (!direction) return;
    event.preventDefault();
    onMove({ x: x + direction[0] * keyStep, y: y + direction[1] * keyStep });
  };

  return (
    <circle
      data-handle
      className="drag-handle"
      cx={x}
      cy={y}
      r={10}
      fill={color}
      stroke="var(--ink)"
      strokeWidth={1.5}
      tabIndex={0}
      role="button"
      aria-label={`${label}. Drag or use the arrow keys.`}
      onPointerDown={(event) => {
        dragging.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={handleKeyDown}
    />
  );
}
