"use client";

import { useRef, useEffect, useMemo } from "react";

export interface DebouncedState<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel: () => void;
  flush: () => void;
  isPending: () => boolean;
}

export function useDebounceCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay = 500,
): DebouncedState<T> {
  const callbackRef = useRef<T>(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastArgsRef = useRef<Parameters<T> | null>(null);

  // Always keep the latest callback without resetting the debounce timer
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Clean up pending timer when the component unmounts
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return useMemo(() => {
    const cancel = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      lastArgsRef.current = null;
    };

    const flush = () => {
      if (timerRef.current && lastArgsRef.current) {
        const args = lastArgsRef.current;
        cancel();
        callbackRef.current(...args);
      }
    };

    const isPending = () => timerRef.current !== null;

    const debounced = (...args: Parameters<T>) => {
      lastArgsRef.current = args;
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        lastArgsRef.current = null;
        callbackRef.current(...args);
      }, delay);
    };

    debounced.cancel = cancel;
    debounced.flush = flush;
    debounced.isPending = isPending;

    return debounced;
  }, [delay]);
}
