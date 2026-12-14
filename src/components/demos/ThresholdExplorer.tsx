import { useState } from 'react';
import { Chart } from '@/components/ui/Chart';
import { Bars, Panel, Readout, Slider } from '@/components/ui/controls';
import { Dot } from '@/components/ui/marks';
import { classificationMetrics, confusionMatrix, type Labelled } from '@/lib/classification';
import { formatNumber } from '@/lib/format';
import { ConfusionTable } from './ConfusionTable';

const HEIGHT = 190;
const GOOD = [0.04, 0.08, 0.11, 0.15, 0.19, 0.22, 0.27, 0.31, 0.36, 0.43, 0.52, 0.58, 0.67, 0.83];
const SPAM = [0.24, 0.41, 0.49, 0.61, 0.7, 0.76, 0.81, 0.87, 0.92, 0.96];
const EMAILS: Labelled[] = [
  ...GOOD.map((x) => ({ x, label: 0 as const })),
  ...SPAM.map((x) => ({ x, label: 1 as const })),
];

function describe(threshold: number, accuracy: number, flaggedAny: boolean) {
  if (!flaggedAny) {
    return `Nothing is flagged. Accuracy is still ${formatNumber(accuracy)}, which is why accuracy can mislead.`;
  }
  if (threshold > 0.65) return 'Strict filter: precision rises, but real spam slips through.';
  if (threshold < 0.35) return 'Loose filter: recall rises, but good emails get flagged.';
  return 'Lowering the threshold never lowers recall, and usually lowers precision.';
}

export default function ThresholdExplorer() {
  const [threshold, setThreshold] = useState(0.5);
  const matrix = confusionMatrix(EMAILS, threshold);
  const { accuracy, precision, recall, f1 } = classificationMetrics(matrix);

  return (
    <>
      <Panel title="Move the spam threshold" span={7}>
        <Chart label="Emails placed by spam score" height={HEIGHT}>
          {(width) => {
            const x = (score: number) => 16 + score * (width - 32);
            return (
              <>
                <rect
                  x={x(threshold)}
                  y={8}
                  width={width - x(threshold)}
                  height={HEIGHT - 38}
                  fill="var(--tint)"
                />
                <text x={16} y={24}>
                  Real spam
                </text>
                <text x={16} y={96}>
                  Good email
                </text>
                {EMAILS.map((email) => {
                  const isWrong = email.x >= threshold !== (email.label === 1);
                  return (
                    <Dot
                      key={email.x}
                      cx={x(email.x)}
                      cy={email.label ? 54 : 126}
                      fill={email.label ? 'var(--series-2)' : 'var(--series-1)'}
                      strokeWidth={isWrong ? 4 : 1.5}
                      strokeDasharray={isWrong ? '3 2' : undefined}
                    />
                  );
                })}
                <line
                  x1={x(threshold)}
                  x2={x(threshold)}
                  y1={8}
                  y2={HEIGHT - 30}
                  stroke="var(--ink)"
                  strokeWidth={3}
                />
                <text x={16} y={HEIGHT - 8}>
                  score 0
                </text>
                <text x={width - 16} y={HEIGHT - 8} textAnchor="end">
                  score 1
                </text>
              </>
            );
          }}
        </Chart>
        <Slider
          label="Flag as spam at score"
          value={threshold}
          min={0.02}
          max={1}
          step={0.02}
          onChange={setThreshold}
        />
        <Bars
          bars={[
            { label: 'Accuracy', share: accuracy },
            {
              label: 'Precision',
              share: precision ?? 0,
              text: precision === undefined ? 'n/a' : undefined,
            },
            { label: 'Recall', share: recall },
            { label: 'F1', share: f1 },
          ]}
        />
      </Panel>
      <Panel title="Confusion matrix" span={5}>
        <ConfusionTable matrix={matrix} />
        <Readout>{describe(threshold, accuracy, precision !== undefined)}</Readout>
      </Panel>
    </>
  );
}
