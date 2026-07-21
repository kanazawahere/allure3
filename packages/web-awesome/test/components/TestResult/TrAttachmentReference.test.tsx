import { fireEvent, render, screen, within } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { revealPwTrace } = vi.hoisted(() => ({ revealPwTrace: vi.fn() }));

vi.mock("@allurereport/web-components", () => ({
  Code: ({ children }: { children: unknown }) => <span>{children}</span>,
  SvgIcon: () => <span data-testid={"attachment-icon"} />,
  Text: ({ children }: { children: unknown }) => <span>{children}</span>,
  allureIcons: {
    lineArrowsCornerDownRight: "lineArrowsCornerDownRight",
    playwrightLogo: "playwrightLogo",
  },
}));
vi.mock("@/components/TestResult/TrPwTraces/revealPwTrace", () => ({
  getPwTraceAnchorId: (id: string) => `playwright-trace-${id}`,
  getPwTraceReferenceFocusId: (id: string) => `playwright-trace-reference-${id}`,
  revealPwTrace,
}));
vi.mock("@/utils/trOverviewFocus", () => ({
  trOverviewFocusAttrs: (id: string) => ({ "data-tr-focus-id": id }),
  trOverviewHeaderFocusClass: (_id: string, className: string) => className,
}));

beforeEach(async () => {
  vi.clearAllMocks();
  await epic("coverage");
  await feature("ui-components");
  await story("TrAttachmentReference");
  await label("coverage", "ui-components");
});

describe("components > TestResult > TrAttachmentReference", () => {
  it("renders metadata as a link to the canonical trace without a local viewer", async () => {
    const { TrAttachmentReference } = await import("@/components/TestResult/TrSteps/TrAttachmentReference");

    render(
      <TrAttachmentReference
        stepIndex={2}
        item={{
          type: "attachment-reference",
          link: {
            used: true,
            missed: false,
            id: "trace-id",
            ext: ".zip",
            name: "playwright trace",
            contentType: "application/vnd.allure.playwright-trace",
            contentLength: 1024,
          },
        }}
      />,
    );

    const reference = screen.getByTestId("test-result-attachment-reference");
    const link = within(reference).getByRole("link", { name: "Show playwright trace in Playwright Trace" });

    expect(within(reference).getByText("playwright trace")).toBeInTheDocument();
    expect(within(reference).getByText("application/vnd.allure.playwright-trace")).toBeInTheDocument();
    expect(within(reference).getByText("1 KiB")).toBeInTheDocument();
    expect(screen.queryByTestId("pw-trace-inline")).not.toBeInTheDocument();
    expect(screen.queryByTestId("pw-trace-fallback")).not.toBeInTheDocument();

    expect(link).toHaveAttribute("href", "#playwright-trace-trace-id");
    expect(link).toHaveAttribute("data-tr-focus-id", "playwright-trace-reference-trace-id");
    fireEvent.click(link);
    expect(revealPwTrace).toHaveBeenCalledOnce();
    expect(revealPwTrace).toHaveBeenCalledWith("trace-id");
  });
});
