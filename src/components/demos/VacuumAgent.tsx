import { Chart } from '@/components/ui/Chart';
import { Panel, Row } from '@/components/ui/controls';
import { useSimulation } from '@/hooks/useSimulation';
import { plural } from '@/lib/format';
import {
  act,
  chooseAction,
  FLOOR,
  senseNearest,
  toggleDirt,
  type AgentState,
} from '@/lib/vacuumAgent';
import { Floor } from './Floor';

const START: AgentState = {
  robot: { x: 0, y: 0 },
  dirt: [
    { x: 6, y: 1 },
    { x: 3, y: 4 },
    { x: 8, y: 5 },
  ],
  cleaned: 0,
};

export default function VacuumAgent() {
  const { state, set, run, stop, running } = useSimulation(START);
  const nearest = senseNearest(state);
  const action = chooseAction(state);

  const scatter = () => {
    const extra = Array.from({ length: 5 }, () => ({
      x: Math.floor(Math.random() * FLOOR.columns),
      y: Math.floor(Math.random() * FLOOR.rows),
    }));
    const isNew = (tile: (typeof extra)[number], i: number) =>
      [...state.dirt, ...extra.slice(0, i)].every((d) => d.x !== tile.x || d.y !== tile.y);
    set({ ...state, dirt: [...state.dirt, ...extra.filter(isNew)] });
  };

  return (
    <>
      <Panel title="Click tiles to add or remove dirt" span={8}>
        <Chart
          label="Robot vacuum on a tiled floor"
          height={330}
          onBackgroundClick={(p, size) =>
            set(
              toggleDirt(state, {
                x: Math.floor((p.x / size.width) * FLOOR.columns),
                y: Math.floor((p.y / size.height) * FLOOR.rows),
              }),
            )
          }
        >
          {(width, height) => (
            <Floor {...state} target={nearest?.tile} width={width} height={height} />
          )}
        </Chart>
        <Row>
          <button className="primary" onClick={running ? stop : () => run(act, 260)}>
            {running ? 'Stop' : 'Start the robot'}
          </button>
          <button onClick={() => set(act(state) ?? state)}>One step</button>
          <button onClick={scatter}>Scatter dirt</button>
        </Row>
      </Panel>
      <Panel title="What the agent is doing" span={4}>
        <p>
          <b>Sensors:</b> {plural(state.dirt.length, 'dirty tile')}
          {nearest && `, the nearest is ${plural(nearest.distance, 'step')} away`}.
        </p>
        <p>
          <b>Goal:</b> a clean floor.
        </p>
        <p>
          <b>Effectors:</b>{' '}
          {action === 'wait'
            ? 'nothing to do, so wait'
            : action === 'clean'
              ? 'clean this tile'
              : `move ${action}`}
          .
        </p>
        <p>
          <b>Performance:</b> {plural(state.cleaned, 'tile')} cleaned.
        </p>
      </Panel>
    </>
  );
}
