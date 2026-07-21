import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { scrollIntoView } = vi.hoisted(() => ({ scrollIntoView: vi.fn() }));

vi.mock("@/components/MetadataButton", () => ({
  MetadataButton: ({ isOpened, setIsOpen }: { isOpened: boolean; setIsOpen: (value: boolean) => void }) => (
    <button onClick={() => setIsOpen(!isOpened)} type={"button"}>
      Playwright Trace
    </button>
  ),
}));
vi.mock("@/components/TestResult/TrSteps/TrAttachment", () => ({
  TrAttachment: ({ item }: { item: { link: { id: string } } }) => (
    <div data-testid={"full-playwright-trace"}>{item.link.id}</div>
  ),
}));

beforeEach(async () => {
  vi.clearAllMocks();
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: scrollIntoView,
  });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  await epic("coverage");
  await feature("ui-components");
  await story("TrPwTraces");
  await label("coverage", "ui-components");
});

describe("components > TestResult > TrPwTraces", () => {
  it("reveals and scrolls to the one canonical trace instance", async () => {
    const { revealPwTrace } = await import("@/components/TestResult/TrPwTraces/revealPwTrace");
    const { TrPwTraces } = await import("@/components/TestResult/TrPwTraces");

    render(
      <TrPwTraces
        pwTraces={[
          {
            type: "attachment",
            link: {
              used: true,
              missed: false,
              id: "trace-id",
              ext: ".zip",
              name: "playwright trace",
              contentType: "application/vnd.allure.playwright-trace",
              contentLength: 1024,
            },
          },
        ]}
      />,
    );

    expect(screen.getAllByTestId("full-playwright-trace")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Playwright Trace" }));
    expect(screen.queryByTestId("full-playwright-trace")).not.toBeInTheDocument();

    revealPwTrace("trace-id");

    await waitFor(() => {
      expect(screen.getAllByTestId("full-playwright-trace")).toHaveLength(1);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "center" });
    });
    expect(document.activeElement).toBe(screen.getByTestId("canonical-playwright-trace"));
  });

  it("ignores reveal events for traces outside this overview", async () => {
    const { revealPwTrace } = await import("@/components/TestResult/TrPwTraces/revealPwTrace");
    const { TrPwTraces } = await import("@/components/TestResult/TrPwTraces");

    render(<TrPwTraces pwTraces={[]} />);
    revealPwTrace("step-only-trace");

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
