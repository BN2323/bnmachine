import { sum } from './stats';
import type { Point } from './linearRegression';

/** Least-squares polynomial, solved with Gauss-Jordan elimination on the normal equations. */
export function fitPolynomial(points: readonly Point[], degree: number): (x: number) => number {
  const size = degree + 1;
  const rows = Array.from({ length: size }, (_, i) => [
    ...Array.from({ length: size }, (_, j) => sum(points.map((p) => p.x ** (i + j)))),
    sum(points.map((p) => p.y * p.x ** i)),
  ]);

  for (let col = 0; col < size; col++) {
    let pivot = col;
    for (let r = col + 1; r < size; r++) {
      if (Math.abs(rows[r][col]) > Math.abs(rows[pivot][col])) pivot = r;
    }
    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
    for (let r = 0; r < size; r++) {
      if (r === col) continue;
      const factor = rows[r][col] / rows[col][col];
      for (let c = col; c <= size; c++) rows[r][c] -= factor * rows[col][c];
    }
  }

  const coefficients = rows.map((row, i) => row[size] / row[i]);
  return (x) => sum(coefficients.map((c, i) => c * x ** i));
}
