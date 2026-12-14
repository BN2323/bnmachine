import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Row, Slider, Sliders } from '@/components/ui/controls';
import { Dot } from '@/components/ui/marks';
import { formatNumber } from '@/lib/format';
import { Game } from './Game';

const HEIGHT = 300;
const CELLS = 30;
const CORNERS = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
];

interface Level {
  name: string;
  /** Wanted output for each corner, in the order of CORNERS. */
  target: number[];
  isPossible: boolean;
  lesson: string;
}

const LEVELS: Level[] = [
  {
    name: 'OR: fire if at least one input is 1',
    target: [0, 1, 1, 1],
    isPossible: true,
    lesson: 'One straight boundary is enough.',
  },
  {
    name: 'AND: fire only if both inputs are 1',
    target: [0, 0, 0, 1],
    isPossible: true,
    lesson: 'A lower bias makes the neuron harder to fire.',
  },
  {
    name: 'NAND: fire unless both inputs are 1',
    target: [1, 1, 1, 0],
    isPossible: true,
    lesson: 'Negative weights mean an input works against firing.',
  },
  {
    name: 'XOR: fire if exactly one input is 1',
    target: [0, 1, 1, 0],
    isPossible: false,
    lesson:
      'No straight line separates these corners. XOR needs a hidden layer, which is why networks have them.',
  },
];

function Round({ level, onFinish }: { level: Level; onFinish: (won: boolean) => void }) {
  const [{ w1, w2, b }, setValues] = useState({ w1: 0.5, w2: -0.5, b: 0 });
  const [won, setWon] = useState<boolean>();
  const fires = (x: number, y: number) => w1 * x + w2 * y + b >= 0;
  const correct = CORNERS.filter((c, i) => fires(c.x, c.y) === (level.target[i] === 1)).length;
  const isLocked = won !== undefined;

  const finish = (result: boolean) => {
    setWon(result);
    onFinish(result);
  };
  const sliders = [
    { label: 'Weight w₁', value: w1, set: (value: number) => setValues({ w1: value, w2, b }) },
    { label: 'Weight w₂', value: w2, set: (value: number) => setValues({ w1, w2: value, b }) },
    { label: 'Bias b', value: b, set: (value: number) => setValues({ w1, w2, b: value }) },
  ];

  return (
    <>
      <p className="game-prompt">{level.name}</p>
      <Chart
        label={`Neuron output over both inputs. ${correct} of 4 corners are correct.`}
        height={HEIGHT}
      >
        {(width) => {
          const size = Math.min(width, HEIGHT);
          const at = (v: number) => ((v + 0.4) / 1.8) * size;
          const left = (width - size) / 2;
          const cell = size / CELLS;
          return (
            <g transform={`translate(${left} 0)`}>
              {Array.from({ length: CELLS * CELLS }, (_, i) => {
                const [column, row] = [i % CELLS, Math.floor(i / CELLS)];
                const x = ((column + 0.5) / CELLS) * 1.8 - 0.4;
                const y = 1.4 - ((row + 0.5) / CELLS) * 1.8;
                return (
                  <rect
                    key={i}
                    x={column * cell}
                    y={row * cell}
                    width={cell + 0.5}
                    height={cell + 0.5}
                    fill={fires(x, y) ? '#ffe679' : '#c5cbff'}
                  />
                );
              })}
              {CORNERS.map((c, i) => {
                const cx = at(c.x);
                const cy = size - at(c.y);
                return (
                  <g key={i}>
                    <Dot
                      cx={cx}
                      cy={cy}
                      r={15}
                      fill={level.target[i] ? 'var(--yellow)' : 'var(--blue)'}
                      strokeWidth={3}
                    />
                    <text
                      x={cx}
                      y={cy + 5}
                      textAnchor="middle"
                      className="strong"
                      style={{ fill: level.target[i] ? 'var(--black)' : '#fff' }}
                    >
                      {level.target[i]}
                    </text>
                    <text x={cx} y={cy + 33} textAnchor="middle" style={{ fill: 'var(--black)' }}>
                      ({c.x}, {c.y})
                    </text>
                  </g>
                );
              })}
            </g>
          );
        }}
      </Chart>
      <p>
        Yellow area: the neuron fires. Yellow dots (1) must sit on yellow, blue dots (0) on blue.{' '}
        <b>{correct} of 4 correct.</b>
      </p>
      <Sliders>
        {sliders.map((s) => (
          <Slider
            key={s.label}
            label={s.label}
            value={s.value}
            display={formatNumber(s.value, 1)}
            min={-2}
            max={2}
            step={0.1}
            onChange={(value) => !isLocked && s.set(Math.round(value * 10) / 10)}
          />
        ))}
      </Sliders>
      {!isLocked && (
        <Row>
          <button className="primary" onClick={() => finish(correct === 4)}>
            Lock it in
          </button>
          <button onClick={() => finish(!level.isPossible)}>One neuron cannot do this</button>
        </Row>
      )}
      <p aria-live="polite">
        {isLocked && (
          <>
            <b>
              {won ? 'Correct.' : level.isPossible ? 'It was possible.' : 'This one is impossible.'}
            </b>{' '}
            {level.lesson}
          </>
        )}
      </p>
    </>
  );
}

export default function TuneTheNeuron() {
  return (
    <Game
      id="nn"
      title="Tune the neuron"
      rules="Set two weights and a bias so that one neuron gives the right output at all four corners. Careful: one of the puzzles cannot be solved by a single neuron."
      rounds={LEVELS.length}
      makeLevel={(_, round) => LEVELS[round]}
    >
      {(level, onFinish) => <Round level={level} onFinish={onFinish} />}
    </Game>
  );
}
