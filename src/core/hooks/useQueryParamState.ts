import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

export interface QueryParamStateOptions {
  defaultValue?: string;
  replace?: boolean;
}

export function useQueryParamState(
  key: string,
  options: QueryParamStateOptions = {},
): [string, (value: string | null) => void] {
  const { defaultValue = "", replace = false } = options;
  const [searchParams, setSearchParams] = useSearchParams();
  const value = searchParams.get(key) ?? defaultValue;

  const setValue = useCallback(
    (next: string | null) => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          if (next === null || next === "" || next === defaultValue) {
            params.delete(key);
          } else {
            params.set(key, next);
          }
          return params;
        },
        { replace },
      );
    },
    [key, defaultValue, replace, setSearchParams],
  );

  return [value, setValue];
}
