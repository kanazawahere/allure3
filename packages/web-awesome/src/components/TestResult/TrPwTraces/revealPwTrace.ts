export const PW_TRACE_REVEAL_EVENT = "allure:reveal-pw-trace";

export const getPwTraceAnchorId = (attachmentId: string) => `playwright-trace-${attachmentId}`;

export const revealPwTrace = (attachmentId: string) => {
  window.dispatchEvent(
    new CustomEvent<string>(PW_TRACE_REVEAL_EVENT, {
      detail: attachmentId,
    }),
  );
};
