import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Tokkae } from '@/components/Tokkae';
import { useStored } from '@/hooks/useStored';
import { plural } from '@/lib/format';
import { createRandom, type Random } from '@/lib/random';
import { GameArt } from './GameArt';
import { GAMES, gameColor, starsFor, type GameId } from './gameInfo';
import { Stars } from './Stars';

interface GameProps<Level> {
  id: GameId;
  makeLevel: (random: Random, round: number) => Level;
  /** Draws one round. Call `onFinish` once, with whether the player earned the point. */
  children: (level: Level, onFinish: (won: boolean) => void) => ReactNode;
}

interface Progress<Level> {
  level: Level;
  /** One entry for each finished round. */
  results: boolean[];
  round: number;
  missed: Level[];
  /** The levels to repeat, when the player practises their mistakes. */
  replay?: Level[];
}

function verdict(stars: number) {
  if (stars === 3) return 'Perfect. You could teach this one to a friend.';
  if (stars) return 'Nice work. One more go for three stars?';
  return 'Good practice. Read the lesson once more, then try again.';
}

const currentStreak = (results: readonly boolean[]) =>
  results.length - 1 - results.lastIndexOf(false);

const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37 + 8) % 100}%`,
  background: ['var(--yellow)', 'var(--coral)', 'var(--pink)', 'var(--mint)', 'var(--blue)'][i % 5],
  animationDelay: `${(i % 6) * 0.06}s`,
}));

const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {CONFETTI.map((style) => (
      <i key={style.left} style={style} />
    ))}
  </div>
);

/** The shell every mini game shares: start screen, rounds, streak, stars and replay. */
export function Game<Level>({ id, makeLevel, children }: GameProps<Level>) {
  const { title, rules, rounds: fullLength } = GAMES[id];
  const shell = useRef<HTMLDivElement>(null);
  const random = useRef<Random>(undefined);
  const [progress, setProgress] = useState<Progress<Level>>();
  const [best, setBest] = useStored(`best-${id}`, 0);

  const rounds = progress?.replay?.length ?? fullLength;
  const round = progress?.round ?? 0;
  const results = progress?.results ?? [];
  const score = results.filter(Boolean).length;
  const isAnswered = results.length > round;
  const isOver = round === rounds;
  const streak = currentStreak(results);

  // On a phone the next round could start above the screen.
  useEffect(() => {
    if (progress && shell.current!.getBoundingClientRect().top < 0) {
      shell.current!.scrollIntoView({ block: 'start' });
    }
  }, [round]);

  const start = (replay?: Level[]) => {
    random.current = createRandom(Math.floor(Math.random() * 1e9) + 1);
    const level = replay ? replay[0] : makeLevel(random.current, 0);
    setProgress({ level, results: [], round: 0, missed: [], replay });
  };

  const finish = (won: boolean) => {
    if (!progress || isAnswered) return;
    setProgress({
      ...progress,
      results: [...results, won],
      missed: won ? progress.missed : [...progress.missed, progress.level],
    });
    const newScore = score + (won ? 1 : 0);
    if (!progress.replay && newScore > best) setBest(newScore);
  };

  const next = () => {
    if (!progress) return;
    const upcoming = round + 1;
    let level = progress.level;
    if (upcoming < rounds) {
      level = progress.replay ? progress.replay[upcoming] : makeLevel(random.current!, upcoming);
    }
    setProgress({ ...progress, round: upcoming, level });
  };

  const stars = starsFor(score, rounds);
  const missed = progress?.missed ?? [];

  return (
    <div ref={shell} className="game" style={{ '--card': gameColor(id) } as CSSProperties}>
      <div className="game-head">
        <h3>{title}</h3>
        {progress && !isOver ? (
          <span>{streak >= 2 ? `${streak} in a row!` : `Score ${score}`}</span>
        ) : (
          <Stars count={starsFor(best, fullLength)} />
        )}
        {progress && !isOver && (
          <ol className="pips" aria-label={`Round ${round + 1} of ${rounds}`}>
            {Array.from({ length: rounds }, (_, i) => {
              if (i < results.length) return <li key={i} className={results[i] ? 'won' : 'lost'} />;
              return <li key={i} className={i === round ? 'now' : undefined} />;
            })}
          </ol>
        )}
      </div>

      <div className="game-body">
        {!progress && (
          <div className="game-message">
            <GameArt id={id} />
            <div>
              <p>{rules}</p>
              <button className="primary big" onClick={() => start()}>
                Play {plural(fullLength, 'round')}
              </button>
            </div>
          </div>
        )}

        {progress && !isOver && (
          <>
            {results[round] && <Confetti />}
            <div key={`${round}-${progress.replay ? 'replay' : ''}`} className="game-round">
              {children(progress.level, finish)}
            </div>
            {isAnswered && (
              <button className="primary big" autoFocus onClick={next}>
                {round + 1 === rounds ? 'See my score' : 'Next round'}
              </button>
            )}
          </>
        )}

        {isOver && (
          <div className="game-message">
            {stars === 3 && <Confetti />}
            <Tokkae className="game-mascot" mood={stars ? 'cheer' : 'think'} />
            <div>
              {!progress?.replay && <Stars count={stars} />}
              <p className="display">
                {score} of {rounds}
              </p>
              <p>
                {progress?.replay
                  ? 'That was practice, so your best score stays the same.'
                  : `${verdict(stars)} Your best is ${best}.`}
              </p>
              <div className="row">
                {missed.length > 0 && (
                  <button className="primary big" onClick={() => start(missed)}>
                    Retry the {missed.length} I missed
                  </button>
                )}
                <button className={missed.length ? 'big' : 'primary big'} onClick={() => start()}>
                  Play again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
