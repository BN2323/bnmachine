import { getCollection } from 'astro:content';

const BANDS = ['band--blue', 'band--coral', 'band--yellow', 'band--pink'];

/** Each lesson gets one colour, and a different one for its game. */
export const bandFor = (order: number) => BANDS[(order - 1) % BANDS.length];

export async function getLessons() {
  const lessons = await getCollection('lessons');
  return lessons.sort((a, b) => a.data.order - b.data.order);
}

export async function getLessonNames() {
  return (await getLessons()).map(({ id, data }) => ({ id, title: data.title }));
}

/** Sorts questions, cases or formulas by lesson, then by the number in their id. */
export async function inCourseOrder<T extends { id: string; data: { lesson: string } }>(
  entries: T[],
): Promise<T[]> {
  const order = (await getLessons()).map((lesson) => lesson.id);
  return entries.sort(
    (a, b) =>
      order.indexOf(a.data.lesson) - order.indexOf(b.data.lesson) ||
      a.id.localeCompare(b.id, 'en', { numeric: true }),
  );
}
