import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type MouseEvent,
} from 'react';
import type { Point } from '@/lib/linearRegression';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface Props {
  label: string;
  height: number;
  className?: string;
  onBackgroundClick?: (position: Point, size: { width: number; height: number }) => void;
  children: (width: number, height: number) => ReactNode;
}

/** An SVG drawn at its real pixel width, so text and marks never shrink on a phone. */
export function Chart({ label, height, className, onBackgroundClick, children }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(600);

  useIsomorphicLayoutEffect(() => {
    const element = svg.current!;
    const measure = () => element.clientWidth && setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const handleClick = (event: MouseEvent<SVGSVGElement>) => {
    if ((event.target as Element).closest('[data-handle]')) return;
    const box = event.currentTarget.getBoundingClientRect();
    onBackgroundClick?.(
      { x: event.clientX - box.left, y: event.clientY - box.top },
      { width, height },
    );
  };

  return (
    <svg
      ref={svg}
      className={`chart ${onBackgroundClick ? 'chart--clickable' : ''} ${className ?? ''}`}
      style={{ height }}
      role="group"
      aria-label={label}
      onClick={onBackgroundClick && handleClick}
    >
      {children(width, height)}
    </svg>
  );
}
