import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { downloadAttachment } = vi.hoisted(() => ({
  downloadAttachment: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@allurereport/web-commons", () => ({ downloadAttachment }));

vi.mock("@allurereport/web-components", () => ({
  Button: ({ onClick, text }: { onClick?: (event: MouseEvent) => void; text?: string }) => (
    <button aria-label={"Download Playwright trace"} onClick={onClick}>
      {text}
    </button>
  ),
  Text: ({ children }: { children: unknown }) => <div>{children}</div>,
  allureIcons: { lineGeneralDownloadCloud: "lineGeneralDownloadCloud" },
}));

beforeEach(async () => {
  vi.clearAllMocks();
  await epic("coverage");
  await feature("ui-components");
  await story("PwTraceFallback");
  await label("coverage", "ui-components");
});

describe("components > TestResult > PwTraceFallback", () => {
  it("downloads the trace and explains how to open it without the viewer handoff", async () => {
    const { PwTraceFallback } = await import("@/components/TestResult/TrPwTraces/PwTraceFallback");

    render(
      <PwTraceFallback
        link={{
          id: "trace-id",
          ext: ".zip",
          name: "playwright trace",
          contentType: "application/vnd.allure.playwright-trace",
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Download Playwright trace" }));

    await waitFor(() => {
      expect(downloadAttachment).toHaveBeenCalledWith("trace-id", ".zip", "application/vnd.allure.playwright-trace");
    });
    expect(screen.getByRole("link", { name: "trace.playwright.dev" })).toHaveAttribute(
      "href",
      "https://trace.playwright.dev/",
    );
    expect(screen.getByText(/If the viewer is empty/)).toBeTruthy();
  });
});
