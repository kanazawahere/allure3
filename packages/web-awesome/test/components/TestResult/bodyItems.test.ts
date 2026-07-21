import type { AttachmentTestStepResult, DefaultTestStepResult } from "@allurereport/core-api";
import { epic, feature, label, story } from "allure-js-commons";
import type { AwesomeFixtureResult, AwesomeTestResult } from "types";
import { beforeEach, describe, expect, it } from "vitest";

beforeEach(async () => {
  await epic("coverage");
  await feature("ui-components");
  await story("bodyItems");
  await label("coverage", "ui-components");
});

import {
  fixtureResultToTrStepItem,
  getBodyItems,
  getStepBodyItems,
  getTestLevelErrorId,
} from "@/components/TestResult/bodyItems";

const sampleStep: DefaultTestStepResult = {
  type: "step",
  stepId: "body-step-id",
  name: "body step",
  status: "passed",
  parameters: [],
  steps: [],
};

const sampleAttachment: AttachmentTestStepResult = {
  type: "attachment",
  link: {
    id: "attachment-id",
    ext: ".txt",
    name: "assertion",
    used: true,
    missed: false,
    contentType: "text/plain",
    originalFileName: "assertion.txt",
    contentLength: 47,
  },
};

const makeTestResult = (
  overrides: Partial<Pick<AwesomeTestResult, "id" | "status" | "steps" | "error">> = {},
): Pick<AwesomeTestResult, "id" | "status" | "steps" | "error"> => ({
  id: "test-result-id",
  status: "failed",
  steps: [sampleStep],
  error: undefined,
  ...overrides,
});

