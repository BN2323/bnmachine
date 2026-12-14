import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Panel, Readout, Row, Select } from '@/components/ui/controls';

type Outlook = 'Sunny' | 'Overcast' | 'Rainy';
type Humidity = 'High' | 'Normal';
type Wind = 'Weak' | 'Strong';

interface NodeProps {
  x: number;
  y: number;
  width: number;
  label: string;
  isActive: boolean;
}

const LEAF_COLORS: Record<string, string> = { Yes: 'var(--series-5)', No: 'var(--series-2)' };

function TreeNode({ x, y, width, label, isActive }: NodeProps) {
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y - 19}
        width={width}
        height={38}
        fill={isActive ? (LEAF_COLORS[label] ?? 'var(--series-3)') : 'var(--panel)'}
        stroke={isActive ? 'var(--black)' : 'var(--rule)'}
        strokeWidth={2}
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        style={isActive ? { fill: 'var(--black)', fontWeight: 700 } : undefined}
      >
        {label}
      </text>
    </g>
  );
}

function Branch({
  from,
  to,
  label,
  isActive,
}: {
  from: number[];
  to: number[];
  label: string;
  isActive: boolean;
}) {
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1] + 19}
        x2={to[0]}
        y2={to[1] - 44}
        stroke={isActive ? 'var(--series-2)' : 'var(--rule)'}
        strokeWidth={isActive ? 5 : 2}
      />
      <text
        x={to[0]}
        y={to[1] - 27}
        textAnchor="middle"
        className={isActive ? 'strong' : undefined}
      >
        {label}
      </text>
    </g>
  );
}

const toOptions = <T extends string>(feature: string, values: readonly T[]) =>
  values.map((value) => ({ value, label: `${feature}: ${value}` }));

export default function FootballTree() {
  const [outlook, setOutlook] = useState<Outlook>('Sunny');
  const [humidity, setHumidity] = useState<Humidity>('High');
  const [wind, setWind] = useState<Wind>('Weak');
  const sunny = outlook === 'Sunny';
  const rainy = outlook === 'Rainy';

  const plays = outlook === 'Overcast' || (sunny ? humidity === 'Normal' : wind === 'Weak');
  const reason = sunny
    ? 'On sunny days only humidity matters. Wind is ignored.'
    : rainy
      ? 'On rainy days only wind matters. Humidity is ignored.'
      : 'Overcast is a pure leaf, so humidity and wind are never asked.';

  return (
    <Panel title="Should we play football today?">
      <Row>
        <Select
          label="Outlook"
          value={outlook}
          onChange={setOutlook}
          options={toOptions<Outlook>('Outlook', ['Sunny', 'Overcast', 'Rainy'])}
        />
        <Select
          label="Humidity"
          value={humidity}
          onChange={setHumidity}
          options={toOptions<Humidity>('Humidity', ['High', 'Normal'])}
        />
        <Select
          label="Wind"
          value={wind}
          onChange={setWind}
          options={toOptions<Wind>('Wind', ['Weak', 'Strong'])}
        />
      </Row>
      <Chart label="Decision tree with the active path highlighted" height={330}>
        {(width) => {
          const node = { width: Math.min(width * 0.21, 120) };
          const root = [width * 0.5, 26];
          const left = [width * 0.2, 155];
          const middle = [width * 0.5, 155];
          const right = [width * 0.8, 155];
          const leaves = [0.1, 0.3, 0.7, 0.9].map((f) => [width * f, 290]);
          const answers = [
            { parent: left, label: 'High', result: 'No', isActive: sunny && humidity === 'High' },
            {
              parent: left,
              label: 'Normal',
              result: 'Yes',
              isActive: sunny && humidity === 'Normal',
            },
            { parent: right, label: 'Weak', result: 'Yes', isActive: rainy && wind === 'Weak' },
            { parent: right, label: 'Strong', result: 'No', isActive: rainy && wind === 'Strong' },
          ];
          return (
            <>
              <Branch from={root} to={left} label="Sunny" isActive={sunny} />
              <Branch from={root} to={middle} label="Overcast" isActive={outlook === 'Overcast'} />
              <Branch from={root} to={right} label="Rainy" isActive={rainy} />
              <TreeNode {...node} x={root[0]} y={root[1]} label="Outlook" isActive />
              <TreeNode {...node} x={left[0]} y={left[1]} label="Humidity" isActive={sunny} />
              <TreeNode
                {...node}
                x={middle[0]}
                y={middle[1]}
                label="Yes"
                isActive={outlook === 'Overcast'}
              />
              <TreeNode {...node} x={right[0]} y={right[1]} label="Wind" isActive={rainy} />
              {answers.map(({ parent, label, result, isActive }, i) => (
                <g key={label}>
                  <Branch from={parent} to={leaves[i]} label={label} isActive={isActive} />
                  <TreeNode
                    {...node}
                    x={leaves[i][0]}
                    y={leaves[i][1]}
                    label={result}
                    isActive={isActive}
                  />
                </g>
              ))}
            </>
          );
        }}
      </Chart>
      <Readout>
        <b>{plays ? 'Play.' : 'Do not play.'}</b> {reason}
      </Readout>
    </Panel>
  );
}
