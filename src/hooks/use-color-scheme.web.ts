import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

const emptySubscribe = () => () => {};

/**
 * To support static rendering on web, report 'light' for the server
 * snapshot and the real scheme once hydrated on the client.
 */
export function useColorScheme() {
  const scheme = useRNColorScheme();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  return hydrated ? scheme : 'light';
}
