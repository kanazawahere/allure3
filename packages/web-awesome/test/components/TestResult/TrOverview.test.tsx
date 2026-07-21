import { cleanup, render, screen } from "@testing-library/preact";
import { epic, feature, label, story } from "allure-js-commons";
import type { AwesomeTestResult } from "types";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { trPwTracesProps, trStepsProps } = vi.hoisted(() => ({
  trPwTracesProps: vi.fn(),
  trStepsProps: vi.fn(),
}));

beforeEach(async () => {
  await epic("coverage");
  await feature("ui-components");
  await story("TrOverview");
  await label("coverage", "ui-components");
});

import { TrOverview } from "@/components/TestResult/TrOverview";

vi.mock("@/components/TestResult/TestStepsEmpty", () => ({
  default: () => <div data-testid="test-steps-empty" />,
}));

vi.mock("@/components/TestResult/TrSteps", () => ({
  TrSteps: (props: unknown) => {
    trStepsProps(props);
    return <div data-testid="tr-steps" />;
  },
}));

vi.mock("@/components/TestResult/TrError", () => ({
  TrError: () => <div data-testid="test-result-error" />,
}));

vi.mock("@/components/TestResult/TrDescription", () => ({
  TrDescription: () => null as any,
}));

vi.mock("@/components/TestResult/TrLinks", () => ({
  TrLinks: () => null as any,
}));

vi.mock("@/components/TestResult/TrMetadata", () => ({
  TrMetadata: () => null as any,
}));

vi.mock("@/components/TestResult/TrParameters", () => ({
  TrParameters: () => null as any,
}));

vi.mock("@/components/TestResult/TrPwTraces", () => ({
  TrPwTraces: (props: unknown) => {
    trPwTracesProps(props);
    return <div data-testid="tr-pw-traces" />;
  },
}));

vi.mock("@/components/TestResult/TrSetup", () => ({
  TrSetup: () => null as any,
}));

vi.mock("@/components/TestResult/TrTeardown", () => ({
  TrTeardown: () => null as any,
}));

vi.mock("@/stores/locale", () => ({
  useI18n: () => ({
    t: (key: string) => (key === "error" ? "Error" : key),
  }),
}));

vi.mock("@/stores/testResult", () => ({
  currentTrId: { value: "current-test-result-id" },
  trCurrentTab: { value: "overview" },
}));

const makeTestResult = (overrides: Partial<AwesomeTestResult> = {}): AwesomeTestResult =>
  ({
    id: "test-result-id",
    name: "test",
    status: "failed",
    fullName: "test.fullName",
    flaky: false,
    muted: false,
    known: false,
    isRetry: false,
    labels: [],
    groupedLabels: {},
    parameters: [],
    links: [],
    steps: [],
    error: undefined,
    descriptionHtml: undefined,
    testCase: undefined,
    environment: "default",
    setup: [],
    teardown: [],
    history: [],
    retries: [],
    breadcrumbs: [],
    retry: false,
    titlePath: [],
    attachments: [],
    ...overrides,
  }) as AwesomeTestResult;

describe("components > TestResult > TrOverview", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("should render TrSteps when the test has steps", () => {
    render(
      <TrOverview
        testResult={makeTestResult({
          steps: [{ type: "step", name: "step", status: "passed", parameters: [], steps: [] }],
        })}
      />,
    );

    expect(screen.getByTestId("tr-steps")).toBeInTheDocument();
    expect(screen.queryByTestId("test-steps-empty")).not.toBeInTheDocument();
  });

  it("should render TrSteps when the test has steps and an error", () => {
    render(
      <TrOverview
        testResult={makeTestResult({
          error: { message: "boom" },
          steps: [{ type: "step", name: "step", status: "passed", parameters: [], steps: [] }],
        })}
      />,
    );

    expect(screen.getByTestId("tr-steps")).toBeInTheDocument();
    expect(screen.queryByTestId("test-steps-empty")).not.toBeInTheDocument();
  });

  it("renders a matching step trace as a reference to the one overview trace", () => {
    const traceLink = {
      used: true,
      missed: false,
      id: "trace-id",
      ext: ".zip",
      name: "playwright trace",
      contentType: "application/vnd.allure.playwright-trace",
      contentLength: 1024,
    };

    render(
      <TrOverview
        testResult={makeTestResult({
          status: "passed",
          attachments: [{ type: "attachment", link: traceLink }],
          steps: [{ type: "attachment", link: traceLink }],
        })}
      />,
    );

    expect(screen.getAllByTestId("tr-pw-traces")).toHaveLength(1);
    expect(trPwTracesProps).toHaveBeenCalledWith({
      pwTraces: [{ type: "attachment", link: traceLink }],
    });
    expect(trStepsProps).toHaveBeenCalledWith({
      id: "test-result-id",
      bodyItems: [{ type: "attachment-reference", link: traceLink }],
    });
  });

  it("should render the empty state when there are no body items", () => {
    render(<TrOverview testResult={makeTestResult()} />);

    expect(screen.getByTestId("test-steps-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("tr-steps")).not.toBeInTheDocument();
  });
});
