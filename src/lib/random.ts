/** A small seeded generator, so demos look the same on the server and in the browser. */
export interface Random {
  next(): number;
  gaussian(): number;
  int(max: number): number;
}

export function createRandom(seed: number): Random {
  let state = seed % 2147483647 || 1;
  const next = () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
  // The first outputs of a small seed are all close to 0, so skip them.
  for (let i = 0; i < 5; i++) next();

  return {
    next,
    gaussian: () => Math.sqrt(-2 * Math.log(next())) * Math.cos(2 * Math.PI * next()),
    int: (max) => Math.floor(next() * max),
  };
}

export function shuffle<T>(items: readonly T[], random: Pick<Random, 'int'>): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random.int(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
