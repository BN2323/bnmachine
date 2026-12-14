import { useStored } from '@/hooks/useStored';
import { plural } from '@/lib/format';

export interface PathLesson {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  priority: boolean;
  band: string;
}

/** The ordered list of lessons, with one clear button for whatever comes next. */
export default function LessonPath({ lessons }: { lessons: PathLesson[] }) {
  const [done] = useStored<string[]>('done-lessons', []);
  const remaining = lessons.filter((l) => !done.includes(l.id));
  const next = remaining[0];
  const minutes = remaining.reduce((total, l) => total + l.minutes, 0);

  return (
    <>
      <div className="wrap path-next">
        <p>
          <b>
            {done.length} of {lessons.length} lessons finished.
          </b>{' '}
          {next
            ? `About ${plural(minutes, 'minute')} left.`
            : 'Now test yourself with the cases and the quiz.'}
        </p>
        <a className="button primary" href={next ? `/lessons/${next.id}/` : '/cases/'}>
          {next
            ? `${done.length ? 'Continue' : 'Start'} with ${next.title.toLowerCase()}`
            : 'Practise exam cases'}
        </a>
      </div>
      <ol className="lesson-list">
        {lessons.map((lesson, i) => (
          <li key={lesson.id}>
            <a className={lesson.band} href={`/lessons/${lesson.id}/`}>
              <span className="display">
                {i + 1}. {lesson.title}
              </span>
              <span>{lesson.summary}</span>
              <small>
                {done.includes(lesson.id) ? 'Finished' : `${lesson.minutes} minutes`}
                {lesson.priority && '. Many exam calculations'}
              </small>
            </a>
          </li>
        ))}
      </ol>
    </>
  );
}
