import { useState } from 'react';
import { Select } from '@/components/ui/controls';
import { useStored } from '@/hooks/useStored';
import { plural } from '@/lib/format';

export interface QuizQuestion {
  id: string;
  lesson: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

interface Props {
  questions: QuizQuestion[];
  /** Give the lessons to show a filter and a "retry mistakes" button. */
  lessons?: { id: string; title: string }[];
}

const ALL = 'all';
const MISTAKES = 'mistakes';

export default function Quiz({ questions, lessons }: Props) {
  const [mistakes, setMistakes] = useStored<string[]>('quiz-mistakes', []);
  const [filter, setFilter] = useState(ALL);
  const [deck, setDeck] = useState(questions);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number>();

  const open = (next: string) => {
    setFilter(next);
    setDeck(
      questions.filter((q) => {
        if (next === ALL) return true;
        return next === MISTAKES ? mistakes.includes(q.id) : q.lesson === next;
      }),
    );
    setIndex(0);
    setScore(0);
    setPicked(undefined);
  };

  const question = deck[index];

  const pick = (option: number) => {
    const isRight = option === question.answer;
    setPicked(option);
    if (isRight) setScore(score + 1);
    const others = mistakes.filter((id) => id !== question.id);
    setMistakes(isRight ? others : [...others, question.id]);
  };

  const optionClass = (i: number) => {
    if (picked === undefined) return undefined;
    if (i === question.answer) return 'is-right';
    return i === picked ? 'is-wrong' : undefined;
  };

  return (
    <div className="quiz">
      {lessons && (
        <div className="row">
          <Select
            label="Lesson"
            value={filter}
            onChange={open}
            options={[
              { value: ALL, label: `All lessons (${questions.length})` },
              ...lessons.map((l) => ({ value: l.id, label: l.title })),
              ...(filter === MISTAKES ? [{ value: MISTAKES, label: 'My mistakes' }] : []),
            ]}
          />
          <button onClick={() => open(MISTAKES)} disabled={!mistakes.length}>
            Retry mistakes ({mistakes.length})
          </button>
        </div>
      )}

      {question ? (
        <>
          <p>
            Question {index + 1} of {deck.length}. Score {score}.
          </p>
          <p className="game-prompt">{question.question}</p>
          <div className="choices choices--list">
            {question.options.map((option, i) => (
              <button
                key={option}
                className={optionClass(i)}
                disabled={picked !== undefined}
                onClick={() => pick(i)}
              >
                {option}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            {picked !== undefined && (
              <>
                <b>{picked === question.answer ? 'Correct.' : 'Not this one.'}</b>{' '}
                {question.explanation}
              </>
            )}
          </p>
          {picked !== undefined && (
            <button
              className="primary game-next"
              onClick={() => {
                setIndex(index + 1);
                setPicked(undefined);
              }}
            >
              {index + 1 === deck.length ? 'See my score' : 'Next question'}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="game-prompt">
            {score} of {deck.length}
          </p>
          <p>
            {score === deck.length
              ? 'Full marks.'
              : `${plural(deck.length - score, 'question')} to look at again. The quiz page remembers them for you.`}
          </p>
          <button
            className="primary game-next"
            onClick={() => open(filter === MISTAKES ? ALL : filter)}
          >
            Start again
          </button>
        </>
      )}
    </div>
  );
}
