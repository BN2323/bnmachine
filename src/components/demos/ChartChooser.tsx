import { useState, type ReactNode } from 'react';
import { Chart } from '@/components/ui/Chart';
import { ButtonGroup, Panel, Readout } from '@/components/ui/controls';
import { Axis, Curve, Dot, SERIES } from '@/components/ui/marks';

type Draw = (width: number, height: number) => ReactNode;
const FLOOR = 24;

const bar = (x: number, height: number, width: number, chartHeight: number, fill: string) => (
  <rect
    key={x}
    x={x}
    y={chartHeight - FLOOR - height}
    width={width}
    height={height}
    fill={fill}
    stroke="var(--ink)"
  />
);

const drawBars: Draw = (w, h) => {
  const slot = (w - 60) / 4;
  return ['Mon', 'Tue', 'Wed', 'Thu'].map((day, i) => (
    <g key={day}>
      {bar(44 + i * slot, [98, 154, 70, 126][i], slot - 24, h, SERIES[0])}
      <text x={44 + i * slot + (slot - 24) / 2} y={h - 6} textAnchor="middle">
        {day}
      </text>
    </g>
  ));
};

const drawHistogram: Draw = (w, h) =>
  [17, 48, 98, 165, 134, 84, 39, 14].map((value, i) =>
    bar(30 + (i * (w - 40)) / 8, value, (w - 40) / 8, h, SERIES[1]),
  );

const drawLine: Draw = (w, h) => {
  const points = [68, 82, 75, 102, 122, 112, 143, 163].map((value, i) => ({
    x: 34 + (i * (w - 60)) / 7,
    y: h - FLOOR - value,
  }));
  return (
    <>
      <Curve points={points} color={SERIES[0]} />
      {points.map((p) => (
        <Dot key={p.x} cx={p.x} cy={p.y} r={5} fill={SERIES[2]} />
      ))}
    </>
  );
};

const drawScatter: Draw = (w, h) =>
  [
    [10, 34],
    [18, 54],
    [25, 44],
    [33, 82],
    [40, 68],
    [48, 102],
    [55, 88],
    [63, 126],
    [72, 116],
    [80, 150],
    [90, 143],
  ].map(([x, y]) => (
    <Dot key={x} cx={30 + (x / 100) * (w - 40)} cy={h - FLOOR - y} r={7} fill={SERIES[3]} />
  ));

const drawPie: Draw = (w, h) => {
  const r = h / 2 - 18;
  const shares = [0.45, 0.3, 0.15, 0.1];
  const edge = (share: number) => {
    const angle = share * 2 * Math.PI - Math.PI / 2;
    return `${w / 2 + r * Math.cos(angle)} ${h / 2 + r * Math.sin(angle)}`;
  };
  return shares.map((share, i) => {
    const start = shares.slice(0, i).reduce((a, b) => a + b, 0);
    return (
      <path
        key={i}
        d={`M${w / 2} ${h / 2}L${edge(start)}A${r} ${r} 0 0 1 ${edge(start + share)}Z`}
        fill={SERIES[i]}
        stroke="var(--ink)"
        strokeWidth={1.5}
      />
    );
  });
};

const drawBoxes: Draw = (w, h) =>
  [
    { at: 0.2, low: 60, q1: 90, median: 120, q3: 150, high: 165 },
    { at: 0.5, low: 40, q1: 70, median: 85, q3: 130, high: 145, outlier: 185 },
    { at: 0.8, low: 80, q1: 110, median: 140, q3: 160, high: 175, outlier: 30 },
  ].map((box, i) => {
    const x = 30 + box.at * (w - 40);
    const y = (value: number) => h - FLOOR - value;
    const half = Math.min(34, w * 0.07);
    return (
      <g key={i}>
        <Axis from={{ x, y: y(box.low) }} to={{ x, y: y(box.high) }} />
        <rect
          x={x - half}
          y={y(box.q3)}
          width={2 * half}
          height={box.q3 - box.q1}
          fill={SERIES[i + 1]}
          stroke="var(--ink)"
        />
        <line
          x1={x - half}
          x2={x + half}
          y1={y(box.median)}
          y2={y(box.median)}
          stroke="var(--black)"
          strokeWidth={4}
        />
        {box.outlier && <Dot cx={x} cy={y(box.outlier)} r={5} fill="var(--panel)" />}
      </g>
    );
  });

const CHARTS = {
  compare: {
    job: 'Compare categories',
    name: 'Bar chart',
    note: 'Separate bars, one per category. Grouped bars put several series side by side.',
    draw: drawBars,
  },
  distribution: {
    job: 'See a distribution',
    name: 'Histogram',
    note: 'Numerical data cut into bins, so the bars touch. A density plot is the smoothed version.',
    draw: drawHistogram,
  },
  trend: {
    job: 'Follow a trend',
    name: 'Line graph',
    note: 'Points joined along an ordered axis, usually time. Shade below it and it becomes an area chart.',
    draw: drawLine,
  },
  relation: {
    job: 'Relate two numbers',
    name: 'Scatter plot',
    note: 'One point per observation, with both axes numerical.',
    draw: drawScatter,
  },
  parts: {
    job: 'Show parts of a whole',
    name: 'Pie or stacked bar',
    note: 'Best for a few large parts. Use stacked bars to compare several wholes.',
    draw: drawPie,
  },
  summary: {
    job: 'Spot outliers',
    name: 'Box plot',
    note: 'Minimum, Q1, median, Q3 and maximum, with outliers as separate points.',
    draw: drawBoxes,
  },
} as const;

type Job = keyof typeof CHARTS;

export default function ChartChooser() {
  const [job, setJob] = useState<Job>('compare');
  const { name, note, draw } = CHARTS[job];

  return (
    <Panel title="What do you want to show?" span={7}>
      <ButtonGroup
        label="Purpose"
        value={job}
        onChange={setJob}
        options={(Object.keys(CHARTS) as Job[]).map((value) => ({
          value,
          label: CHARTS[value].job,
        }))}
      />
      <Chart label={`Example of a ${name.toLowerCase()}`} height={250}>
        {(width, height) => (
          <>
            {job !== 'parts' && (
              <>
                <Axis
                  from={{ x: 30, y: height - FLOOR }}
                  to={{ x: width - 8, y: height - FLOOR }}
                />
                <Axis from={{ x: 30, y: 10 }} to={{ x: 30, y: height - FLOOR }} />
              </>
            )}
            {draw(width, height)}
          </>
        )}
      </Chart>
      <Readout>
        <b>{name}.</b> {note}
      </Readout>
    </Panel>
  );
}
