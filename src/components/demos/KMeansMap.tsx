import { Chart } from '@/components/ui/Chart';
import { nearestCentroid, voronoiCells } from '@/lib/kmeans';
import type { Point } from '@/lib/linearRegression';

const REGIONS = ['#8f99ff', '#ff6d55', '#ffd21f', '#ff9fca', '#63d8bd', '#c3adff'];
const INK = '#17142b';

interface Props {
  points: readonly Point[];
  centroids: readonly Point[];
  height: number;
  label?: string;
  /** Receives the clicked position as fractions of the map, and the map's aspect ratio. */
  onPick?: (point: Point, aspect: number) => void;
}

/** Points, centroids and the region that belongs to each centroid. */
export function KMeansMap({ points, centroids, height, label = 'K-means map', onPick }: Props) {
  return (
    <Chart
      label={label}
      height={height}
      onBackgroundClick={
        onPick &&
        ((p, size) =>
          onPick({ x: p.x / size.width, y: p.y / size.height }, size.width / size.height))
      }
    >
      {(width) => {
        const aspect = width / height;
        const toPixels = (p: Point) => ({ x: p.x * width, y: p.y * height });
        const sites = centroids.map(toPixels);
        return (
          <>
            {!sites.length && <rect width={width} height={height} fill="var(--tint)" />}
            {voronoiCells(sites, width, height).map((cell, i) => (
              <polygon
                key={i}
                points={cell.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                fill={REGIONS[i % REGIONS.length]}
                stroke={INK}
                strokeWidth={2}
              />
            ))}
            {points.map((point, i) => {
              const p = toPixels(point);
              const site = sites[nearestCentroid(point, centroids, aspect)];
              return (
                <g key={i}>
                  {site && (
                    <line x1={p.x} y1={p.y} x2={site.x} y2={site.y} stroke={INK} opacity={0.3} />
                  )}
                  <circle cx={p.x} cy={p.y} r={5.5} fill={sites.length ? INK : 'var(--ink)'} />
                </g>
              );
            })}
            {sites.map((site, i) => (
              <path
                key={i}
                transform={`translate(${site.x} ${site.y}) rotate(45)`}
                d="M-15-5H-5V-15H5V-5H15V5H5V15H-5V5H-15Z"
                fill="#fff"
                stroke={INK}
                strokeWidth={2.5}
              />
            ))}
          </>
        );
      }}
    </Chart>
  );
}
