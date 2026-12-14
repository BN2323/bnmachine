import type { ReactNode } from 'react';
import { BoxPlot, boxScale } from '@/components/demos/BoxPlot';
import { ConfusionTable } from '@/components/demos/ConfusionTable';
import { Chart } from '@/components/ui/Chart';
import { Axis, Curve, Dot } from '@/components/ui/marks';
import { predict } from '@/lib/linearRegression';
import { boxSummary } from '@/lib/stats';
import type { CaseChartData } from './types';

const HEIGHT = 300;
const PAD = { left: 56, right: 18, top: 28, bottom: 50 };
const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-6)'];

type Of<K extends CaseChartData['kind']> = Extract<CaseChartData, { kind: K }>;

/** Four or five round numbers that cover the range. */
function ticksFor(min: number, max: number) {
  const step = [0.1, 0.2, 5, 10, 20, 50, 100, 200].find((s) => (max - min) / s <= 6.01) ?? 250;
  return Array.from(
    { length: Math.round((max - min) / step) + 1 },
    (_, i) => +(min + i * step).toFixed(2),
  );
}

interface FrameProps {
  label: string;
  xLabel?: string;
  yLabel: string;
  yRange: [number, number];
  hideY?: boolean;
  children: (scale: { y: (value: number) => number; left: number; right: number }) => ReactNode;
}

/** Axes, grid lines and labels shared by every plot. */
function Frame({ label, xLabel, yLabel, yRange, hideY, children }: FrameProps) {
  return (
    <Chart label={label} height={HEIGHT}>
      {(width) => {
        const bottom = HEIGHT - PAD.bottom;
        const right = width - PAD.right;
        const y = (value: number) =>
          bottom - ((value - yRange[0]) / (yRange[1] - yRange[0])) * (bottom - PAD.top);
        return (
          <>
            {!hideY &&
              ticksFor(...yRange).map((tick) => (
                <g key={tick}>
                  <line x1={PAD.left} x2={right} y1={y(tick)} y2={y(tick)} stroke="var(--rule)" />
                  <text x={PAD.left - 7} y={y(tick) + 5} textAnchor="end">
                    {tick}
                  </text>
                </g>
              ))}
            <text
              transform={`translate(13 ${(PAD.top + bottom) / 2}) rotate(-90)`}
              textAnchor="middle"
            >
              {yLabel}
            </text>
            <text x={(PAD.left + right) / 2} y={HEIGHT - 8} textAnchor="middle">
              {xLabel}
            </text>
            {children({ y, left: PAD.left, right })}
            <Axis from={{ x: PAD.left, y: bottom }} to={{ x: right, y: bottom }} />
            <Axis from={{ x: PAD.left, y: PAD.top }} to={{ x: PAD.left, y: bottom }} />
          </>
        );
      }}
    </Chart>
  );
}

const Tick = ({ x, children }: { x: number; children: ReactNode }) => (
  <text x={x} y={HEIGHT - PAD.bottom + 19} textAnchor="middle">
    {children}
  </text>
);

const Legend = ({ names }: { names: string[] }) => (
  <ul className="legend">
    {names.map((name, i) => (
      <li key={name}>
        <i style={{ background: COLORS[i] }} />
        {name}
      </li>
    ))}
  </ul>
);

function Lines({ chart }: { chart: Of<'lines'> }) {
  return (
    <>
      {chart.series.length > 1 && <Legend names={chart.series.map((s) => s.name)} />}
      <Frame
        {...chart}
        label={`${chart.yLabel} by ${chart.xLabel}`}
        yRange={[chart.yMin, chart.yMax]}
      >
        {({ y, left, right }) => {
          const slot = (right - left) / chart.x.length;
          const x = (i: number) => left + (i + 0.5) * slot;
          const longest = Math.max(...chart.x.map((label) => label.length)) * 8 + 8;
          const every = Math.ceil(longest / slot);
          return (
            <>
              {chart.x.map(
                (label, i) =>
                  i % every === 0 && (
                    <Tick key={label} x={x(i)}>
                      {label}
                    </Tick>
                  ),
              )}
              {chart.series.map((series, s) => {
                const points = series.values.map((value, i) => ({ x: x(i), y: y(value) }));
                return (
                  <g key={series.name}>
                    <Curve points={points} color={COLORS[s]} width={3} />
                    {points.map((p, i) => (
                      <Dot key={i} cx={p.x} cy={p.y} r={5} fill={COLORS[s]}>
                        <title>{`${series.name}, ${chart.x[i]}: ${chart.hideY ? '' : series.values[i]}`}</title>
                      </Dot>
                    ))}
                  </g>
                );
              })}
            </>
          );
        }}
      </Frame>
    </>
  );
}

