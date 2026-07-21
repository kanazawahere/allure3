import type { AttachmentTestStepResult } from "@allurereport/core-api";
import { attachmentFileUrl } from "@allurereport/web-commons";

import * as styles from "@/components/TestResult/TrPwTraces/styles.scss";

export const PwTraceViewer = ({ link }: Pick<AttachmentTestStepResult, "link">) => {
  const attachmentUrl = attachmentFileUrl(link);

  if (!attachmentUrl) {
    return null;
  }

  const viewerUrl = new URL("trace-viewer/", document.baseURI);
  viewerUrl.searchParams.set("trace", attachmentUrl.toString());

  return (
    <iframe
      className={styles["pw-trace-inline"]}
      data-testid={"pw-trace-inline"}
      src={viewerUrl.toString()}
      title={`Playwright trace: ${link.name}${link.ext}`}
    />
  );
};
