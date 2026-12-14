import { useState, type CSSProperties } from 'react';
import { Tokkae } from '@/components/Tokkae';
import { Row, Select } from '@/components/ui/controls';
import { useStored } from '@/hooks/useStored';
import { plural } from '@/lib/format';
import { lessonColor, type LessonName } from './lessonColor';
import { ProgressBar } from './ProgressBar';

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
  lessons: LessonName[];
  /** Show the lesson menu and the "retry mistakes" button. */
  hasMenu?: boolean;
}

const ALL = 'all';
const MISTAKES = 'mistakes';
const LETTERS = 'ABCDEF';

export default function Quiz({ questions, lessons, hasMenu = false }: Props) {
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
    const isCorrect = option === question.answer;
    setPicked(option);
    if (isCorrect) setScore(score + 1);
    const others = mistakes.filter((id) => id !== question.id);
    setMistakes(isCorrect ? others : [...others, question.id]);
  };

  const isAnswered = picked !== undefined;
  const isRight = isAnswered && picked === question?.answer;

  const optionState = (i: number) => {
    if (!isAnswered) return { mark: LETTERS[i] };
    if (i === question.answer) return { mark: '✓', className: 'is-right' };
    return i === picked ? { mark: '✕', className: 'is-wrong' } : { mark: LETTERS[i] };
  };

  return (
    <div className={`quiz ${hasMenu ? 'quiz--page' : ''}`}>
      {hasMenu && (
        <div className="practice-bar">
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
        <div
          className="quiz-card"
          style={{ '--card': lessonColor(lessons, question.lesson) } as CSSProperties}
        >
          <header>
            <div className="quiz-status">
              <span>{lessons.find((l) => l.id === question.lesson)?.title}</span>
              <span>
                {index + 1} of {deck.length}, score {score}
              </span>
            </div>
            <ProgressBar
              value={index + (isAnswered ? 1 : 0)}
              total={deck.length}
              label="Questions answered"
            />
            <p className="display">{question.question}</p>
          </header>
          <div className="quiz-options">
            {question.options.map((option, i) => {
              const { mark, className } = optionState(i);
              return (
                <button
                  key={option}
                  className={className}
                  disabled={isAnswered}
                  onClick={() => pick(i)}
                >
                  <i aria-hidden>{mark}</i>
                  {option}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {isAnswered && (
              <div className={`quiz-feedback ${isRight ? 'is-right' : ''}`}>
                <Tokkae headOnly mood={isRight ? 'cheer' : 'think'} />
                <p>
                  <b>
                    {isRight ? 'Correct!' : `The answer is “${question.options[question.answer]}”.`}
                  </b>{' '}
                  {question.explanation}
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    setIndex(index + 1);
                    setPicked(undefined);
                  }}
                >
                  {index + 1 === deck.length ? 'See my score' : 'Next question'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="quiz-card practice-result">
          <Tokkae mood={score === deck.length ? 'cheer' : 'hello'} />
          <div>
            <p className="display">
              {score} of {deck.length}
            </p>
            <p>
              {score === deck.length
                ? 'Full marks. Now explain one of these answers to a friend.'
                : `${plural(deck.length - score, 'question')} to look at again. The quiz page remembers them for you.`}
            </p>
            <Row>
              <button className="primary" onClick={() => open(filter === MISTAKES ? ALL : filter)}>
                Start again
              </button>
            </Row>
          </div>
        </div>
      )}
    </div>
  );
}
