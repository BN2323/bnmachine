import { useEffect, useRef } from 'react';
import { Panel, Readout, Row, Select, Slider } from '@/components/ui/controls';
import { useSimulation } from '@/hooks/useSimulation';
import { formatNumber } from '@/lib/format';
import {
  createNetwork,
  evaluateNetwork,
  makeDataset,
  predictProbability,
  trainEpoch,
  type ActivationName,
  type DatasetName,
  type Network,
  type Sample,
} from '@/lib/neuralNetwork';
import { createRandom } from '@/lib/random';

const EPOCHS_PER_FRAME = 4;
const MAX_EPOCHS = 2400;
const GRID = 48;
const COLORS = { zero: [143, 153, 255], one: [255, 109, 85] };

interface Model {
  network: Network;
  samples: Sample[];
  dataset: DatasetName;
}

function build(dataset: DatasetName, hidden: number, activation: ActivationName, seed = 11): Model {
  const random = createRandom(seed);
  return {
    dataset,
    samples: makeDataset(dataset, random),
    network: createNetwork(hidden, activation, random),
  };
}

function train(model: Model): Model | null {
  let { network } = model;
  if (network.epoch >= MAX_EPOCHS || evaluateNetwork(network, model.samples).loss < 0.02)
    return null;
  for (let i = 0; i < EPOCHS_PER_FRAME; i++) network = trainEpoch(network, model.samples);
  return { ...model, network };
}

/** Colours the map by the network's output: violet for class 0, coral for class 1, white for unsure. */
function paint(canvas: HTMLCanvasElement, { network, samples }: Model) {
  const width = canvas.clientWidth;
  const height = Math.min(width, 380);
  const ratio = window.devicePixelRatio || 1;
  canvas.style.height = `${height}px`;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const context = canvas.getContext('2d');
  if (!context || !width) return;

  const small = document.createElement('canvas');
  small.width = small.height = GRID;
  const smallContext = small.getContext('2d')!;
  const image = smallContext.createImageData(GRID, GRID);
  for (let i = 0; i < GRID * GRID; i++) {
    const x = ((((i % GRID) + 0.5) / GRID) * 2 - 1) * (width / height);
    const y = 1 - ((Math.floor(i / GRID) + 0.5) / GRID) * 2;
    const p = predictProbability(network, x, y);
    const certainty = Math.min(1, Math.abs(p - 0.5) * 2.2);
    const color = p > 0.5 ? COLORS.one : COLORS.zero;
    image.data.set([...color.map((c) => 255 + (c - 255) * certainty), 255], i * 4);
  }
  smallContext.putImageData(image, 0, 0);
  context.drawImage(small, 0, 0, canvas.width, canvas.height);

  context.scale(ratio, ratio);
  context.lineWidth = 1.5;
  context.strokeStyle = '#17142b';
  for (const { x, y, label } of samples) {
    context.fillStyle = label ? '#ff4a2e' : '#2b3bea';
    context.beginPath();
    context.arc(width / 2 + (x * height) / 2, height / 2 - (y * height) / 2, 5.5, 0, 2 * Math.PI);
    context.fill();
    context.stroke();
  }
}

export default function NetworkTrainer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const {
    state: model,
    set,
    run,
    stop,
    running,
  } = useSimulation<Model>(() => build('ring', 6, 'tanh'));
  const { network, samples, dataset } = model;
  const { accuracy, loss } = evaluateNetwork(network, samples);

  useEffect(() => {
    const element = canvas.current!;
    const repaint = () => paint(element, model);
    repaint();
    const observer = new ResizeObserver(repaint);
    observer.observe(element.parentElement!);
    return () => observer.disconnect();
  }, [model]);

  const rebuild = (next: {
    dataset?: DatasetName;
    hidden?: number;
    activation?: ActivationName;
    seed?: number;
  }) => {
    stop();
    set(
      build(
        next.dataset ?? dataset,
        next.hidden ?? network.hidden,
        next.activation ?? network.activation,
        next.seed,
      ),
    );
  };

  let comment = 'The weights are random. Press train.';
  if (network.activation === 'none' && dataset !== 'sides') {
    comment = 'Without an activation function it can only draw a straight boundary.';
  } else if (network.epoch) {
    comment = accuracy > 0.97 ? 'It has learned the shape.' : 'Forward, loss, backward, update.';
  }

  return (
    <Panel title="Train a real network" span={7}>
      <div>
        <canvas
          ref={canvas}
          className="network-map"
          role="img"
          aria-label="What the network predicts at every position"
        />
      </div>
      <Row>
        <button className="primary" onClick={running ? stop : () => run(train)}>
          {running ? 'Stop' : 'Train'}
        </button>
        <button onClick={() => rebuild({ seed: Math.floor(Math.random() * 1e6) + 1 })}>
          New weights
        </button>
        <Select
          label="Dataset"
          value={dataset}
          onChange={(value) => rebuild({ dataset: value })}
          options={[
            { value: 'ring', label: 'Ring' },
            { value: 'corners', label: 'Four corners (XOR)' },
            { value: 'sides', label: 'Two sides' },
          ]}
        />
        <Select
          label="Activation"
          value={network.activation}
          onChange={(value) => rebuild({ activation: value })}
          options={[
            { value: 'tanh', label: 'Tanh' },
            { value: 'relu', label: 'ReLU' },
            { value: 'none', label: 'No activation' },
          ]}
        />
      </Row>
      <Slider
        label="Hidden neurons"
        value={network.hidden}
        display={`${network.hidden}`}
        min={1}
        max={10}
        step={1}
        onChange={(hidden) => rebuild({ hidden })}
      />
      <Readout>
        <b>
          Epoch {network.epoch}, loss {formatNumber(loss, 3)}, accuracy {Math.round(accuracy * 100)}
          %.
        </b>{' '}
        {comment}
      </Readout>
    </Panel>
  );
}
