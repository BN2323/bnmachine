import { clamp } from './format';
import { entropy } from './impurity';
import type { Line, Point } from './linearRegression';
import { predict } from './linearRegression';
import { shuffle, type Random } from './random';
import { boxSummary, sum } from './stats';
import { act, FLOOR, type AgentState } from './vacuumAgent';

/* ---------- Beat the robot ---------- */

const distance = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Moves made by the robot, which always heads for the nearest dirt. Cleaning is free. */
export function robotMoves(start: AgentState): number {
  let moves = 0;
  for (let state: AgentState | null = start; state;) {
    const next: AgentState | null = act(state);
    if (next && next.dirt.length === state.dirt.length) moves++;
    state = next;
  }
  return moves;
}

/** Fewest moves that visit every dirty tile, found by trying every order. */
export function fewestMoves(from: Point, dirt: readonly Point[]): number {
  if (!dirt.length) return 0;
  return Math.min(
    ...dirt.map(
      (tile) =>
        distance(from, tile) +
        fewestMoves(
          tile,
          dirt.filter((d) => d !== tile),
        ),
    ),
  );
}

/** A floor where always going to the nearest dirt is not the shortest route. */
export function makeVacuumLevel(random: Random, dirtCount = 5): AgentState {
  const tiles = Array.from({ length: FLOOR.columns * FLOOR.rows }, (_, i) => ({
    x: i % FLOOR.columns,
    y: Math.floor(i / FLOOR.columns),
  }));
  for (;;) {
    const [robot, ...rest] = shuffle(tiles, random);
    const level = { robot, dirt: rest.slice(0, dirtCount), cleaned: 0 };
    if (robotMoves(level) >= fewestMoves(level.robot, level.dirt) + 2) return level;
  }
}

/* ---------- Outlier hunter ---------- */

/** Eight sorted numbers with zero, one or two clear outliers. */
export function makeOutlierRound(random: Random): number[] {
  const outlierCount = random.int(3);
  for (;;) {
    const centre = 30 + random.int(40);
    const values = Array.from({ length: 8 }, (_, i) => {
      if (i >= outlierCount) return centre + random.int(21) - 10;
      const side = random.int(2) ? 1 : -1;
      return centre + side * (45 + random.int(30));
    });
    const box = boxSummary(values);
    const isClear = values.every(
      (v) => Math.min(Math.abs(v - box.lowerFence), Math.abs(v - box.upperFence)) >= 2,
    );
    const isUnique = new Set(values).size === values.length;
    if (isClear && isUnique && box.outliers.length === outlierCount) {
      return values.sort((a, b) => a - b);
    }
  }
}

/* ---------- Fit the line ---------- */

export function makeLinePoints(random: Random): Point[] {
  const w = (random.int(2) ? 1 : -1) * (0.3 + random.next() * 0.6);
  const line: Line = { w, b: 5 - w * 5 + random.next() - 0.5 };
  return Array.from({ length: 9 }, (_, i) => {
    const x = i + 1;
    return { x, y: clamp(predict(line, x) + random.gaussian() * 0.7, 0.3, 9.7) };
  });
}

/* ---------- Which class? ---------- */

export interface SigmoidQuestion extends Line {
  x: number;
}

export function makeSigmoidQuestion(random: Random): SigmoidQuestion {
  for (;;) {
    const w = (random.int(9) - 4) / 2;
    const b = random.int(13) - 6;
    const x = random.int(6) + 1;
    if (w !== 0 && Math.abs(w * x + b) >= 0.5) return { w, b, x };
  }
}

/* ---------- Model doctor ---------- */

export type Diagnosis = 'underfitting' | 'overfitting' | 'good fit';

export function makeModelReport(random: Random, diagnosis: Diagnosis) {
  const jitter = (base: number, spread: number) => Math.round(base + random.next() * spread);
  if (diagnosis === 'underfitting') {
    const train = jitter(32, 12);
    return { train, test: train + jitter(1, 3) };
  }
  const train = jitter(diagnosis === 'overfitting' ? 0 : 4, 3);
  return { train, test: train + (diagnosis === 'overfitting' ? jitter(22, 16) : jitter(1, 2)) };
}

/* ---------- Best question ---------- */

export interface Group {
  yes: number;
  no: number;
}
export type Split = [Group, Group];

const sizeOf = (g: Group) => g.yes + g.no;

export function informationGain([a, b]: Split): number {
  const total = sizeOf(a) + sizeOf(b);
  const childEntropy = sum(
    [a, b].map((g) => (sizeOf(g) / total) * (sizeOf(g) ? entropy(g.yes / sizeOf(g)) : 0)),
  );
  return entropy((a.yes + b.yes) / total) - childEntropy;
}

/** Three ways to split the same group, with one clear winner. */
export function makeSplits(random: Random): Split[] {
  for (;;) {
    const yes = 4 + random.int(3);
    const no = 10 - yes;
    const splits = Array.from({ length: 3 }, (): Split => {
      const left = { yes: random.int(yes + 1), no: random.int(no + 1) };
      return [left, { yes: yes - left.yes, no: no - left.no }];
    });
    const gains = splits.map(informationGain).sort((a, b) => b - a);
    const isValid = splits.every((split) => split.every((g) => sizeOf(g) >= 2));
    if (isValid && gains[0] - gains[1] > 0.12) return splits;
  }
}
