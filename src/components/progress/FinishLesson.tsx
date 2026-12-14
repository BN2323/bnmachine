import { Tokkae } from '@/components/Tokkae';
import MoveLinks from '@/components/ui/MoveLinks';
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
        <MoveLinks
          noun="lesson"
          previous={previous && { href: `/lessons/${previous.id}/`, title: previous.title }}
          next={next && { href: `/lessons/${next.id}/`, title: next.title }}
        />
        <p className="finish-more">
          {!next && (
            <a className="button primary big" href="/cases/">
              All lessons done. Practise exam cases
            </a>
          )}
          <a href="/">See all lessons</a>
        </p>
      </div>
    </div>
  );
}
