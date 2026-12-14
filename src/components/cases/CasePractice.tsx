import { useState } from 'react';
import { Tokkae } from '@/components/Tokkae';
import { useStored } from '@/hooks/useStored';
import { CaseChart } from './CaseChart';
import type { CaseStudy } from './types';

/** Read a case, write an answer, then mark it yourself against the points an examiner looks for. */
export function CasePractice({ study }: { study: CaseStudy }) {
  const [draft, setDraft] = useStored(`draft-${study.id}`, '');
  const [isRevealed, setRevealed] = useState(false);
  const [covered, setCovered] = useState<string[]>([]);

  const toggle = (point: string) =>
    setCovered(covered.includes(point) ? covered.filter((p) => p !== point) : [...covered, point]);

  return (
    <article className="panel case">
      <div>
        <h3>{study.title}</h3>
        <p>{study.scenario}</p>
        {study.chart && <CaseChart chart={study.chart} />}
      </div>
      <div>
        <label className="game-prompt" htmlFor={`answer-${study.id}`}>
          {study.question}
        </label>
        <textarea
          id={`answer-${study.id}`}
          rows={5}
          value={draft}
          placeholder="Write it like an exam answer, or say it aloud to a friend."
          onChange={(event) => setDraft(event.target.value)}
        />
        {!isRevealed ? (
          <button className="primary game-next" onClick={() => setRevealed(true)}>
            Mark my answer
          </button>
        ) : (
          <div className="callout">
            <p>
              <b>Did you mention these?</b> Tick each one honestly.
            </p>
            {study.points.map((point) => (
              <label key={point} className="check check--point">
                <input
                  type="checkbox"
                  checked={covered.includes(point)}
                  onChange={() => toggle(point)}
                />
                {point}
              </label>
            ))}
            <p className="case-score" aria-live="polite">
              <Tokkae
                className="case-mascot"
                mood={covered.length === study.points.length ? 'cheer' : 'think'}
              />
              <b>
                {covered.length} of {study.points.length} points.
              </b>
            </p>
            <details>
              <summary>Read a model answer</summary>
              <p>{study.answer}</p>
            </details>
          </div>
        )}
      </div>
    </article>
  );
}

export default function CaseList({ cases }: { cases: CaseStudy[] }) {
  return cases.map((study) => <CasePractice key={study.id} study={study} />);
}