describe("components > TestResult > bodyItems", () => {
  it("should append a test-level error item for failed tests", () => {
    const bodyItems = getBodyItems(
      makeTestResult({ error: { message: "\u001B[31m  boom  \nsecond line\u001B[39m" } }),
      "Error",
    );

    expect(bodyItems).toEqual([
      {
        type: "step",
        item: sampleStep,
        bodyItems: [],
        suppressInlineError: false,
      },
      {
        type: "error",
        id: getTestLevelErrorId("test-result-id"),
        title: "boom",
        status: "failed",
        error: { message: "\u001B[31m  boom  \nsecond line\u001B[39m" },
      },
    ]);
  });

  it("should nest the synthetic error into the deepest matching broken step", () => {
    const step3: DefaultTestStepResult = {
      type: "step",
      stepId: "step-3-id",
      name: "step 3",
      status: "broken",
      parameters: [],
      steps: [],
      message: "step 3 error",
      trace: "step 3 trace",
    };
    const step2: DefaultTestStepResult = {
      type: "step",
      stepId: "step-2-id",
      name: "step 2",
      status: "broken",
      parameters: [],
      steps: [step3],
      message: "step 3 error",
      trace: "step 3 trace",
      hasSimilarErrorInSubSteps: true,
    };
    const step1: DefaultTestStepResult = {
      type: "step",
      stepId: "step-1-id",
      name: "step 1",
      status: "broken",
      parameters: [],
      steps: [step2],
      message: "step 3 error",
      trace: "step 3 trace",
      hasSimilarErrorInSubSteps: true,
    };

    const bodyItems = getBodyItems(
      makeTestResult({
        status: "broken",
        steps: [step1],
        error: { message: "step 3 error", trace: "step 3 trace" },
      }),
      "Error",
    );

    expect(bodyItems).toEqual([
      {
        type: "step",
        item: step1,
        bodyItems: [
          {
            type: "step",
            item: step2,
            bodyItems: [
              {
                type: "step",
                item: step3,
                bodyItems: [
                  {
                    type: "error",
                    id: getTestLevelErrorId("test-result-id"),
                    title: "step 3 error",
                    status: "broken",
                    error: { message: "step 3 error", trace: "step 3 trace" },
                  },
                ],
                suppressInlineError: true,
              },
            ],
            suppressInlineError: false,
          },
        ],
        suppressInlineError: false,
      },
    ]);
  });

  it("shouldn't append a test-level error item when the error has no displayable content", () => {
    expect(getBodyItems(makeTestResult({ error: {} }), "Error")).toEqual([
      {
        type: "step",
        item: sampleStep,
        bodyItems: [],
        suppressInlineError: false,
      },
    ]);
    expect(getBodyItems(makeTestResult({ error: { actual: "undefined", expected: "expected" } }), "Error")).toEqual([
      {
        type: "step",
        item: sampleStep,
        bodyItems: [],
        suppressInlineError: false,
      },
    ]);
    expect(
      getBodyItems(makeTestResult({ status: "passed", error: { message: "should not appear" } }), "Error"),
    ).toEqual([
      {
        type: "step",
        item: sampleStep,
        bodyItems: [],
        suppressInlineError: false,
      },
    ]);
  });

  it("should keep the synthetic error item last at top level when no nested step matches", () => {
    const bodyItems = getBodyItems(
      makeTestResult({
        steps: [sampleStep, sampleAttachment],
        error: { message: "boom" },
      }),
      "Error",
    );

    expect(bodyItems).toEqual([
      {
        type: "step",
        item: sampleStep,
        bodyItems: [],
        suppressInlineError: false,
      },
      sampleAttachment,
      {
        type: "error",
        id: getTestLevelErrorId("test-result-id"),
        title: "boom",
        status: "failed",
        error: { message: "boom" },
      },
    ]);
  });

  it("replaces only matching canonical trace attachments with references", () => {
    const traceAttachment: AttachmentTestStepResult = {
      type: "attachment",
      link: {
        id: "trace-id",
        ext: ".zip",
        name: "playwright trace",
        used: true,
        missed: false,
        contentType: "application/vnd.allure.playwright-trace",
        originalFileName: "trace.zip",
        contentLength: 1024,
      },
    };
    const nestedStep: DefaultTestStepResult = {
      ...sampleStep,
      steps: [traceAttachment, sampleAttachment],
    };

    const bodyItems = getBodyItems(
      makeTestResult({ status: "passed", steps: [nestedStep] }),
      "Error",
      new Set(["trace-id"]),
    );

    expect(bodyItems[0]).toMatchObject({
      type: "step",
      bodyItems: [
        { type: "attachment-reference", link: { id: "trace-id" } },
        { type: "attachment", link: { id: "attachment-id" } },
      ],
    });
    expect(
      getBodyItems(
        makeTestResult({ status: "passed", steps: [sampleAttachment] }),
        "Error",
        new Set(["attachment-id"]),
      ),
    ).toEqual([sampleAttachment]);
  });

  it("keeps a trace attachment full when no canonical overview ID matches", () => {
    const traceAttachment: AttachmentTestStepResult = {
      type: "attachment",
      link: {
        id: "step-only-trace",
        ext: ".zip",
        name: "playwright trace",
        used: true,
        missed: false,
        contentType: "application/vnd.allure.playwright-trace",
        contentLength: 1024,
      },
    };

    expect(
      getBodyItems(makeTestResult({ status: "passed", steps: [traceAttachment] }), "Error", new Set(["other-id"])),
    ).toEqual([traceAttachment]);
  });

  it("fixtureResultToTrStepItem builds TrStepItem from setup or teardown fixture", () => {
    const fixture: AwesomeFixtureResult = {
      id: "fixture-before-1",
      type: "before",
      name: "before suite",
      status: "passed",
      steps: [sampleStep],
    };

    const wrapped = fixtureResultToTrStepItem(fixture);

    expect(wrapped.type).toBe("step");
    expect(wrapped.item.name).toBe("before suite");
    expect(wrapped.item.stepId).toBe("fixture-before-1");
    expect(wrapped.item.type).toBe("step");
    expect(wrapped.bodyItems).toEqual(getStepBodyItems([sampleStep]));
  });
});
