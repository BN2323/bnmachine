import { useState } from 'react';
import { Bars, Panel, Readout, Slider, Sliders } from '@/components/ui/controls';
import { softmax } from '@/lib/classification';
import { formatNumber } from '@/lib/format';

const CLASSES = ['Cat', 'Dog', 'Bird'];

export default function SoftmaxSliders() {
  const [scores, setScores] = useState([1.3, 3.1, 2.2]);
  const probabilities = softmax(scores);
  const winner = probabilities.indexOf(Math.max(...probabilities));

  return (
    <Panel title="Softmax: scores in, probabilities out" span={5}>
      <Sliders>
        {CLASSES.map((name, i) => (
          <Slider
            key={name}
            label={`Score, ${name.toLowerCase()}`}
            value={scores[i]}
            display={formatNumber(scores[i], 1)}
            min={-3}
            max={6}
            step={0.1}
            onChange={(value) => setScores(scores.map((s, j) => (j === i ? value : s)))}
          />
        ))}
      </Sliders>
      <Bars bars={CLASSES.map((label, i) => ({ label, share: probabilities[i] }))} />
      <Readout>
        The probabilities always sum to 1. Prediction: <b>{CLASSES[winner].toLowerCase()}</b>.
      </Readout>
    </Panel>
  );
}
