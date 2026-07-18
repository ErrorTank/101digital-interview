import { useEffect, useMemo } from 'react';
import {
  useSearchParamsState,
  type ParamValue,
} from './use-search-params-state';

export function useSyncParamsToUrl(state: Record<string, ParamValue>) {
  const { setParams } = useSearchParamsState({ resetPageOnChange: false });

  const serialized = useMemo(
    () =>
      JSON.stringify(
        Object.fromEntries(
          Object.keys(state).map((key) => [key, state[key] ?? null]),
        ),
      ),
    [state],
  );

  useEffect(() => {
    setParams(JSON.parse(serialized) as Record<string, ParamValue>);
  }, [serialized, setParams]);
}
