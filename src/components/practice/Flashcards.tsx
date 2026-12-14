import { useState } from 'react';
import { Row, Select } from '@/components/ui/controls';
import { createRandom, shuffle } from '@/lib/random';

export interface Flashcard {
  id: string;
  lesson: string;
  question: string;
  answer: string;
}

interface Props {
  cards: Flashcard[];
  lessons: { id: string; title: string }[];
}

export default function Flashcards({ cards, lessons }: Props) {
  const [lesson, setLesson] = useState('all');
  const [deck, setDeck] = useState(cards);
  const [index, setIndex] = useState(0);
  const [isFlipped, setFlipped] = useState(false);
  const card = deck[index];

  const show = (nextDeck: Flashcard[], nextIndex: number) => {
    setDeck(nextDeck);
    setIndex((nextIndex + nextDeck.length) % nextDeck.length);
    setFlipped(false);
  };

  return (
    <>
      <Row>
        <Select
          label="Lesson"
          value={lesson}
          onChange={(next) => {
            setLesson(next);
            show(next === 'all' ? cards : cards.filter((c) => c.lesson === next), 0);
          }}
          options={[
            { value: 'all', label: 'All lessons' },
            ...lessons.map((l) => ({ value: l.id, label: l.title })),
          ]}
        />
        <button
          onClick={() => show(shuffle(deck, createRandom(Math.floor(Math.random() * 1e9) + 1)), 0)}
        >
          Shuffle
        </button>
      </Row>
      <button className="flashcard" aria-live="polite" onClick={() => setFlipped(!isFlipped)}>
        <small>
          Card {index + 1} of {deck.length}.{' '}
          {isFlipped ? 'Answer' : 'Say your answer, then select the card'}
        </small>
        <span className={isFlipped ? 'flashcard-answer' : 'display flashcard-question'}>
          {isFlipped ? card.answer : card.question}
        </span>
      </button>
      <Row>
        <button onClick={() => show(deck, index - 1)}>Previous</button>
        <button className="primary" onClick={() => show(deck, index + 1)}>
          Next card
        </button>
      </Row>
    </>
  );
}
