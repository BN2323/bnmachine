interface Target {
  href: string;
  title: string;
}

interface Props {
  /** What the links lead to, such as "lesson" or "game". */
  noun: string;
  previous?: Target;
  next?: Target;
}

/** Two large buttons side by side: one back, one forward. */
export default function MoveLinks({ noun, previous, next }: Props) {
  return (
    <nav className="move-links" aria-label={`Previous and next ${noun}`}>
      {previous && (
        <a className="button" href={previous.href}>
          <span className="move-arrow" aria-hidden="true">
            ←
          </span>
          <span>
            <small>Previous {noun}</small>
            {previous.title}
          </span>
        </a>
      )}
      {next && (
        <a className="button primary move-next" href={next.href}>
          <span>
            <small>Next {noun}</small>
            {next.title}
          </span>
          <span className="move-arrow" aria-hidden="true">
            →
          </span>
        </a>
      )}
    </nav>
  );
}
