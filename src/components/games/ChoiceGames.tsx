import { useRef, type ReactNode } from 'react';
import { Bars } from '@/components/ui/controls';
import { Chart } from '@/components/ui/Chart';
import { Curve, Dot } from '@/components/ui/marks';
import { sigmoid } from '@/lib/classification';
import { formatNumber } from '@/lib/format';
import {
  informationGain,
  makeModelReport,
  makeSigmoidQuestion,
  makeSplits,
  type Diagnosis,
  type Split,
} from '@/lib/gameLevels';
import { shuffle } from '@/lib/random';
import { ChartIcon } from './ChartIcon';
import { CHART_CASES, LEARNING_CASES, METRIC_CASES } from './choiceData';
import { ChoiceRound, type Choice } from './ChoiceRound';
import { Game } from './Game';
import type { GameId } from './gameInfo';

/** A fixed set of questions, asked in a random order without repeats. */
function QuestionGame({
  id,
  cases,
  icon,
}: {
  id: GameId;
  cases: Choice[];
  icon?: (option: string) => ReactNode;
}) {
  const order = useRef(cases);
  return (
    <Game
      id={id}
      makeLevel={(random, round) => {
        if (round === 0) order.current = shuffle(cases, random);
        return order.current[round];
      }}
    >
      {(choice, onFinish) => <ChoiceRound {...choice} icon={icon} onFinish={onFinish} />}
    </Game>
  );
}

export const SortTheTask = () => <QuestionGame id="ml" cases={LEARNING_CASES} />;

export const ChartDetective = () => (
  <QuestionGame id="viz" cases={CHART_CASES} icon={(name) => <ChartIcon name={name} />} />
);

const CURVE_HEIGHT = 130;

/** The sigmoid curve with the player's z on it. */
function SigmoidPicture({ z }: { z: number }) {
  const limit = Math.max(6, Math.abs(z) + 1);
  return (
    <Chart label={`Sigmoid curve with a dot at z = ${formatNumber(z, 1)}`} height={CURVE_HEIGHT}>
      {(width) => {
        const at = (value: number) => ({
          x: ((value + limit) / (2 * limit)) * width,
          y: CURVE_HEIGHT - 14 - sigmoid(value) * (CURVE_HEIGHT - 28),
        });
        const dot = at(z);
        return (
          <>
            <rect x={width / 2} width={width / 2} height={CURVE_HEIGHT} fill="var(--tint)" />
            <text x={8} y={18}>
              Class 0
            </text>
            <text x={width - 8} y={CURVE_HEIGHT - 10} textAnchor="end">
              Class 1
            </text>
            <Curve
              points={Array.from({ length: 81 }, (_, i) => at((i / 40 - 1) * limit))}
              color="var(--series-1)"
            />
            <Dot cx={dot.x} cy={dot.y} r={10} fill="var(--series-2)" />
          </>
        );
      }}
    </Chart>
  );
}

export function WhichClass() {
  return (
    <Game id="log" makeLevel={makeSigmoidQuestion}>
      {({ w, b, x }, onFinish) => {
        const z = w * x + b;
        return (
          <ChoiceRound
            prompt="Which class does the model predict?"
            options={['Class 0', 'Class 1']}
            answer={z >= 0 ? 1 : 0}
            why={`z = ${formatNumber(w, 1)} × ${x} + (${formatNumber(b, 0)}) = ${formatNumber(z, 1)}, so the probability is ${formatNumber(sigmoid(z))}.`}
            onFinish={onFinish}
            reveal={<SigmoidPicture z={z} />}
          >
            <dl className="number-tiles">
              {[
                ['w', formatNumber(w, 1)],
                ['x', String(x)],
                ['b', formatNumber(b, 0)],
              ].map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </ChoiceRound>
        );
      }}
    </Game>
  );
}

const DIAGNOSES: Diagnosis[] = ['underfitting', 'good fit', 'overfitting'];
const DIAGNOSIS_OPTIONS = ['Underfitting', 'Good fit', 'Overfitting'];
const REASONS: Record<Diagnosis, string> = {
  underfitting:
    'Both errors are high, so the model is too simple (high bias). Add features or complexity.',
  'good fit': 'Both errors are low and close together. Ship it.',
  overfitting:
    'Training error is tiny but test error is far higher (high variance). Simplify, regularise or stop early.',
};

export function ModelDoctor() {
  return (
    <Game
      id="eval"
      makeLevel={(random, round) => {
        const diagnosis = DIAGNOSES[random.int(3)];
        return {
          diagnosis,
          report: makeModelReport(random, diagnosis),
          metric: round % 2 ? METRIC_CASES[(round - 1) / 2] : undefined,
        };
      }}
    >
      {({ diagnosis, report, metric }, onFinish) =>
        metric ? (
          <ChoiceRound {...metric} onFinish={onFinish} />
        ) : (
          <ChoiceRound
            prompt="What is wrong with this model, if anything?"
            options={DIAGNOSIS_OPTIONS}
            answer={DIAGNOSES.indexOf(diagnosis)}
            why={REASONS[diagnosis]}
            onFinish={onFinish}
          >
            <Bars
              bars={[
                { label: 'Train error', share: report.train / 50, text: `${report.train}%` },
                {
                  label: 'Test error',
                  share: report.test / 50,
                  text: `${report.test}%`,
                  color: 'var(--series-2)',
                },
              ]}
            />
          </ChoiceRound>
        )
      }
    </Game>
  );
}

const QUESTION_NAMES = ['Question A', 'Question B', 'Question C'];

function SplitPicture({ split, name }: { split: Split; name: string }) {
  return (
    <div className="split">
      <b>{name}</b>
      <Chart label={split.map((g) => `${g.yes} yes and ${g.no} no`).join(', then ')} height={84}>
        {(width) =>
          split.map((group, side) => {
            const left = (side * width) / 2;
            const size = Math.min(22, width / 2 / 5.5);
            return (
              <g key={side}>
                <rect x={left + 3} y={2} width={width / 2 - 6} height={80} fill="var(--tint)" />
                {Array.from({ length: group.yes + group.no }, (_, i) => (
                  <Dot
                    key={i}
                    cx={left + width / 4 + ((i % 4) - 1.5) * size}
                    cy={24 + Math.floor(i / 4) * size}
                    r={size * 0.4}
                    fill={i < group.yes ? 'var(--series-5)' : 'var(--series-2)'}
                  />
                ))}
              </g>
            );
          })
        }
      </Chart>
    </div>
  );
}

export function BestQuestion() {
  return (
    <Game id="tree" makeLevel={makeSplits}>
      {(splits, onFinish) => {
        const gains = splits.map(informationGain);
        return (
          <ChoiceRound
            prompt="Which question has the largest information gain?"
            options={QUESTION_NAMES}
            answer={gains.indexOf(Math.max(...gains))}
            why={`The gains are ${gains.map((g, i) => `${'ABC'[i]}: ${formatNumber(g)}`).join(', ')}. Purer boxes mean lower entropy and a larger gain.`}
            onFinish={onFinish}
          >
            <div className="splits">
              {splits.map((split, i) => (
                <SplitPicture key={i} split={split} name={QUESTION_NAMES[i]} />
              ))}
            </div>
          </ChoiceRound>
        );
      }}
    </Game>
  );
}
