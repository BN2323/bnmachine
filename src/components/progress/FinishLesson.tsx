import { Tokkae } from '@/components/Tokkae';
import { useStored } from '@/hooks/useStored';

interface Props {
  lesson: string;
  goals: string[];
  previous?: { id: string; title: string };
  next?: { id: string; title: string };
}

/** The end of a lesson: check the goals, tick it off and move on. */
export default function FinishLesson({ lesson, goals, previous, next }: Props) {
  const [done, setDone] = useStored<string[]>('done-lessons', []);
  const isDone = done.includes(lesson);

  return (
    <div className="finish">
      <Tokkae className="finish-mascot" mood={isDone ? 'cheer' : 'think'} />
      <div>
        <h2>Can you do these without looking?</h2>
        <ul>
          {goals.map((goal) => (
            <li key={goal}>{goal}</li>
          ))}
        </ul>
        <label className="check">
          <input
            type="checkbox"
            checked={isDone}
            onChange={() =>
              setDone(isDone ? done.filter((id) => id !== lesson) : [...done, lesson])
            }
          />
          Yes, this lesson is finished
        </label>
        <div className="row">
          <a className="button primary" href={next ? `/lessons/${next.id}/` : '/cases/'}>
            {next ? `Next lesson: ${next.title}` : 'All lessons done. Practise exam cases'}
          </a>
          {previous && (
            <a className="button" href={`/lessons/${previous.id}/`}>
              Previous: {previous.title}
            </a>
          )}
          <a className="button" href="/">
            All lessons
          </a>
        </div>
      </div>
    </div>
  );
}
