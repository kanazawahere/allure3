const PLAYWRIGHT_TRACE_ORIGIN = "https://trace.playwright.dev";
const PLAYWRIGHT_TRACE_VIEWER_URL = `${PLAYWRIGHT_TRACE_ORIGIN}/`;
const NAVIGATION_POLL_MS = 100;
const VIEWER_READY_GRACE_MS = 300;
const RETRY_TIMEOUT_MS = 5_000;

const openEmbeddedTrace = (blob: Blob) => {
  const newWindow = window.open("", "_blank");
  if (!newWindow) {
    return false;
  }

  const payload = { method: "load", params: { trace: blob } };
  const sendTraceMessage = () => {
    if (!newWindow.closed) {
      newWindow.postMessage(payload, PLAYWRIGHT_TRACE_ORIGIN);
    }
  };

  let navigationPoll: ReturnType<typeof globalThis.setInterval>;
  let retryTimeout: ReturnType<typeof globalThis.setTimeout>;
  let viewerReadyTimeout: ReturnType<typeof globalThis.setTimeout>;
  const stopWaiting = () => {
    globalThis.clearInterval(navigationPoll);
    globalThis.clearTimeout(retryTimeout);
  };

  // Single-file reports have no public attachment URL, so retain the bounded postMessage fallback.
  // Multi-file reports never enter this branch and use Playwright's official ?trace=<url> contract.
  navigationPoll = globalThis.setInterval(() => {
    if (newWindow.closed) {
      stopWaiting();
      globalThis.clearTimeout(viewerReadyTimeout);
      return;
    }

    try {
      void newWindow.location.href;
    } catch {
      stopWaiting();
      viewerReadyTimeout = globalThis.setTimeout(sendTraceMessage, VIEWER_READY_GRACE_MS);
    }
  }, NAVIGATION_POLL_MS);
  retryTimeout = globalThis.setTimeout(() => {
    stopWaiting();
    globalThis.clearTimeout(viewerReadyTimeout);
    sendTraceMessage();
  }, RETRY_TIMEOUT_MS);

  newWindow.location.href = PLAYWRIGHT_TRACE_VIEWER_URL;
  newWindow.focus();
  sendTraceMessage();

  return true;
};

export const openPlaywrightTraceInNewTab = (trace: URL | Blob) => {
  if (trace instanceof Blob) {
    return openEmbeddedTrace(trace);
  }

  const viewerUrl = new URL(PLAYWRIGHT_TRACE_VIEWER_URL);
  viewerUrl.searchParams.set("trace", trace.toString());

  const newWindow = window.open(viewerUrl.toString(), "_blank");
  if (!newWindow) {
    return false;
  }

  newWindow.focus();

  return true;
};
