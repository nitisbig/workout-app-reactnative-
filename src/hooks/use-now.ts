import { useCallback, useSyncExternalStore } from 'react';

/**
 * Current time, re-rendering every `periodMs`. The snapshot is quantized to
 * the period so it stays referentially stable between ticks (render-pure).
 */
export function useNow(periodMs = 1000): number {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const t = setInterval(onChange, periodMs);
      return () => clearInterval(t);
    },
    [periodMs],
  );
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / periodMs) * periodMs,
    () => 0,
  );
}
