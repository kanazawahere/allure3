import { describe, expect, it } from "vitest";

import { flattenTestResultOverview } from "@/utils/flattenTestResultOverview";

describe("flattenTestResultOverview", () => {
  it("skips metadata sections and lists execution blocks with nested steps", () => {
    const flat = flattenTestResultOverview({
      testResultId: "tr-1",
      hasSetup: false,
      setupBodyItems: [],
      bodyItems: [
        {
          type: "step",
          item: {
            stepId: "step-a",
            name: "Step A",
            status: "passed",
          },
          bodyItems: [],
          suppressInlineError: false,
        },
      ],
      hasTeardown: false,
      teardownBodyItems: [],
      isGroupOpened: () => true,
      stepExpansionPolicy: "expanded",
    });

    expect(flat.map((node) => node.id)).toEqual(["tr-1-steps", "step-a"]);
  });

  it("keeps a canonical trace reference keyboard-focusable without an expandable attachment node", () => {
    const flat = flattenTestResultOverview({
      testResultId: "tr-reference",
      hasSetup: false,
      setupBodyItems: [],
      bodyItems: [
        {
          type: "attachment-reference",
          link: {
            id: "trace-id",
            ext: ".zip",
            name: "playwright trace",
            used: true,
            missed: false,
            contentType: "application/vnd.allure.playwright-trace",
          },
        },
      ],
      hasTeardown: false,
      teardownBodyItems: [],
      isGroupOpened: () => true,
      stepExpansionPolicy: "expanded",
    });

    expect(flat).toContainEqual(
      expect.objectContaining({
        kind: "leaf",
        id: "playwright-trace-reference-trace-id",
        nodeId: undefined,
      }),
    );
  });

  it("hides nested steps when the steps block is collapsed", () => {
    const flat = flattenTestResultOverview({
      testResultId: "tr-2",
      hasSetup: false,
      setupBodyItems: [],
      bodyItems: [
        {
          type: "step",
          item: {
            stepId: "step-b",
            name: "Step B",
            status: "passed",
          },
          bodyItems: [],
          suppressInlineError: false,
        },
      ],
      hasTeardown: false,
      teardownBodyItems: [],
      isGroupOpened: () => false,
      stepExpansionPolicy: "collapsed",
    });

    expect(flat.map((node) => node.id)).toEqual(["tr-2-steps"]);
  });
});
