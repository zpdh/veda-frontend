import { createContext, useContext } from "react";

export type RoutePrefetchMap = Record<string, () => void>;

export const RoutePrefetchContext = createContext<RoutePrefetchMap>({});

export function usePrefetchRoute(): (path: string) => void {
  const map = useContext(RoutePrefetchContext);
  return (path: string) => {
    map[path]?.();
  };
}
