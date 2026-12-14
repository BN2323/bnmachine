import type { Point } from './linearRegression';

export const FLOOR = { columns: 9, rows: 6 };

export interface AgentState {
  robot: Point;
  dirt: Point[];
  cleaned: number;
}

export type Action = 'wait' | 'clean' | 'left' | 'right' | 'up' | 'down';

const steps = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const isSame = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** What the sensors report: the closest dirty tile and how far away it is. */
export function senseNearest({ robot, dirt }: AgentState) {
  const [tile] = [...dirt].sort((a, b) => steps(robot, a) - steps(robot, b));
  return tile && { tile, distance: steps(robot, tile) };
}

export function chooseAction(state: AgentState): Action {
  const target = senseNearest(state)?.tile;
  if (!target) return 'wait';
  if (isSame(target, state.robot)) return 'clean';
  if (target.x !== state.robot.x) return target.x > state.robot.x ? 'right' : 'left';
  return target.y > state.robot.y ? 'down' : 'up';
}

const MOVES = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] } as const;

/** Act once. Returns null when there is nothing left to do. */
export function act(state: AgentState): AgentState | null {
  const action = chooseAction(state);
  if (action === 'wait') return null;
  if (action === 'clean') {
    return {
      ...state,
      dirt: state.dirt.filter((d) => !isSame(d, state.robot)),
      cleaned: state.cleaned + 1,
    };
  }
  const [dx, dy] = MOVES[action];
  return { ...state, robot: { x: state.robot.x + dx, y: state.robot.y + dy } };
}

export function toggleDirt(state: AgentState, tile: Point): AgentState {
  const isDirty = state.dirt.some((d) => isSame(d, tile));
  return {
    ...state,
    dirt: isDirty ? state.dirt.filter((d) => !isSame(d, tile)) : [...state.dirt, tile],
  };
}
