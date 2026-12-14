import { sigmoid } from './classification';
import { clamp } from './format';
import { mean } from './stats';
import type { Random } from './random';

export interface Sample {
  x: number;
  y: number;
  label: 0 | 1;
}

export type ActivationName = 'tanh' | 'relu' | 'none';

interface Activation {
  apply(z: number): number;
  /** Derivative, given the input z and the output a. */
  slope(z: number, a: number): number;
}

const ACTIVATIONS: Record<ActivationName, Activation> = {
  tanh: { apply: Math.tanh, slope: (_, a) => 1 - a * a },
  relu: { apply: (z) => Math.max(0, z), slope: (z) => (z > 0 ? 1 : 0) },
  none: { apply: (z) => z, slope: () => 1 },
};

/**
 * Two inputs, one hidden layer, one sigmoid output.
 * `params` holds [wx, wy, bias] for each hidden neuron, then the output weights, then its bias.
 */
export interface Network {
  hidden: number;
  activation: ActivationName;
  params: Float64Array;
  epoch: number;
  // Running averages used by the Adam optimiser.
  momentum: Float64Array;
  velocity: Float64Array;
}

export function createNetwork(hidden: number, activation: ActivationName, random: Random): Network {
  const size = hidden * 4 + 1;
  return {
    hidden,
    activation,
    params: Float64Array.from({ length: size }, () => random.gaussian() * 0.7),
    epoch: 0,
    momentum: new Float64Array(size),
    velocity: new Float64Array(size),
  };
}

function forward({ hidden, params, activation }: Network, x: number, y: number) {
  const { apply } = ACTIVATIONS[activation];
  const z = new Float64Array(hidden);
  const a = new Float64Array(hidden);
  let score = params[4 * hidden];
  for (let i = 0; i < hidden; i++) {
    z[i] = params[3 * i] * x + params[3 * i + 1] * y + params[3 * i + 2];
    a[i] = apply(z[i]);
    score += params[3 * hidden + i] * a[i];
  }
  return { z, a, output: sigmoid(score) };
}

export const predictProbability = (network: Network, x: number, y: number) =>
  forward(network, x, y).output;

/** Backpropagation: the average gradient of the cross-entropy loss over all samples. */
export function backpropagate(network: Network, samples: readonly Sample[]): Float64Array {
  const { hidden, params, activation } = network;
  const { slope } = ACTIVATIONS[activation];
  const gradient = new Float64Array(params.length);
  for (const { x, y, label } of samples) {
    const { z, a, output } = forward(network, x, y);
    const error = (output - label) / samples.length;
    for (let i = 0; i < hidden; i++) {
      gradient[3 * hidden + i] += error * a[i];
      const delta = error * params[3 * hidden + i] * slope(z[i], a[i]);
      gradient[3 * i] += delta * x;
      gradient[3 * i + 1] += delta * y;
      gradient[3 * i + 2] += delta;
    }
    gradient[4 * hidden] += error;
  }
  return gradient;
}

/** One pass over the data with an Adam update. Returns a new network. */
export function trainEpoch(
  network: Network,
  samples: readonly Sample[],
  learningRate = 0.04,
): Network {
  const gradient = backpropagate(network, samples);
  const epoch = network.epoch + 1;
  const momentum = network.momentum.map((m, i) => 0.9 * m + 0.1 * gradient[i]);
  const velocity = network.velocity.map((v, i) => 0.999 * v + 0.001 * gradient[i] ** 2);
  const params = network.params.map((p, i) => {
    const m = momentum[i] / (1 - 0.9 ** epoch);
    const v = velocity[i] / (1 - 0.999 ** epoch);
    return p - (learningRate * m) / (Math.sqrt(v) + 1e-8);
  });
  return { ...network, epoch, momentum, velocity, params };
}

export function evaluateNetwork(network: Network, samples: readonly Sample[]) {
  const outputs = samples.map((s) => predictProbability(network, s.x, s.y));
  return {
    accuracy: mean(outputs.map((p, i) => (p >= 0.5 === (samples[i].label === 1) ? 1 : 0))),
    loss: mean(outputs.map((p, i) => -Math.log(clamp(samples[i].label ? p : 1 - p, 1e-9, 1)))),
  };
}

export type DatasetName = 'ring' | 'corners' | 'sides';

export function makeDataset(name: DatasetName, random: Random, size = 110): Sample[] {
  return Array.from({ length: size }, (_, i): Sample => {
    if (name === 'ring') {
      const inner = i % 2 === 1;
      const radius = inner ? random.next() * 0.42 : 0.66 + random.next() * 0.28;
      const angle = random.next() * 2 * Math.PI;
      return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), label: inner ? 1 : 0 };
    }
    const x = random.next() * 1.8 - 0.9;
    const y = random.next() * 1.8 - 0.9;
    if (name === 'corners') {
      // Push points away from the axes so the four corners are clearly separate.
      return { x: x + Math.sign(x) * 0.06, y: y + Math.sign(y) * 0.06, label: x * y > 0 ? 1 : 0 };
    }
    const right = x + y * 0.4 > 0;
    return { x: x + (right ? 0.09 : -0.09), y, label: right ? 1 : 0 };
  });
}
