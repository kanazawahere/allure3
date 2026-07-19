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

  it("sends the embedded trace immediately and after a short delay", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    const postMessage = vi.fn();
    const popup = {
      postMessage,
      location: { href: "" },
      focus: vi.fn(),
      closed: false,
    } as unknown as Window;
    vi.spyOn(window, "open").mockReturnValue(popup);

    const result = openPlaywrightTraceInNewTab(new Blob(["trace"]));

    expect(result).toBe(true);
    expect(postMessage).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(300);
    expect(postMessage).toHaveBeenCalledTimes(2);
  });

  it("navigates directly to the hosted viewer with an encoded public attachment URL", async () => {
    const { openPlaywrightTraceInNewTab } = await import("@/components/TestResult/TrPwTraces/openPwTraceInNewTab");
    const popup = { focus: vi.fn() } as unknown as Window;
    const open = vi.spyOn(window, "open").mockReturnValue(popup);
    const attachmentUrl = new URL("https://reports.example/ci-report/data/attachments/trace.zip?attachment");

    const result = openPlaywrightTraceInNewTab(attachmentUrl);

    expect(result).toBe(true);
    expect(open).toHaveBeenCalledTimes(1);
    const [viewerUrl, target] = open.mock.calls[0];
    expect(target).toBe("_blank");
    const parsedViewerUrl = new URL(viewerUrl as string);
    expect(parsedViewerUrl.origin).toBe("https://trace.playwright.dev");
    expect(parsedViewerUrl.searchParams.get("trace")).toBe(attachmentUrl.toString());
    expect(parsedViewerUrl.toString()).toContain(
      "trace=https%3A%2F%2Freports.example%2Fci-report%2Fdata%2Fattachments%2Ftrace.zip%3Fattachment",
    );
    expect(popup.focus).toHaveBeenCalledTimes(1);
  });
});
