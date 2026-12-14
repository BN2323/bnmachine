import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { ButtonGroup, Panel, Readout } from '@/components/ui/controls';
import { Axis, Dot } from '@/components/ui/marks';
import { formatNumber } from '@/lib/format';
import { minMaxScale, standardise } from '@/lib/stats';

const FEATURES = [
  { name: 'Age in years', values: [22, 35, 28, 51, 44, 39, 60], y: 90, color: 'var(--series-1)' },
  {
    name: 'Weekly spend in $',
    values: [190, 240, 150, 310, 220, 280, 170],
    y: 180,
    color: 'var(--series-2)',
  },
];

const METHODS = {
  raw: {
    label: 'Raw',
    scale: (v: readonly number[]) => [...v],
    range: [0, 340],
    ticks: [0, 100, 200, 300],
    note: 'In a distance calculation, spend would dominate age, only because its numbers are bigger.',
  },
  minMax: {
    label: 'Min-max',
    scale: minMaxScale,
    range: [-0.15, 1.15],
    ticks: [0, 0.5, 1],
    note: 'Both features now run exactly from 0 to 1. One extreme outlier would squash the rest together.',
  },
  standard: {
    label: 'Standardise',
    scale: standardise,
    range: [-2.4, 2.4],
    ticks: [-2, -1, 0, 1, 2],
    note: 'Both features now have mean 0 and standard deviation 1.',
  },
} as const;

type Method = keyof typeof METHODS;

export default function ScalingPlot() {
  const [method, setMethod] = useState<Method>('raw');
  const { scale, range, ticks, note } = METHODS[method];

  return (
    <Panel title="Put two features on one scale" span={6}>
      <Chart label="Two features on a shared axis" height={270}>
        {(width) => {
          const x = (v: number) => 20 + ((v - range[0]) / (range[1] - range[0])) * (width - 40);
          return (
            <>
              {ticks.map((tick) => (
                <g key={tick}>
                  <line x1={x(tick)} x2={x(tick)} y1={30} y2={220} stroke="var(--rule)" />
                  <text x={x(tick)} y={245} textAnchor="middle">
                    {formatNumber(tick, Number.isInteger(tick) ? 0 : 1)}
                  </text>
                </g>
              ))}
              {FEATURES.map((feature) => (
                <g key={feature.name}>
                  <text x={20} y={feature.y - 26}>
                    {feature.name}
                  </text>
                  <Axis from={{ x: 20, y: feature.y }} to={{ x: width - 20, y: feature.y }} />
                  {scale(feature.values).map((v, i) => (
                    <Dot key={i} cx={x(v)} cy={feature.y} fill={feature.color} />
                  ))}
                </g>
              ))}
            </>
          );
        }}
      </Chart>
      <ButtonGroup
        label="Scaling method"
        value={method}
        onChange={setMethod}
        options={(Object.keys(METHODS) as Method[]).map((value) => ({
          value,
          label: METHODS[value].label,
        }))}
      />
      <Readout>{note}</Readout>
    </Panel>
  );
}
