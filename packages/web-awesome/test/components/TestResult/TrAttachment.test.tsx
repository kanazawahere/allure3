import { render, screen, within } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@allurereport/web-commons", () => ({
  attachmentType: () => null,
  getReportOptions: () => ({}),
  isSyntaxHighlightSupported: () => false,
}));

vi.mock("@allurereport/web-components", () => ({
  ArrowButton: () => <span data-testid={"arrow"} />,
  Attachment: () => <div data-testid={"attachment-content"} />,
  Code: ({ children }: { children: unknown }) => <span>{children}</span>,
  SvgIcon: () => <span data-testid={"attachment-icon"} />,
  Text: ({ children }: { children: unknown }) => <span>{children}</span>,
  allureIcons: {
    lineImagesImage: "lineImagesImage",
    lineFilesFileAttachment2: "lineFilesFileAttachment2",
    playwrightLogo: "playwrightLogo",
  },
}));

vi.mock("@/components/TestResult/TrPwTraces/PwTraceFallback", () => ({
  PwTraceFallback: () => <div data-testid={"pw-trace-fallback"} />,
}));
vi.mock("@/components/TestResult/TrPwTraces/PwTraceViewer", () => ({
  PwTraceViewer: () => <iframe data-testid={"pw-trace-inline"} title={"Playwright trace"} />,
}));
vi.mock("@/components/TestResult/TrSteps/TrAttachmentInfo", () => ({
  TrAttachmentInfo: () => <div>attachment metadata</div>,
}));
vi.mock("@/stores", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/stores/modal", () => ({ openModal: vi.fn() }));
vi.mock("@/stores/tree", () => ({ isTreeOpened: () => false, toggleTree: vi.fn() }));
vi.mock("@/utils/trOverviewFocus", () => ({
  trOverviewFocusAttrs: () => ({}),
  trOverviewHeaderFocusClass: () => "",
}));

beforeEach(async () => {
  await epic("coverage");
  await feature("ui-components");
  await story("TrAttachment");
  await label("coverage", "ui-components");
});

describe("components > TestResult > TrAttachment", () => {
  it("keeps attachment metadata in the dedicated responsive wrapper", async () => {
    const { TrAttachment } = await import("@/components/TestResult/TrSteps/TrAttachment");

    render(
      <TrAttachment
        stepIndex={1}
        item={{
          type: "attachment",
          link: {
            used: true,
            missed: false,
            id: "trace-id",
            ext: ".zip",
            name: "playwright trace",
            contentType: "application/vnd.allure.playwright-trace",
            contentLength: 1234,
          },
        }}
      />,
    );

    const header = screen.getByTestId("test-result-attachment-header");
    const info = within(header).getByTestId("test-result-attachment-info");

    expect(info.parentElement).toBe(header);
    expect(within(header).getByText("playwright trace")).toBeInTheDocument();
    expect(within(info).getByText("attachment metadata")).toBeInTheDocument();
  });
});
