import { describe, expect, it } from 'vitest';
import { boxSummary, minMaxScale, pearson, standardDeviation, standardise, mean } from './stats';

describe('boxSummary', () => {
  it('finds quartiles, fences and outliers', () => {
    const box = boxSummary([4, 7, 8, 10, 12, 13, 15, 40]);
    expect(box).toMatchObject({ q1: 7.5, median: 11, q3: 14, iqr: 6.5 });
    expect([box.lowerFence, box.upperFence]).toEqual([-2.25, 23.75]);
    expect(box.outliers).toEqual([40]);
  });

  it('leaves the middle value out of both halves when the count is odd', () => {
    expect(boxSummary([1, 2, 3, 4, 5])).toMatchObject({ q1: 1.5, median: 3, q3: 4.5 });
  });
});

describe('scaling', () => {
  it('maps min-max to the range 0 to 1', () => {
    expect(minMaxScale([10, 20, 30, 50])).toEqual([0, 0.25, 0.5, 1]);
  });

  it('standardises to mean 0 and standard deviation 1', () => {
    const z = standardise([10, 20, 30, 50]);
    expect(mean(z)).toBeCloseTo(0);
    expect(standardDeviation(z)).toBeCloseTo(1);
    expect(z[1]).toBeCloseTo(-0.507, 3);
  });

  it('copes with a constant feature', () => {
    expect(minMaxScale([3, 3])).toEqual([0, 0]);
    expect(standardise([3, 3])).toEqual([0, 0]);
  });
});

describe('pearson', () => {
  it('matches a hand calculation', () => {
    expect(pearson([1, 2, 3], [2, 4, 5])).toBeCloseTo(0.982, 3);
  });

  it('is 0 when a variable never changes', () => {
    expect(pearson([1, 2, 3], [4, 4, 4])).toBe(0);
  });
});
