import { useCallback, useEffect, useRef, useState } from "react";

export const useAsync = (asyncFn, deps = [], options = {}) => {
  const { immediate = true, initialData = null } = options;

  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(immediate));

  const mounted = useRef(true);
  const controllerRef = useRef(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      controllerRef.current?.abort();
    };
  }, []);

  const execute = useCallback(async (...args) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    try {
      const result = await asyncFn(controller.signal, ...args);
      if (mounted.current && !controller.signal.aborted) {
        setData(result);
        setError(null);
      }
      return result;
    } catch (caught) {
      if (mounted.current && !controller.signal.aborted) {
        setError(caught);
      }
      throw caught;
    } finally {
      if (mounted.current && !controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, deps);

  useEffect(() => {
    if (!immediate) return;
    execute().catch(() => {
    });
  }, deps);

  const reset = useCallback(() => {
    setData(initialData);
    setError(null);
    setIsLoading(false);
  }, [initialData]);

  return { data, error, isLoading, execute, reset, setData };
};

export default useAsync;
