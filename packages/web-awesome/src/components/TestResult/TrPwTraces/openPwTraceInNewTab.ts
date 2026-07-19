const PLAYWRIGHT_TRACE_ORIGIN = "https://trace.playwright.dev";
const PLAYWRIGHT_TRACE_VIEWER_URL = `${PLAYWRIGHT_TRACE_ORIGIN}/`;
const NAVIGATION_POLL_MS = 100;
const VIEWER_READY_GRACE_MS = 300;
const RETRY_TIMEOUT_MS = 5_000;

export const openPlaywrightTraceInNewTab = (blob: Blob) => {
  const newWindow = window.open("", "_blank");
  if (!newWindow) {
    return false;
  }

  const payload = { method: "load", params: { trace: blob } };
  const sendTraceMessage = () => {
    if (newWindow.closed) {
      return;
    }

    newWindow.postMessage(payload, PLAYWRIGHT_TRACE_ORIGIN);
  };

  let navigationPoll: ReturnType<typeof globalThis.setInterval>;
  let retryTimeout: ReturnType<typeof globalThis.setTimeout>;
  let viewerReadyTimeout: ReturnType<typeof globalThis.setTimeout>;
  const stopWaiting = () => {
    globalThis.clearInterval(navigationPoll);
    globalThis.clearTimeout(retryTimeout);
  };
  const sendAfterViewerNavigation = () => {
    stopWaiting();
    viewerReadyTimeout = globalThis.setTimeout(sendTraceMessage, VIEWER_READY_GRACE_MS);
  };

  // The Playwright-hosted viewer does not expose a ready/ack handshake, and cross-origin popup load
  // events are not reliable across browsers. Once navigation commits, same-origin access to the
  // popup starts throwing; use that browser-enforced boundary as a readiness proxy, allow its
  // scripts a short grace period, then send exactly once. The five-second fallback is still a
  // probabilistic mitigation rather than a guarantee, but it avoids repeatedly reloading a trace
  // that the viewer has already accepted.
  navigationPoll = globalThis.setInterval(() => {
    if (newWindow.closed) {
      stopWaiting();
      globalThis.clearTimeout(viewerReadyTimeout);
      return;
    }

    try {
      void newWindow.location.href;
    } catch {
      sendAfterViewerNavigation();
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
