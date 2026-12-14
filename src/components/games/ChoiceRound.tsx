import { useState, type ReactNode } from 'react';
import { Feedback } from './Feedback';

export interface Choice {
  prompt: string;
  options: readonly string[];
  answer: number;
  why: string;
}

interface Props extends Choice {
  /** Shown above the buttons. */
  children?: ReactNode;
  /** Shown once the question is answered. */
  reveal?: ReactNode;
  icon?: (option: string) => ReactNode;
  onFinish: (won: boolean) => void;
}

/** One question with several buttons, an answer and the reason for it. */
export function ChoiceRound({
  prompt,
  options,
  answer,
  why,
  children,
  reveal,
  icon,
  onFinish,
}: Props) {
  const [picked, setPicked] = useState<number>();
  const isAnswered = picked !== undefined;

  const className = (i: number) => {
    if (!isAnswered) return undefined;
    if (i === answer) return 'is-right';
    return i === picked ? 'is-wrong' : undefined;
  };

  return (
    <>
      <p className="game-prompt">{prompt}</p>
      {children}
      <div className="choices">
        {options.map((option, i) => (
          <button
            key={option}
            className={className(i)}
            disabled={isAnswered}
            onClick={() => {
              setPicked(i);
              onFinish(i === answer);
            }}
          >
            {icon?.(option)}
            {option}
          </button>
        ))}
      </div>
      {isAnswered && reveal}
      <Feedback won={isAnswered ? picked === answer : undefined}>
        <b>{picked === answer ? 'Correct.' : `It is “${options[answer]}”.`}</b> {why}
      </Feedback>
    </>
  );
}
