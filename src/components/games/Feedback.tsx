import type { ReactNode } from 'react';
import { Tokkae } from '@/components/Tokkae';

interface Props {
  /** Undefined until the round is over. */
  won?: boolean;
  children: ReactNode;
}

/** Tokkae says whether the round was won, and why. */
export function Feedback({ won, children }: Props) {
  return (
    <div aria-live="polite">
      {won !== undefined && (
        <div className={`game-feedback ${won ? 'is-won' : ''}`}>
          <Tokkae mood={won ? 'cheer' : 'think'} />
          <p>{children}</p>
        </div>
      )}
    </div>
  );
}
