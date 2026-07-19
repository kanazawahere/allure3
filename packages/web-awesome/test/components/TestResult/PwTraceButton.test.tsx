import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(async () => {
  await epic("coverage");
  await feature("ui-components");
  await story("PwTraceButton");
  await label("coverage", "ui-components");
});

type SetupOptions = {
  attachmentUrl?: URL;
  canOpenInNewTab: boolean;
};

const setup = async ({ attachmentUrl, canOpenInNewTab }: SetupOptions) => {
  vi.resetModules();

  const attachmentFileUrl = vi.fn().mockReturnValue(attachmentUrl);
  const traceBlob = new Blob(["embedded trace"]);
  const fetchFromUrl = vi.fn().mockResolvedValue({ blob: vi.fn().mockResolvedValue(traceBlob) });
  const openModal = vi.fn();
  const closeModal = vi.fn();
  const openPlaywrightTraceInNewTab = vi.fn().mockReturnValue(canOpenInNewTab);

  vi.doMock("@allurereport/web-commons", () => ({
    attachmentFileUrl,
    fetchFromUrl,
  }));
  vi.doMock("@allurereport/web-components", () => ({
    Button: ({ onClick, text }: { onClick?: () => void; text?: string }) => <button onClick={onClick}>{text}</button>,
    Text: ({ children }: { children: unknown }) => <div>{children}</div>,
    TooltipWrapper: ({ children }: { children: unknown }) => <div>{children}</div>,
    IconButton: ({ onClick }: { onClick?: () => void }) => <button onClick={onClick}>open trace</button>,
    allureIcons: { lineArrowsExpand3: "lineArrowsExpand3" },
  }));
  vi.doMock("@/stores", () => ({
    useI18n: () => ({ t: (key: string) => key }),
  }));
  vi.doMock("@/stores/modal", () => ({
    openModal,
    closeModal,
  }));
  vi.doMock("@/components/TestResult/TrPwTraces/openPwTraceInNewTab", () => ({ openPlaywrightTraceInNewTab }));

  const { PwTraceButton } = await import("@/components/TestResult/TrPwTraces/PwTraceButton");

  render(
    <PwTraceButton
      link={{
        id: "trace-id",
        ext: ".zip",
        name: "trace",
        contentType: "application/vnd.allure.playwright-trace",
      }}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "open trace" }));

  return { attachmentFileUrl, fetchFromUrl, openModal, closeModal, openPlaywrightTraceInNewTab, traceBlob };
};

describe("components > TestResult > PwTraceButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("opens the public trace URL in a new tab and does not open a modal", async () => {
    const attachmentUrl = new URL("https://reports.example/data/attachments/trace-id.zip?attachment");
    const { openModal, openPlaywrightTraceInNewTab } = await setup({
      attachmentUrl,
      canOpenInNewTab: true,
    });

    await waitFor(() => {
      expect(openPlaywrightTraceInNewTab).toHaveBeenCalledWith(attachmentUrl);
    });

    expect(openModal).not.toHaveBeenCalled();
  });

  it("shows popup-blocked modal when new tab cannot be opened", async () => {
    const { openModal, openPlaywrightTraceInNewTab } = await setup({
      attachmentUrl: new URL("https://reports.example/data/attachments/trace-id.zip?attachment"),
      canOpenInNewTab: false,
    });

    await waitFor(() => {
      expect(openModal).toHaveBeenCalledTimes(1);
    });

    expect(openPlaywrightTraceInNewTab).toHaveBeenCalledTimes(1);
    expect(openModal).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Playwright Trace Viewer | trace.zip",
      }),
    );
  });

  it("retains the embedded-blob fallback for single-file reports", async () => {
    const { fetchFromUrl, openModal, openPlaywrightTraceInNewTab, traceBlob } = await setup({
      attachmentUrl: undefined,
      canOpenInNewTab: true,
    });

    await waitFor(() => {
      expect(openPlaywrightTraceInNewTab).toHaveBeenCalledWith(traceBlob);
    });

    expect(fetchFromUrl).toHaveBeenCalledTimes(1);
    expect(openModal).not.toHaveBeenCalled();
  });
});
