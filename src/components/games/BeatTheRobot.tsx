import { useState, type KeyboardEvent } from 'react';
import { Floor } from '@/components/demos/Floor';
import { Chart } from '@/components/ui/Chart';
import { clamp, plural } from '@/lib/format';
import { fewestMoves, makeVacuumLevel, robotMoves } from '@/lib/gameLevels';
import type { Point } from '@/lib/linearRegression';
import { FLOOR, type AgentState } from '@/lib/vacuumAgent';
import { Feedback } from './Feedback';
import { Game } from './Game';

const MOVES = [
  { label: 'Left', arrow: '←', key: 'ArrowLeft', dx: -1, dy: 0 },
  { label: 'Up', arrow: '↑', key: 'ArrowUp', dx: 0, dy: -1 },
  { label: 'Down', arrow: '↓', key: 'ArrowDown', dx: 0, dy: 1 },
  { label: 'Right', arrow: '→', key: 'ArrowRight', dx: 1, dy: 0 },
];

function Round({ level, onFinish }: { level: AgentState; onFinish: (won: boolean) => void }) {
  const [state, setState] = useState(level);
  const [moves, setMoves] = useState(0);
  const robot = robotMoves(level);
  const isDone = state.dirt.length === 0;

  const move = ({ dx, dy }: (typeof MOVES)[number]) => {
    if (isDone) return;
    const x = clamp(state.robot.x + dx, 0, FLOOR.columns - 1);
    const y = clamp(state.robot.y + dy, 0, FLOOR.rows - 1);
    if (x === state.robot.x && y === state.robot.y) return;
    const dirt = state.dirt.filter((d) => d.x !== x || d.y !== y);
    setState({ ...state, robot: { x, y }, dirt });
    setMoves(moves + 1);
    if (!dirt.length) onFinish(moves + 1 < robot);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = MOVES.find((m) => m.key === event.key);
    if (!direction) return;
    event.preventDefault();
    move(direction);
  };

  /** A tap moves one tile towards the place that was tapped. */
  const moveTowards = (tap: Point, size: { width: number; height: number }) => {
    const dx = Math.floor((tap.x / size.width) * FLOOR.columns) - state.robot.x;
    const dy = Math.floor((tap.y / size.height) * FLOOR.rows) - state.robot.y;
    const isSideways = Math.abs(dx) >= Math.abs(dy);
    const direction = MOVES.find((m) =>
      isSideways ? m.dx === Math.sign(dx) && dx : !m.dx && m.dy === Math.sign(dy),
    );
    if (direction) move(direction);
  };

  return (
    <div onKeyDown={handleKeyDown} className="game-round">
      <p>
        You are the vacuum. Clean every tile in fewer than <b>{robot} moves</b>. Moves so far:{' '}
        <b>{moves}</b>.
      </p>
      <Chart label="Floor with dirty tiles" height={300} onBackgroundClick={moveTowards}>
        {(width, height) => <Floor {...state} width={width} height={height} />}
      </Chart>
      <div className="dpad">
        {MOVES.map((m) => (
          <button
            key={m.label}
            className={`dpad-${m.label.toLowerCase()}`}
            aria-label={m.label}
            autoFocus={m.label === 'Right'}
            onClick={() => move(m)}
            disabled={isDone}
          >
            {m.arrow}
          </button>
        ))}
        <button
          className="dpad-reset"
          onClick={() => {
            setState(level);
            setMoves(0);
          }}
          disabled={isDone || !moves}
        >
          Start over
        </button>
      </div>
      <Feedback won={isDone ? moves < robot : undefined}>
        <b>{moves < robot ? 'You beat the robot.' : 'The robot wins this one.'}</b> You used{' '}
        {plural(moves, 'move')}, the robot {robot}, and the best route{' '}
        {fewestMoves(level.robot, level.dirt)}. The robot only looks for the nearest dirt. An agent
        that plans ahead gets a better outcome.
      </Feedback>
    </div>
  );
}

export default function BeatTheRobot() {
  return (
    <Game id="ai" makeLevel={(random) => makeVacuumLevel(random)}>
      {(level, onFinish) => <Round level={level} onFinish={onFinish} />}
    </Game>
  );
}
