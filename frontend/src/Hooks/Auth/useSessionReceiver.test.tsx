import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EFOOD_ORIGIN, READY_MESSAGE } from "../../utils/bookmarklet";
import { useSessionReceiver } from "./useSessionReceiver";

const SID = "6dd30170-c811-4703-a440-369240000000";

function Probe({ onSessionId }: { onSessionId: (id: string) => void }) {
  useSessionReceiver(onSessionId);
  return null;
}
const message = (origin: string, source: Window | null, data: unknown) =>
  window.dispatchEvent(new MessageEvent("message", { origin, source, data }));

describe("session handed over by the e-food bookmarklet", () => {
  let efood: Window;
  beforeEach(() => {
    vi.useFakeTimers();
    const frame = document.createElement("iframe");
    document.body.append(frame);
    efood = frame.contentWindow!;
    vi.spyOn(efood, "postMessage").mockImplementation(() => undefined);
    Object.defineProperty(window, "opener", { value: efood, configurable: true });
    window.location.hash = "#receive";
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    Object.defineProperty(window, "opener", { value: null, configurable: true });
    window.location.hash = "";
  });

  it("tells the e-food page it is ready, then logs in with its session once", () => {
    const onSessionId = vi.fn();
    render(<Probe onSessionId={onSessionId} />);
    vi.advanceTimersByTime(400);
    expect(efood.postMessage).toHaveBeenCalledWith(READY_MESSAGE, EFOOD_ORIGIN);

    message(EFOOD_ORIGIN, efood, { efoodAnalyticsSessionId: SID });
    message(EFOOD_ORIGIN, efood, { efoodAnalyticsSessionId: SID });
    expect(onSessionId).toHaveBeenCalledTimes(1);
    expect(onSessionId).toHaveBeenCalledWith(SID);
    expect(window.location.hash).toBe("");
  });

  it("ignores other origins, other windows and values that are not a session ID", () => {
    const onSessionId = vi.fn();
    render(<Probe onSessionId={onSessionId} />);
    message("https://evil.example", efood, { efoodAnalyticsSessionId: SID });
    message(EFOOD_ORIGIN, window, { efoodAnalyticsSessionId: SID });
    message(EFOOD_ORIGIN, efood, { efoodAnalyticsSessionId: "<script>" });
    message(EFOOD_ORIGIN, efood, null);
    expect(onSessionId).not.toHaveBeenCalled();
  });

  it("does not listen when the page was not opened by the bookmarklet", () => {
    window.location.hash = "";
    const onSessionId = vi.fn();
    render(<Probe onSessionId={onSessionId} />);
    vi.advanceTimersByTime(1000);
    message(EFOOD_ORIGIN, efood, { efoodAnalyticsSessionId: SID });
    expect(efood.postMessage).not.toHaveBeenCalled();
    expect(onSessionId).not.toHaveBeenCalled();
  });
});
