import { epic, feature, label, story } from "allure-js-commons";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(async () => {
  await epic("coverage");
  await feature("ui-components");
  await story("openPwTraceInNewTab");
  await label("coverage", "ui-components");
});

describe("components > TestResult > openPlaywrightTraceInNewTab", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it("returns false when popup is blocked", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    vi.spyOn(window, "open").mockReturnValue(null);

    const result = openPlaywrightTraceInNewTab(new Blob(["trace"]));

    expect(result).toBe(false);
  });

  it("sends once after cross-origin navigation and stops the fallback", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    const postMessage = vi.fn();
    let navigatedCrossOrigin = false;
    const location = {
      get href() {
        if (navigatedCrossOrigin) {
          throw new DOMException("Blocked a frame with origin", "SecurityError");
        }
        return "about:blank";
      },
      set href(_value: string) {},
    };
    const popup = {
      postMessage,
      location,
      focus: vi.fn(),
      closed: false,
    } as unknown as Window;
    vi.spyOn(window, "open").mockReturnValue(popup);

    const result = openPlaywrightTraceInNewTab(new Blob(["trace"]));

    expect(result).toBe(true);
    expect(postMessage).toHaveBeenCalledTimes(1);

    navigatedCrossOrigin = true;
    vi.advanceTimersByTime(400);
    expect(postMessage).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(30_000);
    expect(postMessage).toHaveBeenCalledTimes(2);
  });

  it("sends one bounded fallback when navigation cannot be detected", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    const postMessage = vi.fn();
    const popup = {
      postMessage,
      location: { href: "" },
      focus: vi.fn(),
      closed: false,
    } as unknown as Window;
    vi.spyOn(window, "open").mockReturnValue(popup);

    openPlaywrightTraceInNewTab(new Blob(["trace"]));
    vi.advanceTimersByTime(5_000);
    expect(postMessage).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(30_000);
    expect(postMessage).toHaveBeenCalledTimes(2);
  });

  it("does not send delayed messages after the popup closes", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    const postMessage = vi.fn();
    const popup = {
      postMessage,
      location: { href: "" },
      focus: vi.fn(),
      closed: false,
    } as unknown as Window & { closed: boolean };
    vi.spyOn(window, "open").mockReturnValue(popup);

    openPlaywrightTraceInNewTab(new Blob(["trace"]));
    expect(postMessage).toHaveBeenCalledTimes(1);

    popup.closed = true;
    vi.advanceTimersByTime(30_000);
    expect(postMessage).toHaveBeenCalledTimes(1);
  });
});
