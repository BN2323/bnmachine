import { useState, type ReactNode } from 'react';

export interface Choice {
  prompt: string;
  options: readonly string[];
  answer: number;
  why: string;
}

interface Props extends Choice {
  children?: ReactNode;
  onFinish: (won: boolean) => void;
}

/** One question with several buttons, an answer and the reason for it. */
export function ChoiceRound({ prompt, options, answer, why, children, onFinish }: Props) {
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
            {option}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {isAnswered && (
          <>
            <b>{picked === answer ? 'Correct.' : `It is “${options[answer]}”.`}</b> {why}
          </>
        )}
      </p>
    </>
  );
}
