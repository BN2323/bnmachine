const COLORS = ['var(--yellow)', 'var(--coral)', 'var(--pink)', 'var(--mint)'];

export interface LessonName {
  id: string;
  title: string;
}

/** Each lesson keeps one colour, so cards are easy to recognise. */
export function lessonColor(lessons: readonly LessonName[], id: string): string {
  return COLORS[
    Math.max(
      0,
      lessons.findIndex((l) => l.id === id),
    ) % COLORS.length
  ];
}
