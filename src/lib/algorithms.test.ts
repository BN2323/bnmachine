import { describe, expect, it } from 'vitest';
import { elbowCurve, haveSettled, makeBlobs, moveCentroids, voronoiCells, wcss } from './kmeans';
import {
  backpropagate,
  createNetwork,
  evaluateNetwork,
  makeDataset,
  trainEpoch,
  type ActivationName,
} from './neuralNetwork';
import { createRandom } from './random';
import { act, type AgentState } from './vacuumAgent';

describe('k-means', () => {
  it('solves the worked example on a number line', () => {
    const points = [2, 4, 6, 20, 22, 24].map((x) => ({ x, y: 0 }));
    let centroids = [points[0], points[2]];
    for (let i = 0; i < 5; i++) centroids = moveCentroids(points, centroids);
    expect(centroids.map((c) => c.x)).toEqual([4, 22]);
    expect(wcss(points, centroids)).toBe(16);
    expect(haveSettled(centroids, moveCentroids(points, centroids))).toBe(true);
  });

  it('gives a falling elbow curve', () => {
    const curve = elbowCurve(makeBlobs(12, createRandom(3)), 4, createRandom(4));
    expect(curve[0]).toBeGreaterThan(curve[1]);
    expect(curve[1]).toBeGreaterThan(curve[3]);
  });

  it('splits the map between two sites', () => {
    const [left, right] = voronoiCells(
      [
        { x: 25, y: 50 },
        { x: 75, y: 50 },
      ],
      100,
      100,
    );
    expect(Math.max(...left.map((p) => p.x))).toBe(50);
    expect(Math.min(...right.map((p) => p.x))).toBe(50);
  });
});

describe('neural network', () => {
  const train = (activation: ActivationName) => {
    const random = createRandom(5);
    const samples = makeDataset('ring', random);
    let network = createNetwork(6, activation, random);
    for (let i = 0; i < 1200; i++) network = trainEpoch(network, samples);
    return evaluateNetwork(network, samples).accuracy;
  };

  it('backpropagates the same gradient as a numerical estimate', () => {
    const random = createRandom(9);
    const samples = makeDataset('corners', random, 20);
    const network = createNetwork(3, 'tanh', random);
    const gradient = backpropagate(network, samples);
    const step = 1e-5;
    network.params.forEach((value, i) => {
      const lossWith = (v: number) => {
        const params = network.params.slice();
        params[i] = v;
        return evaluateNetwork({ ...network, params }, samples).loss;
      };
      const estimate = (lossWith(value + step) - lossWith(value - step)) / (2 * step);
      expect(gradient[i]).toBeCloseTo(estimate, 5);
    });
  });

  it('learns the ring with tanh, but not without an activation', () => {
    expect(train('tanh')).toBeGreaterThan(0.97);
    expect(train('none')).toBeLessThan(0.8);
  });
});

describe('vacuum agent', () => {
  it('cleans every tile and then stops', () => {
    let state: AgentState | null = {
      robot: { x: 0, y: 0 },
      dirt: [
        { x: 2, y: 1 },
        { x: 0, y: 3 },
      ],
      cleaned: 0,
    };
    let last = state;
    for (let i = 0; i < 50 && state; i++) {
      last = state;
      state = act(state);
    }
    expect(state).toBeNull();
    expect(last).toMatchObject({ dirt: [], cleaned: 2 });
  });
});
