import { render, screen } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { attachmentFileUrl } = vi.hoisted(() => ({
  attachmentFileUrl: vi.fn(),
}));

vi.mock("@allurereport/web-commons", () => ({ attachmentFileUrl }));

beforeEach(async () => {
  vi.clearAllMocks();
  await epic("coverage");
  await feature("ui-components");
  await story("PwTraceViewer");
  await label("coverage", "ui-components");
});

const link = {
  id: "trace-id",
  ext: ".zip",
  name: "playwright trace",
  contentType: "application/vnd.allure.playwright-trace",
};

describe("components > TestResult > PwTraceViewer", () => {
  it("embeds a public trace URL into the self-hosted same-origin viewer", async () => {
    const attachmentUrl = new URL("https://reports.example/ci-report/data/attachments/trace-id.zip?attachment");
    attachmentFileUrl.mockReturnValue(attachmentUrl);
    const { PwTraceViewer } = await import("@/components/TestResult/TrPwTraces/PwTraceViewer");

    render(<PwTraceViewer link={link} />);

    const iframe = screen.getByTitle("Playwright trace: playwright trace.zip");
    const viewerUrl = new URL(iframe.getAttribute("src")!);
    expect(viewerUrl.origin).toBe(window.location.origin);
    expect(viewerUrl.pathname).toContain("/trace-viewer/");
    expect(viewerUrl.searchParams.get("trace")).toBe(attachmentUrl.toString());
  });

  it("does not render an iframe when a single-file report has no public attachment URL", async () => {
    attachmentFileUrl.mockReturnValue(undefined);
    const { PwTraceViewer } = await import("@/components/TestResult/TrPwTraces/PwTraceViewer");

    render(<PwTraceViewer link={link} />);

    expect(screen.queryByTestId("pw-trace-inline")).toBeNull();
  });
});
