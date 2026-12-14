export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** Fixed decimals with a real minus sign, and never "-0.00". */
export function formatNumber(value: number, digits = 2): string {
  const rounded = Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value;
  return rounded.toFixed(digits).replace('-', '\u2212');
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
