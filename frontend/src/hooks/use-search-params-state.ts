import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

export type ParamValue = string | number | undefined | null;

interface Options {
  resetPageOnChange?: boolean;
  pageParam?: string;
}

export function readInitialParams<T>(parse: (params: URLSearchParams) => T): T {
  const params = new URLSearchParams(window.location.search);
  return parse(params);
}

export function useSearchParamsState({
  resetPageOnChange = true,
  pageParam = 'page',
}: Options = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const setParams = useCallback(
    (next: Record<string, ParamValue>) => {
      setSearchParams(
        (current) => {
          const merged = new URLSearchParams(current);
          Object.entries(next).forEach(([key, value]) => {
            if (value === undefined || value === null || value === '') {
              merged.delete(key);
            } else {
              merged.set(key, String(value));
            }
          });
          if (resetPageOnChange && !(pageParam in next)) {
            merged.set(pageParam, '1');
          }
          return merged;
        },
        { replace: true },
      );
    },
    [setSearchParams, resetPageOnChange, pageParam],
  );

  return { searchParams, setParams };
}
