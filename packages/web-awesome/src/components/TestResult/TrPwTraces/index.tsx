import type { AttachmentTestStepResult } from "@allurereport/core-api";
import type { FunctionalComponent } from "preact";
import { useEffect, useState } from "preact/hooks";
import type { AwesomeTestResult } from "types";

import { MetadataButton } from "@/components/MetadataButton";
import { getPwTraceAnchorId, PW_TRACE_REVEAL_EVENT } from "@/components/TestResult/TrPwTraces/revealPwTrace";
import { TrAttachment } from "@/components/TestResult/TrSteps/TrAttachment";

import * as styles from "./styles.scss";

export type TrMetadataProps = {
  testResult?: AwesomeTestResult;
  pwTraces?: AttachmentTestStepResult[];
};

export const TrPwTraces: FunctionalComponent<TrMetadataProps> = ({ pwTraces }) => {
  const [isOpened, setIsOpened] = useState(true);
  const [pendingRevealId, setPendingRevealId] = useState<string | null>(null);

  useEffect(() => {
    const revealTrace = (event: Event) => {
      const attachmentId = (event as CustomEvent<string>).detail;

      if (!pwTraces?.some((trace) => trace.link.id === attachmentId)) {
        return;
      }

      setIsOpened(true);
      setPendingRevealId(attachmentId);
    };

    window.addEventListener(PW_TRACE_REVEAL_EVENT, revealTrace);
    return () => window.removeEventListener(PW_TRACE_REVEAL_EVENT, revealTrace);
  }, [pwTraces]);

  useEffect(() => {
    if (!isOpened || !pendingRevealId) {
      return;
    }

    const canonicalTrace = document.getElementById(getPwTraceAnchorId(pendingRevealId));
    canonicalTrace?.scrollIntoView({ behavior: "smooth", block: "center" });
    canonicalTrace?.focus({ preventScroll: true });
    setPendingRevealId(null);
  }, [isOpened, pendingRevealId]);

  return (
    <div className={styles["tr-metadata"]}>
      <MetadataButton
        isOpened={isOpened}
        setIsOpen={setIsOpened}
        counter={pwTraces?.length}
        title={"Playwright Trace"}
      />
      {isOpened && (
        <div className={styles["tr-metadata-wrapper"]}>
          {pwTraces?.map((pw, index) => (
            <div
              className={styles["tr-metadata-trace"]}
              data-testid={"canonical-playwright-trace"}
              id={getPwTraceAnchorId(pw.link.id)}
              key={pw.link.id}
              tabIndex={-1}
            >
              <TrAttachment stepIndex={index + 1} item={pw} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
