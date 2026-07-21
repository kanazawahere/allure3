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

export const PwTraceButton = ({
  link,
  inlineOpened,
  onInlineToggle,
}: Pick<AttachmentTestStepResult, "link"> & { inlineOpened?: boolean; onInlineToggle?: () => void }) => {
  const { t } = useI18n("ui");
  const traceTitle = `Playwright Trace Viewer | ${link.name}${link.ext}`;
  const attachmentUrl = attachmentFileUrl(link);

  const openPw = async () => {
    let opened: boolean;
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

    if (!opened) {
      openModal({
        title: traceTitle,
        component: <PwTracePopupBlocked onRetry={openPw} t={t} />,
      });
    }
  };

  const handleClick = (event: Event) => {
    event.stopPropagation();
    if (attachmentUrl) {
      onInlineToggle?.();
      return;
    }
    void openPw();
  };

  return (
    <TooltipWrapper tooltipText={t("openPwTrace")}>
      <IconButton
        aria-pressed={attachmentUrl ? inlineOpened : undefined}
        icon={allureIcons.lineArrowsExpand3}
        size={"s"}
        style={"ghost"}
        onClick={handleClick}
      />
    </TooltipWrapper>
  );
};
