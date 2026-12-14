import { useRef } from 'react';
import { Bars } from '@/components/ui/controls';
import { Chart } from '@/components/ui/Chart';
import { Dot } from '@/components/ui/marks';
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
import { CHART_CASES, LEARNING_CASES, METRIC_CASES } from './choiceData';
import { ChoiceRound, type Choice } from './ChoiceRound';
import { Game } from './Game';

/** A fixed set of questions, asked in a random order without repeats. */
function QuestionGame({
  id,
  title,
  rules,
  cases,
}: {
  id: string;
  title: string;
  rules: string;
  cases: Choice[];
}) {
  const order = useRef(cases);
  return (
    <Game
      id={id}
      title={title}
      rules={rules}
      rounds={cases.length}
      makeLevel={(random, round) => {
        if (round === 0) order.current = shuffle(cases, random);
        return order.current[round];
      }}
    >
      {(choice, onFinish) => <ChoiceRound {...choice} onFinish={onFinish} />}
    </Game>
  );
}

export const SortTheTask = () => (
  <QuestionGame
    id="ml"
    title="Sort the task"
    rules="Ten real tasks. Decide what kind of learning each one needs."
    cases={LEARNING_CASES}
  />
);

export const ChartDetective = () => (
  <QuestionGame
    id="viz"
    title="Chart detective"
    rules="Someone needs a chart. Read what they want to show, then pick the best type."
    cases={CHART_CASES}
  />
);

export function WhichClass() {
  return (
    <Game
      id="log"
      title="Which class?"
      rules="Work out z = wx + b in your head. If z is 0 or more, the probability is at least 0.5, so the answer is class 1. No calculator needed."
      rounds={8}
      makeLevel={makeSigmoidQuestion}
    >
      {({ w, b, x }, onFinish) => {
        const z = w * x + b;
        return (
          <ChoiceRound
            prompt={`w = ${formatNumber(w, 1)},  b = ${formatNumber(b, 0)},  x = ${x}`}
            options={['Class 0', 'Class 1']}
            answer={z >= 0 ? 1 : 0}
            why={`z = ${formatNumber(w, 1)} × ${x} + (${formatNumber(b, 0)}) = ${formatNumber(z, 1)}, so the probability is ${formatNumber(sigmoid(z))}.`}
            onFinish={onFinish}
          />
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
      title="Model doctor"
      rules="Sick models are waiting. Read the two error values and give a diagnosis. Some patients need the right metric instead."
      rounds={8}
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
    <Game
      id="tree"
      title="Best question"
      rules="You are the decision tree. Each question sorts the same ten examples into two boxes: green for yes, coral for no. Pick the question that leaves the purest boxes."
      rounds={6}
      makeLevel={makeSplits}
    >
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
