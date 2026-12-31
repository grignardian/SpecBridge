"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, CircleDashed, HelpCircle } from "lucide-react";
import { ClarificationQuestionsPanel } from "@/components/ClarificationQuestionsPanel";
import { FindingsListPane } from "@/components/FindingsListPane";
import { Header } from "@/components/Header";
import { IntelligenceWarningsPanel } from "@/components/IntelligenceWarningsPanel";
import { OriginalRequestPane } from "@/components/OriginalRequestPane";
import { ProjectBriefPanel } from "@/components/ProjectBriefPanel";
import { RequestInputPanel } from "@/components/RequestInputPanel";
import { VagueTermsPanel } from "@/components/VagueTermsPanel";
import { ErrorBanner, SplitViewSkeleton } from "@/components/WorkspaceStates";
import {
  AnalyzeError,
  analyzeProjectRequest,
  analyzeWithMock,
  getApiMode,
  MAX_REQUEST_LENGTH,
  MIN_REQUEST_LENGTH,
} from "@/lib/analyzeClient";
import type { SamplePreset } from "@/lib/samples";
import type { AnalyzeResult, ClarificationQuestion } from "@/types/analysis";

type MobilePane = "findings" | "original";

export function SpecBridgeWorkspace() {
  const apiMode = useMemo(() => getApiMode(), []);

  const [requestText, setRequestText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalyzeResult | null>(null);
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("findings");

  useEffect(() => {
    setQuestions(result ? result.data.questions : []);
  }, [result]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const statusCounts = useMemo(() => {
    if (!result) return null;
    const counts = { Confirmed: 0, Unclear: 0, Missing: 0 };
    for (const item of result.data.items) {
      counts[item.status] += 1;
    }
    return counts;
  }, [result]);

  function validateInput(raw: string): string | null {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      return "Please paste a project request or select a sample above before analyzing.";
    }
    if (trimmed.length < MIN_REQUEST_LENGTH) {
      return `Please enter at least ${MIN_REQUEST_LENGTH} characters so SpecBridge has enough wording to review.`;
    }
    if (raw.length > MAX_REQUEST_LENGTH) {
      return `Request is too long (${raw.length.toLocaleString()} characters). Please keep it under ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`;
    }
    return null;
  }

  async function runAnalysis(textToAnalyze: string, forceMock = false) {
    const errorMsg = validateInput(textToAnalyze);
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setValidationError(null);
    setApiError(null);
    setActiveItemId(null);
    setIsLoading(true);

    try {
      const analysis = await analyzeProjectRequest(textToAnalyze, {
        signal: controller.signal,
        forceMock,
      });
      setResult(analysis);
      setMobilePane("findings");

      // Bring the split view gently into focus on smaller viewports
      requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (err instanceof AnalyzeError) {
        setApiError(err.message);
      } else {
        setApiError("Something went wrong while analyzing the request. Please try again.");
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  }

  function handlePresetSelect(preset: SamplePreset) {
    setRequestText(preset.text);
    setValidationError(null);
    setApiError(null);
  }

  function handleChangeText(next: string) {
    setRequestText(next);
    if (validationError) {
      setValidationError(null);
    }
  }

  function handleClear() {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setRequestText("");
    setValidationError(null);
    setApiError(null);
    setResult(null);
    setActiveItemId(null);
  }

  function handleFallbackToMock() {
    setApiError(null);
    setResult(analyzeWithMock(requestText));
    setActiveItemId(null);
    setMobilePane("findings");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header hasResults={Boolean(result)} onReset={handleClear} />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <RequestInputPanel
          value={requestText}
          onChange={handleChangeText}
          onSelectPreset={handlePresetSelect}
          onSubmit={() => void runAnalysis(requestText)}
          onClear={handleClear}
          isLoading={isLoading}
          validationError={validationError}
          hasResults={Boolean(result)}
        />

        <div ref={resultsRef} className="space-y-5">
          {apiError && (
            <ErrorBanner
              message={apiError}
              onRetry={() => void runAnalysis(requestText)}
              onUseMockFallback={apiMode === "live" ? handleFallbackToMock : undefined}
            />
          )}

          {isLoading && <SplitViewSkeleton />}

          {!isLoading && result && statusCounts && (
            <>
              {/* Compact summary bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-confirmed-text)]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">{statusCounts.Confirmed}</span> Confirmed
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-unclear-text)]">
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">{statusCounts.Unclear}</span> Unclear
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-missing-text)]">
                    <CircleDashed className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">{statusCounts.Missing}</span> Missing
                  </span>
                </div>

                {/* Mobile pane switcher */}
                <div
                  className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] p-0.5 lg:hidden"
                  role="group"
                  aria-label="Switch mobile pane view"
                >
                  <button
                    type="button"
                    aria-pressed={mobilePane === "findings"}
                    onClick={() => setMobilePane("findings")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      mobilePane === "findings"
                        ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    Findings
                  </button>
                  <button
                    type="button"
                    aria-pressed={mobilePane === "original"}
                    onClick={() => setMobilePane("original")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      mobilePane === "original"
                        ? "bg-[var(--color-surface)] text-[var(--color-ink)] shadow-xs"
                        : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    Original text
                  </button>
                </div>

                <span className="hidden text-[var(--color-ink-muted)] lg:inline">
                  Source:{" "}
                  <strong className="font-medium text-[var(--color-ink-secondary)]">
                    {result.source === "live" ? "Live FastAPI" : "Demo Mock"}
                  </strong>
                  {result.matchedSampleLabel ? ` (${result.matchedSampleLabel})` : ""}
                </span>
              </div>

              {/* Split-view results layout */}
              <div
                id="analysis-section"
                className="grid gap-5 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]"
              >
                <div className={mobilePane === "original" ? "block" : "hidden lg:block"}>
                  <OriginalRequestPane
                    originalText={result.data.original_text}
                    items={result.data.items}
                    activeItemId={activeItemId}
                    onSelectItemById={setActiveItemId}
                  />
                  <VagueTermsPanel originalText={result.data.original_text} />
                </div>

                <div className={mobilePane === "findings" ? "block" : "hidden lg:block"}>
                  <FindingsListPane
                    items={result.data.items}
                    activeItemId={activeItemId}
                    onSelectItemById={setActiveItemId}
                    sourceMode={result.source}
                  />
                </div>
              </div>

              {/* Intelligence & Warnings Panel */}
              <IntelligenceWarningsPanel
                vagueTerms={result.data.vague_terms}
                warnings={result.data.warnings}
              />

              {/* Prioritized Clarification Questions */}
              <ClarificationQuestionsPanel
                questions={questions}
                onChangeQuestions={setQuestions}
              />

              {/* Editable 8-Section Project Brief & Deliverables Checklist */}
              <ProjectBriefPanel
                initialBrief={result.data.brief}
                originalRequest={result.data.original_text}
                questions={questions}
              />
            </>
          )}

          {!isLoading && !result && !apiError && (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)]/55 px-6 py-10 text-center">
              <p className="text-sm font-medium text-[var(--color-ink-secondary)]">
                No request analyzed yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Choose a sample request above or paste your own message to inspect the
                split-view findings with exact quoted proof.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
