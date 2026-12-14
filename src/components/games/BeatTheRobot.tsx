import { useState, type KeyboardEvent } from 'react';
import { Floor } from '@/components/demos/Floor';
import { Chart } from '@/components/ui/Chart';
import { Row } from '@/components/ui/controls';
import { clamp, plural } from '@/lib/format';
import { fewestMoves, makeVacuumLevel, robotMoves } from '@/lib/gameLevels';
import { FLOOR, type AgentState } from '@/lib/vacuumAgent';
import { Game } from './Game';

const MOVES = [
  { label: 'Left', key: 'ArrowLeft', dx: -1, dy: 0 },
  { label: 'Up', key: 'ArrowUp', dx: 0, dy: -1 },
  { label: 'Down', key: 'ArrowDown', dx: 0, dy: 1 },
  { label: 'Right', key: 'ArrowRight', dx: 1, dy: 0 },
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

  return (
    <div onKeyDown={handleKeyDown} className="game-round">
      <p>
        You are the vacuum. Clean every tile in fewer than <b>{robot} moves</b>. Moves so far:{' '}
        <b>{moves}</b>.
      </p>
      <Chart label="Floor with dirty tiles" height={300}>
        {(width, height) => <Floor {...state} width={width} height={height} />}
      </Chart>
      <Row>
        {MOVES.map((m) => (
          <button key={m.label} onClick={() => move(m)} disabled={isDone}>
            {m.label}
          </button>
        ))}
        <button
          onClick={() => {
            setState(level);
            setMoves(0);
          }}
          disabled={isDone || !moves}
        >
          Start over
        </button>
      </Row>
      <p aria-live="polite">
        {isDone && (
          <>
            <b>{moves < robot ? 'You beat the robot.' : 'The robot wins this one.'}</b> You used{' '}
            {plural(moves, 'move')}, the robot {robot}, and the best route{' '}
            {fewestMoves(level.robot, level.dirt)}. The robot only looks for the nearest dirt. An
            agent that plans ahead gets a better outcome.
          </>
        )}
      </p>
    </div>
  );
}

export default function BeatTheRobot() {
  return (
    <Game
      id="ai"
      title="Beat the robot"
      rules="The robot always goes to the nearest dirt. Plan a smarter route and clean the floor in fewer moves. Use the buttons, or click one and then use your arrow keys."
      rounds={3}
      makeLevel={(random) => makeVacuumLevel(random)}
    >
      {(level, onFinish) => <Round level={level} onFinish={onFinish} />}
    </Game>
  );
}
