import { useEffect, useState, type CSSProperties } from 'react';
import { load } from '@/lib/storage';
import { GameArt } from './GameArt';
import { GAME_IDS, GAMES, gameColor, MAX_STARS, starsFor } from './gameInfo';
import { Stars } from './Stars';

/** Every game as a card, with the stars won so far. */
export default function GameMenu() {
  const [stars, setStars] = useState<number[]>(GAME_IDS.map(() => 0));

  useEffect(() => {
    setStars(GAME_IDS.map((id) => starsFor(load(`best-${id}`, 0), GAMES[id].rounds)));
  }, []);

  const total = stars.reduce((sum, count) => sum + count, 0);
  return (
    <>
      <p className="game-total">
        <b className="display">
          {total} of {GAME_IDS.length * MAX_STARS}
        </b>{' '}
        stars collected
      </p>
      <ul className="game-menu">
        {GAME_IDS.map((id, i) => (
          <li key={id}>
            <a href={`/games/${id}/`} style={{ '--card': gameColor(id) } as CSSProperties}>
              <GameArt id={id} />
              <span className="game-menu-text">
                <small>Lesson {i + 1}</small>
                <b className="display">{GAMES[id].title}</b>
                <span>{GAMES[id].goal}</span>
                <Stars count={stars[i]} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
