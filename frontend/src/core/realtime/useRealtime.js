import { useContext, useEffect, useRef } from "react";
import { RealtimeContext } from "./RealtimeProvider.jsx";

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error("useRealtime must be used inside a <RealtimeProvider>.");
  }
  return context;
};

export const useRealtimeEvent = (event, handler) => {
  const { subscribe } = useRealtime();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!event) return undefined;
    return subscribe(event, (payload) => handlerRef.current?.(payload));
  }, [event, subscribe]);
};

export default useRealtime;
