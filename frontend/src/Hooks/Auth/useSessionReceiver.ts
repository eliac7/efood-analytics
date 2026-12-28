import { useEffect, useRef } from "react";
import {
  EFOOD_ORIGIN,
  READY_MESSAGE,
  RECEIVE_HASH,
  SESSION_ID_PATTERN,
  SESSION_MESSAGE_KEY,
} from "../../utils/bookmarklet";

const WAIT_MS = 60_000;

/** Takes the session ID from the e-food page whose bookmarklet opened this window. */
export function useSessionReceiver(onSessionId: (id: string) => void) {
  const handler = useRef(onSessionId);
  useEffect(() => {
    handler.current = onSessionId;
  });

  useEffect(() => {
    const opener = window.opener as Window | null;
    if (window.location.hash !== RECEIVE_HASH || !opener) return;
    const stop = () => {
      clearInterval(ping);
      clearTimeout(timeout);
      window.removeEventListener("message", onMessage);
    };
    const onMessage = (event: MessageEvent) => {
      // Any page can post a message here; only e-food's own page, the one that opened us, is trusted.
      if (event.origin !== EFOOD_ORIGIN || event.source !== opener) return;
      const id: unknown = (event.data as Record<string, unknown> | null)?.[
        SESSION_MESSAGE_KEY
      ];
      if (typeof id !== "string" || !SESSION_ID_PATTERN.test(id)) return;
      stop();
      window.history.replaceState(null, "", window.location.pathname);
      handler.current(id);
    };
    window.addEventListener("message", onMessage);
    // The bookmarklet answers the first "ready" it hears, so it does not matter which side loads first.
    const ping = setInterval(
      () => opener.postMessage(READY_MESSAGE, EFOOD_ORIGIN),
      300,
    );
    const timeout = setTimeout(stop, WAIT_MS);
    return stop;
  }, []);
}
