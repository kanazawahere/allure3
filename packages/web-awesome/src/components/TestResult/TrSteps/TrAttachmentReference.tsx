import { Code, SvgIcon, Text, allureIcons } from "@allurereport/web-components";
import { filesize } from "filesize";
import type { FunctionalComponent } from "preact";

import type { AttachmentReferenceItem } from "@/components/TestResult/bodyItems";
import {
  getPwTraceAnchorId,
  getPwTraceReferenceFocusId,
  revealPwTrace,
} from "@/components/TestResult/TrPwTraces/revealPwTrace";
import { trOverviewFocusAttrs, trOverviewHeaderFocusClass } from "@/utils/trOverviewFocus";

import * as styles from "@/components/TestResult/TrSteps/styles.scss";

export const TrAttachmentReference: FunctionalComponent<{
  item: AttachmentReferenceItem;
  stepIndex?: number;
}> = ({ item, stepIndex }) => {
  const { link } = item;
  const contentSize =
    !link.missed && link.contentLength
      ? filesize(link.contentLength, {
          base: 2,
          round: 1,
        })
      : "-";

  return (
    <div className={styles["test-result-step"]} data-testid={"test-result-attachment-reference"}>
      <a
        {...trOverviewFocusAttrs(getPwTraceReferenceFocusId(link.id))}
        aria-label={`Show ${link.name || link.originalFileName} in Playwright Trace`}
        className={trOverviewHeaderFocusClass(
          getPwTraceReferenceFocusId(link.id),
          styles["test-result-attachment-reference"],
        )}
        href={`#${getPwTraceAnchorId(link.id)}`}
        onClick={(event) => {
          event.preventDefault();
          revealPwTrace(link.id);
        }}
      >
        <span className={styles["test-result-attachment-icon"]}>
          <SvgIcon size={"s"} id={allureIcons.playwrightLogo} />
        </span>
        <Code size={"s"} className={styles["test-result-step-number"]}>
          {stepIndex}
        </Code>
        <Text className={styles["test-result-attachment-text"]}>{link.name || link.originalFileName}</Text>
        <span className={styles["test-result-attachment-reference-info"]}>
          {Boolean(link.contentType) && <Text size={"s"}>{link.contentType}</Text>}
          <Text size={"s"}>{contentSize}</Text>
          <SvgIcon size={"s"} id={allureIcons.lineArrowsCornerDownRight} />
        </span>
      </a>
    </div>
  );
};