function Scatter({ chart }: { chart: Of<'scatter'> }) {
  const [min, max] = chart.xRange;
  return (
    <Frame {...chart} label={`${chart.yLabel} against ${chart.xLabel}`}>
      {({ y, left, right }) => {
        const x = (value: number) => left + ((value - min) / (max - min)) * (right - left);
        const { line } = chart;
        return (
          <>
            {ticksFor(min, max).map((tick) => (
              <Tick key={tick} x={x(tick)}>
                {tick}
              </Tick>
            ))}
            {line && (
              <Curve
                points={[min, max].map((v) => ({ x: x(v), y: y(predict(line, v)) }))}
                color={COLORS[1]}
                width={3}
              />
            )}
            {chart.points.map(([px, py]) => (
              <Dot key={`${px}-${py}`} cx={x(px)} cy={y(py)} r={6} fill={COLORS[0]}>
                <title>{`${px}, ${py}`}</title>
              </Dot>
            ))}
          </>
        );
      }}
    </Frame>
  );
}

interface BarGroupsProps {
  labels: string[];
  series: { name: string; values: number[] }[];
  xLabel?: string;
  yLabel: string;
  yMax: number;
  touching?: boolean;
}

function BarGroups({ labels, series, yMax, touching, ...axes }: BarGroupsProps) {
  return (
    <>
      {series.length > 1 && <Legend names={series.map((s) => s.name)} />}
      <Frame {...axes} label={`${axes.yLabel} for ${labels.join(', ')}`} yRange={[0, yMax]}>
        {({ y, left, right }) => {
          const slot = (right - left) / labels.length;
          const group = touching ? slot : Math.min(slot * 0.7, 90 * series.length);
          const barWidth = group / series.length;
          return labels.map((label, i) => (
            <g key={label}>
              {series.map((s, j) => {
                const barLeft = left + i * slot + (slot - group) / 2 + j * barWidth;
                return (
                  <g key={s.name}>
                    <rect
                      x={barLeft + 1}
                      y={y(s.values[i])}
                      width={barWidth - 2}
                      height={y(0) - y(s.values[i])}
                      fill={COLORS[j]}
                    />
                    <text
                      x={barLeft + barWidth / 2}
                      y={y(s.values[i]) - 6}
                      textAnchor="middle"
                      className="strong"
                    >
                      {s.values[i]}
                    </text>
                  </g>
                );
              })}
              <Tick x={left + (i + 0.5) * slot}>{label}</Tick>
            </g>
          ));
        }}
      </Frame>
    </>
  );
}

function Box({ chart }: { chart: Of<'box'> }) {
  const summary = boxSummary(chart.values);
  return (
    <Chart label={`Box plot of ${chart.xLabel}`} height={232}>
      {(width) => (
        <>
          <BoxPlot summary={summary} range={chart.range} width={width} />
          {summary.outliers.map((value) => (
            <Dot
              key={value}
              cx={boxScale(chart.range, width).toPixel(value)}
              cy={80}
              r={6}
              fill="var(--series-2)"
            />
          ))}
          <text x={width / 2} y={226} textAnchor="middle">
            {chart.xLabel}
          </text>
        </>
      )}
    </Chart>
  );
}

/** Leaves room above the tallest bar for its label. */
const roundUp = (value: number) => {
  const step = value > 100 ? 200 : value > 1 ? 5 : 0.1;
  return +((Math.floor(value / step) + 1) * step).toFixed(1);
};

export function CaseChart({ chart }: { chart: CaseChartData }) {
  switch (chart.kind) {
    case 'lines':
      return <Lines chart={chart} />;
    case 'scatter':
      return <Scatter chart={chart} />;
    case 'box':
      return <Box chart={chart} />;
    case 'confusion':
      return <ConfusionTable matrix={chart} />;
    case 'groupedBars':
      return <BarGroups {...chart} />;
    case 'bars':
      return (
        <BarGroups
          {...chart}
          series={[{ name: chart.yLabel, values: chart.values }]}
          yMax={roundUp(Math.max(...chart.values))}
        />
      );
  }
}
