import { useEffect, useState } from 'react';
import { useDebouncedValue } from './use-debounced-value';

interface Options {
  value: string;
  onCommit: (value: string) => void;
  delayMs?: number;
}

export function useDebouncedSearch({ value, onCommit, delayMs }: Options) {
  const [input, setInput] = useState(value);
  const debounced = useDebouncedValue(input, delayMs);

  useEffect(() => {
    if (debounced !== value) {
      onCommit(debounced);
    }
  }, [debounced, value, onCommit]);

  return { input, setInput };
}
