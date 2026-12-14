import { useRef, useState, type ReactNode } from 'react';
import { Tokkae } from '@/components/Tokkae';
import { useStored } from '@/hooks/useStored';
import { createRandom, type Random } from '@/lib/random';

interface GameProps<Level> {
  id: string;
  title: string;
  /** What to do, in one or two sentences. */
  rules: string;
  rounds: number;
  makeLevel: (random: Random, round: number) => Level;
  /** Draws one round. Call `onFinish` once, with whether the player earned the point. */
  children: (level: Level, onFinish: (won: boolean) => void) => ReactNode;
}

interface Progress<Level> {
  round: number;
  score: number;
  level: Level;
  finished: boolean;
}

function verdict(share: number) {
  if (share === 1) return 'Perfect. You could teach this one to a friend.';
  if (share >= 0.6) return 'Nice work. One more go for full marks?';
  return 'Good practice. Read the notes above once more, then try again.';
}

/** The shell every mini game shares: start screen, rounds, score, best score and result. */
export function Game<Level>({ id, title, rules, rounds, makeLevel, children }: GameProps<Level>) {
  const random = useRef<Random>(undefined);
  const [progress, setProgress] = useState<Progress<Level>>();
  const [best, setBest] = useStored(`best-${id}`, 0);
  const isOver = progress?.round === rounds;

  const start = () => {
    random.current = createRandom(Math.floor(Math.random() * 1e9) + 1);
    setProgress({ round: 0, score: 0, level: makeLevel(random.current, 0), finished: false });
  };

  const finish = (won: boolean) => {
    if (!progress || progress.finished) return;
    const score = progress.score + (won ? 1 : 0);
    setProgress({ ...progress, score, finished: true });
    if (score > best) setBest(score);
  };

  const next = () => {
    if (!progress) return;
    const round = progress.round + 1;
    const level = round < rounds ? makeLevel(random.current!, round) : progress.level;
    setProgress({ ...progress, round, level, finished: false });
  };

  return (
    <div className="panel game">
      <div className="game-head">
        <h3>{title}</h3>
        <span>
          {progress && !isOver && `Round ${progress.round + 1} of ${rounds}. `}
          {progress && `Score ${progress.score}. `}
          Best {best} of {rounds}
        </span>
      </div>

      {!progress && (
        <div className="game-message">
          <Tokkae className="game-mascot" />
          <div>
            <p>{rules}</p>
            <button className="primary" onClick={start}>
              Play
            </button>
          </div>
        </div>
      )}

      {progress && !isOver && (
        <>
          <div key={progress.round} className="game-round">
            {children(progress.level, finish)}
          </div>
          {progress.finished && (
            <button className="primary game-next" autoFocus onClick={next}>
              {progress.round + 1 === rounds ? 'See my score' : 'Next round'}
            </button>
          )}
        </>
      )}

      {progress && isOver && (
        <div className="game-message">
          <Tokkae
            className="game-mascot"
            mood={progress.score / rounds >= 0.6 ? 'cheer' : 'think'}
          />
          <div>
            <p className="game-prompt">
              {progress.score} of {rounds}
            </p>
            <p>{verdict(progress.score / rounds)}</p>
            <button className="primary" onClick={start}>
              Play again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
