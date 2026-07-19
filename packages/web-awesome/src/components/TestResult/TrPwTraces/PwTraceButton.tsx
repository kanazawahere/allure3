import type { AttachmentTestStepResult } from "@allurereport/core-api";
import { attachmentFileUrl, fetchFromUrl } from "@allurereport/web-commons";
import { Button, IconButton, Text, TooltipWrapper, allureIcons } from "@allurereport/web-components";

import { openPlaywrightTraceInNewTab } from "@/components/TestResult/TrPwTraces/openPwTraceInNewTab";
import { useI18n } from "@/stores";
import { closeModal, openModal } from "@/stores/modal";

const PwTracePopupBlocked = ({ onRetry, t }: { onRetry: () => void; t: (key: string) => string }) => (
  <div data-testid={"pw-trace-popup-blocked"}>
    <Text>
      {t("pwTracePopupBlocked")}
      <br />
      {t("pwTracePopupBlockedHint")}
    </Text>
    <Button
      style={"flat"}
      size={"s"}
      text={t("retries")}
      onClick={() => {
        closeModal();
        onRetry();
      }}
    />
  </div>
);

export const PwTraceButton = ({ link }: Pick<AttachmentTestStepResult, "link">) => {
  const { t } = useI18n("ui");
  const traceTitle = `Playwright Trace Viewer | ${link.name}${link.ext}`;

  const openPw = async () => {
    // Playwright officially supports ?trace=<public URL> and fetches that ZIP in CORS mode. The
    // multi-file path stays synchronous to preserve browser popup permission. Only single-file
    // reports, which have no public attachment URL, retain the embedded-blob fallback.
    const attachmentUrl = attachmentFileUrl(link);
    let opened: boolean;
    if (attachmentUrl) {
      opened = openPlaywrightTraceInNewTab(attachmentUrl);
    } else {
      try {
        const response = await fetchFromUrl(link);
        opened = openPlaywrightTraceInNewTab(await response.blob());
      } catch {
        openModal({
          title: traceTitle,
          component: <Text>Failed to load Playwright trace attachment.</Text>,
        });
        return;
      }
    }

    if (!opened) {
      openModal({
        title: traceTitle,
        component: <PwTracePopupBlocked onRetry={openPw} t={t} />,
      });
    }
  };

  return (
    <TooltipWrapper tooltipText={t("openPwTrace")}>
      <IconButton icon={allureIcons.lineArrowsExpand3} size={"s"} style={"ghost"} onClick={openPw} />
    </TooltipWrapper>
  );
};
