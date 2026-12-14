import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bookmarkletHref, READY_MESSAGE } from "./bookmarklet";

const APP = "https://analytics.example";
const SID = "6dd30170-c811-4703-a440-369240000000";
const click = () =>
  new Function(decodeURIComponent(bookmarkletHref(APP).slice("javascript:".length)))();
const message = (origin: string, source: Window, data: unknown) =>
  window.dispatchEvent(new MessageEvent("message", { origin, source, data }));

describe("e-food bookmarklet", () => {
  let opened: Window;
  beforeEach(() => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    opened = frame.contentWindow!;
    vi.spyOn(opened, "postMessage").mockImplementation(() => undefined);
    vi.spyOn(window, "open").mockReturnValue(opened);
    vi.spyOn(window, "alert").mockImplementation(() => undefined);
  });
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("hands the session of the page only to the app window that asked for it", () => {
    const script = document.createElement("script");
    script.type = "application/json";
    script.textContent = `self.__next_f.push([1,"{\\"userLoggedIn\\":true,\\"userSid\\":\\"${SID}\\"}"])`;
    document.body.append(script);
    click();
    expect(window.open).toHaveBeenCalledWith(`${APP}/#receive`, "_blank");

    message("https://evil.example", opened, READY_MESSAGE);
    message(APP, window, READY_MESSAGE);
    expect(opened.postMessage).not.toHaveBeenCalled();

    message(APP, opened, READY_MESSAGE);
    message(APP, opened, READY_MESSAGE);
    expect(opened.postMessage).toHaveBeenCalledTimes(1);
    expect(opened.postMessage).toHaveBeenCalledWith({ efoodAnalyticsSessionId: SID }, APP);
  });

  it("opens nothing and explains what to do on a page without a session", () => {
    click();
    expect(window.open).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("e-food.gr"));
  });

  it("rejects malformed session IDs before opening the app", () => {
    const script = document.createElement("script");
    script.type = "application/json";
    script.textContent = `{"userSid":"${"a".repeat(36)}"}`;
    document.body.append(script);
    click();
    expect(window.open).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("έγκυρο ID"));
  });
});
