import { useCallback, useEffect, useState } from 'react';
import { load, save } from '@/lib/storage';

/** State kept in the visitor's browser. Starts from `initial` so server and client markup match. */
export function useStored<T>(key: string, initial: T): [T, (next: T) => void] {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    setValue((current) => load(key, current));
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      save(key, next);
    },
    [key],
  );
  return [value, update];
}
