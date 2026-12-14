export interface GameInfo {
  title: string;
  /** One short line for the games menu. */
  goal: string;
  /** What to do, in a few short sentences. */
  rules: string;
  rounds: number;
}

/** Every game, by the id of the lesson it belongs to. */
export const GAMES = {
  ai: {
    title: 'Beat the robot',
    goal: 'Plan a smarter route than the robot.',
    rules:
      'The robot always goes to the nearest dirt. Plan a smarter route and clean the floor in fewer moves. Tap next to your vacuum, or use the arrow buttons or keys.',
    rounds: 3,
  },
  ml: {
    title: 'Sort the task',
    goal: 'Which kind of learning fits each task?',
    rules: 'Ten real tasks. Decide what kind of learning each one needs.',
    rounds: 10,
  },
  data: {
    title: 'Outlier hunter',
    goal: 'Work out the IQR and catch the outliers.',
    rules:
      'Eight sorted numbers. Find Q1, Q3 and the IQR on paper, then select every number outside the fences. This is exactly the sum an exam likes to ask.',
    rounds: 5,
  },
  viz: {
    title: 'Chart detective',
    goal: 'Pick the right chart for the job.',
    rules: 'Someone needs a chart. Read what they want to show, then pick the best type.',
    rounds: 8,
  },
  lin: {
    title: 'Eyeball the line',
    goal: 'Place the best line using only your eyes.',
    rules:
      'Be the gradient descent. Place the best straight line by eye. You get the point if your MSE is within 30% of the lowest possible.',
    rounds: 4,
  },
  log: {
    title: 'Which class?',
    goal: 'Work out z in your head and pick a class.',
    rules:
      'Work out z = wx + b in your head. If z is 0 or more, the probability is at least 0.5, so the answer is class 1. No calculator needed.',
    rounds: 8,
  },
  eval: {
    title: 'Model doctor',
    goal: 'Diagnose underfitting and overfitting.',
    rules:
      'Sick models are waiting. Read the two error values and give a diagnosis. Some patients need the right metric instead.',
    rounds: 8,
  },
  tree: {
    title: 'Best question',
    goal: 'Find the split with the purest boxes.',
    rules:
      'You are the decision tree. Each question sorts the same ten examples into two boxes: green for yes, coral for no. Pick the question that leaves the purest boxes.',
    rounds: 6,
  },
  clus: {
    title: 'Place the centroids',
    goal: 'Find the centre of every group.',
    rules:
      'Be k-means. Tap where the centre of each group should be. You get the point if your WCSS is within 25% of the best one found.',
    rounds: 4,
  },
  nn: {
    title: 'Tune the neuron',
    goal: 'Make one neuron act like a logic gate.',
    rules:
      'Set two weights and a bias so that one neuron gives the right output at all four corners. Careful: one of the puzzles cannot be solved by a single neuron.',
    rounds: 4,
  },
} satisfies Record<string, GameInfo>;

export type GameId = keyof typeof GAMES;
export const GAME_IDS = Object.keys(GAMES) as GameId[];

const COLORS = ['var(--yellow)', 'var(--mint)', 'var(--pink)', 'var(--coral)'];
export const gameColor = (id: GameId) => COLORS[GAME_IDS.indexOf(id) % COLORS.length];

export const MAX_STARS = 3;

/** Three stars for a perfect score, two from 75% and one from 50%. */
export function starsFor(score: number, rounds: number): number {
  const share = score / rounds;
  if (share >= 1) return 3;
  if (share >= 0.75) return 2;
  return share >= 0.5 ? 1 : 0;
}
