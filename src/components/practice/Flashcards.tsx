import { useState, type CSSProperties } from 'react';
import { Tokkae } from '@/components/Tokkae';
import { Row, Select } from '@/components/ui/controls';
import { plural } from '@/lib/format';
import { createRandom, shuffle } from '@/lib/random';
import { lessonColor, type LessonName } from './lessonColor';
import { ProgressBar } from './ProgressBar';

export interface Flashcard {
  id: string;
  lesson: string;
  question: string;
  answer: string;
}

interface Props {
  cards: Flashcard[];
  lessons: LessonName[];
}

const ALL = 'all';
/** How many other cards come before a forgotten card returns. */
const RETURN_AFTER = 3;

/** Cards you know leave the pile. Forgotten cards come back after a few others. */
export default function Flashcards({ cards, lessons }: Props) {
  const [lesson, setLesson] = useState(ALL);
  const [pile, setPile] = useState(cards);
  const [isFlipped, setFlipped] = useState(false);
  const [forgotten, setForgotten] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const total = lesson === ALL ? cards.length : cards.filter((c) => c.lesson === lesson).length;
  const known = total - pile.length;
  const card = pile[0];

  const show = (next: Flashcard[]) => {
    setPile(next);
    setFlipped(false);
  };
  const open = (next: string) => {
    setLesson(next);
    setForgotten([]);
    setNote('');
    show(next === ALL ? cards : cards.filter((c) => c.lesson === next));
  };
  const keep = () => {
    const others = pile.slice(1);
    const wait = Math.min(RETURN_AFTER, others.length);
    show([...others.slice(0, wait), card, ...others.slice(wait)]);
    setForgotten([...forgotten, card.id]);
    setNote(
      wait
        ? `No problem. That card comes back after ${plural(wait, 'card')}.`
        : 'Last one. Try again.',
    );
  };
  const remove = () => {
    show(pile.slice(1));
    setNote(`Well done. Card removed, ${pile.length - 1} left.`);
  };
  const shufflePile = () => show(shuffle(pile, createRandom(Math.floor(Math.random() * 1e9) + 1)));

  return (
    <div className="flashcards">
      <div className="practice-bar">
        <Select
          label="Lesson"
          value={lesson}
          onChange={open}
          options={[
            { value: ALL, label: 'All lessons' },
            ...lessons.map((l) => ({ value: l.id, label: l.title })),
          ]}
        />
        <button onClick={shufflePile} disabled={pile.length < 2}>
          Shuffle
        </button>
        <span>
          <b>{known}</b> of {total} known
        </span>
      </div>
      <ProgressBar value={known} total={total} label="Cards you know" />

      {card ? (
        <>
          <div
            className={`flashcard-stack ${pile.length > 1 ? 'has-more' : ''}`}
            style={{ '--card': lessonColor(lessons, card.lesson) } as CSSProperties}
          >
            <Tokkae headOnly className="flashcard-peek" mood={isFlipped ? 'cheer' : 'think'} />
            <button className="flashcard" onClick={() => setFlipped(!isFlipped)}>
              <span key={card.id} className={`flashcard-inner ${isFlipped ? 'is-flipped' : ''}`}>
                <span className="flashcard-face" aria-hidden={isFlipped}>
                  <small>
                    {lessons.find((l) => l.id === card.lesson)?.title}
                    {forgotten.includes(card.id) && '. You forgot this one, try again'}
                  </small>
                  <span className="display flashcard-question">{card.question}</span>
                  <small>Say your answer, then flip the card</small>
                </span>
                <span className="flashcard-face flashcard-back" aria-hidden={!isFlipped}>
                  <small>Answer</small>
                  <span className="flashcard-answer">{card.answer}</span>
                  <small>How did you do?</small>
                </span>
              </span>
            </button>
          </div>
          <div className="flashcard-actions">
            {isFlipped ? (
              <>
                <button className="again" onClick={keep}>
                  <span>
                    I forgot
                    <small>Ask me again soon</small>
                  </span>
                </button>
                <button className="knew" onClick={remove}>
                  <span>
                    I knew it
                    <small>Remove this card</small>
                  </span>
                </button>
              </>
            ) : (
              <button className="primary" onClick={() => setFlipped(true)}>
                Flip the card
              </button>
            )}
          </div>
          <p className="flashcard-note" aria-live="polite">
            {note}
          </p>
        </>
      ) : (
        <div className="panel practice-result">
          <Tokkae mood="cheer" />
          <div>
            <p className="display">You know all {total}</p>
            <p>The pile is empty. Try the quiz next, or start this pile again.</p>
            <Row>
              <a className="button primary" href="/quiz/">
                Take the quiz
              </a>
              <button onClick={() => open(lesson)}>Start again</button>
            </Row>
          </div>
        </div>
      )}
    </div>
  );
}
