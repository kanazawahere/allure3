import type { AttachmentTestStepResult } from "@allurereport/core-api";
import { downloadAttachment } from "@allurereport/web-commons";
import { Button, Text, allureIcons } from "@allurereport/web-components";

import * as styles from "@/components/TestResult/TrSteps/styles.scss";

export const PwTraceFallback = ({ link }: Pick<AttachmentTestStepResult, "link">) => {
  const downloadTrace = async (event: Event) => {
    event.stopPropagation();
    await downloadAttachment(link.id, link.ext, link.contentType);
  };

  return (
    <div className={styles["pw-trace-fallback"]} data-testid={"pw-trace-fallback"}>
      <Button
        aria-label={"Download Playwright trace"}
        icon={allureIcons.lineGeneralDownloadCloud}
        size={"s"}
        style={"flat"}
        text={"Download trace"}
        onClick={downloadTrace}
      />
      <Text size={"s"}>
        If the viewer is empty, download the ZIP and drag it onto{" "}
        <a href={"https://trace.playwright.dev/"} target={"_blank"} rel={"noopener noreferrer"}>
          trace.playwright.dev
        </a>
        .
      </Text>
    </div>
  );
};
