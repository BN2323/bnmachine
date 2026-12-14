import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { ButtonGroup, Panel, Readout, Slider, Sliders } from '@/components/ui/controls';
import { Curve, Dot } from '@/components/ui/marks';
import { sigmoid } from '@/lib/classification';
import { clamp, formatNumber } from '@/lib/format';

const HEIGHT = 200;
const FUNCTIONS = {
  step: { label: 'Step', apply: (z: number) => (z >= 0 ? 1 : 0), range: [-0.2, 1.3] },
  sigmoid: { label: 'Sigmoid', apply: sigmoid, range: [-0.2, 1.3] },
  tanh: { label: 'Tanh', apply: Math.tanh, range: [-1.3, 1.3] },
  relu: { label: 'ReLU', apply: (z: number) => Math.max(0, z), range: [-0.8, 6.2] },
};
type Name = keyof typeof FUNCTIONS;

const INPUTS = [
  { key: 'x1', label: 'Input x₁', limit: 3 },
  { key: 'x2', label: 'Input x₂', limit: 3 },
  { key: 'w1', label: 'Weight w₁', limit: 2 },
  { key: 'w2', label: 'Weight w₂', limit: 2 },
  { key: 'b', label: 'Bias b', limit: 3 },
] as const;

export default function NeuronInspector() {
  const [name, setName] = useState<Name>('sigmoid');
  const [values, setValues] = useState({ x1: 1, x2: 2, w1: 0.4, w2: 0.3, b: -0.5 });
  const { label, apply, range } = FUNCTIONS[name];
  const raw = values.w1 * values.x1 + values.w2 * values.x2 + values.b;
  const z = Math.abs(raw) < 1e-9 ? 0 : raw;

  return (
    <Panel title="Inside one neuron" span={5}>
      <Chart label={`${label} activation curve`} height={HEIGHT}>
        {(width) => {
          const x = (v: number) => width / 2 + (v / 7) * (width / 2 - 10);
          const y = (v: number) =>
            HEIGHT - 8 - ((v - range[0]) / (range[1] - range[0])) * (HEIGHT - 16);
          const [px, py] = [x(clamp(z, -7, 7)), clamp(y(apply(z)), 9, HEIGHT - 9)];
          return (
            <>
              <line x1={0} x2={width} y1={y(0)} y2={y(0)} stroke="var(--rule)" strokeWidth={2} />
              <line x1={x(0)} x2={x(0)} y1={0} y2={HEIGHT} stroke="var(--rule)" strokeWidth={2} />
              <Curve
                points={Array.from({ length: 281 }, (_, i) => -7 + i / 20).map((v) => ({
                  x: x(v),
                  y: y(apply(v)),
                }))}
                color="var(--series-1)"
              />
              <line x1={px} x2={px} y1={y(0)} y2={py} stroke="var(--series-2)" strokeWidth={2} />
              <Dot cx={px} cy={py} fill="var(--series-2)" />
            </>
          );
        }}
      </Chart>
      <ButtonGroup
        label="Activation function"
        value={name}
        onChange={setName}
        options={(Object.keys(FUNCTIONS) as Name[]).map((value) => ({
          value,
          label: FUNCTIONS[value].label,
        }))}
      />
      <Sliders>
        {INPUTS.map(({ key, label: text, limit }) => (
          <Slider
            key={key}
            label={text}
            value={values[key]}
            display={formatNumber(values[key], 1)}
            min={-limit}
            max={limit}
            step={0.1}
            onChange={(value) => setValues({ ...values, [key]: value })}
          />
        ))}
      </Sliders>
      <Readout>
        z = w₁x₁ + w₂x₂ + b = <b>{formatNumber(z)}</b>
        <br />
        {label}(z) = <b>{formatNumber(apply(z))}</b>
      </Readout>
    </Panel>
  );
}
