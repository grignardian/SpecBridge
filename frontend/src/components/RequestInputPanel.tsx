"use client";

import type { KeyboardEvent } from "react";
import {
  ArrowRight,
  ClipboardCheck,
  Eraser,
  FileSearch,
  Lock,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import { MAX_REQUEST_LENGTH, MIN_REQUEST_LENGTH } from "@/lib/analyzeClient";
import { SAMPLE_PRESETS, type SamplePreset } from "@/lib/samples";

interface RequestInputPanelProps {
  value: string;
  onChange: (next: string) => void;
  onSelectPreset: (preset: SamplePreset) => void;
  onSubmit: () => void;
  onClear: () => void;
  isLoading: boolean;
  validationError: string | null;
  hasResults: boolean;
}

export function RequestInputPanel({
  value,
  onChange,
  onSelectPreset,
  onSubmit,
  onClear,
  isLoading,
  validationError,
  hasResults,
}: RequestInputPanelProps) {
  const charCount = value.length;
  const trimmedLength = value.trim().length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;
  const canSubmit = !isLoading && trimmedLength >= MIN_REQUEST_LENGTH && !isOverLimit;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      onSubmit();
    }
  }

  function handleLoadDefaultExample() {
    if (SAMPLE_PRESETS[0]) {
      onSelectPreset(SAMPLE_PRESETS[0]);
    }
  }

  return (
    <div className="space-y-5">
      <section
        aria-labelledby="request-input-heading"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-7"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            {!hasResults && (
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--color-lavender-border)] bg-[var(--color-lavender-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-lavender-text)]">
                AI Project Intelligence Platform
              </span>
            )}
            <h1
              id="request-input-heading"
              className="text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl"
            >
              {hasResults ? "Client project request" : "Clarity before commitment."}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Paste a vague client message. SpecBridge separates what is{" "}
              <strong className="font-semibold text-[var(--color-confirmed-text)]">Confirmed</strong>,{" "}
              <strong className="font-semibold text-[var(--color-unclear-text)]">Unclear</strong>, and{" "}
              <strong className="font-semibold text-[var(--color-missing-text)]">Missing</strong>{" "}
              — linking every finding to exact quotes so AI assumptions are never treated as facts.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleLoadDefaultExample}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-lavender-border)] bg-[var(--color-lavender-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-lavender-text)] transition hover:bg-[var(--color-lavender-bg-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Example Request
            </button>
          </div>
        </div>

        {/* Sample presets */}
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-secondary)]">
            <span>Or choose a sample scenario:</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Sample project requests">
            {SAMPLE_PRESETS.map((preset) => {
              const isSelected = value.trim() === preset.text.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  disabled={isLoading}
                  aria-pressed={isSelected}
                  className={`rounded-lg border px-3 py-1.5 text-left text-xs transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:opacity-50 ${
                    isSelected
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-text)]"
                      : "border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  <span className="font-medium">{preset.title}</span>
                  <span
                    className={`ml-1.5 hidden sm:inline ${
                      isSelected ? "text-[var(--color-accent-muted)]" : "text-[var(--color-ink-muted)]"
                    }`}
                  >
                    — {preset.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Textarea */}
        <div className="mt-4">
          <label htmlFor="project-request-input" className="sr-only">
            Client project request message
          </label>
          <textarea
            id="project-request-input"
            rows={hasResults ? 3 : 5}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste a client email, Slack message, or brief (e.g., Build a modern e-commerce website quickly with login, payments and an admin dashboard.)"
            aria-invalid={Boolean(validationError || isOverLimit)}
            aria-describedby={
              validationError ? "request-validation-error privacy-notice" : "privacy-notice"
            }
            className={`w-full resize-y rounded-xl border bg-[var(--color-canvas)]/60 px-4 py-3 text-sm leading-relaxed text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] transition focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 ${
              validationError || isOverLimit
                ? "border-[var(--color-missing-border)] focus-visible:outline-[var(--color-missing-text)]"
                : "border-[var(--color-border)] focus-visible:outline-[var(--color-focus)]"
            }`}
          />

          {/* Validation + Character count */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div id="request-validation-error" role="alert" aria-live="polite">
              {validationError ? (
                <span className="font-medium text-[var(--color-missing-text)]">
                  {validationError}
                </span>
              ) : isOverLimit ? (
                <span className="font-medium text-[var(--color-missing-text)]">
                  Request exceeds the {MAX_REQUEST_LENGTH.toLocaleString()} character limit.
                </span>
              ) : (
                <span className="text-[var(--color-ink-muted)]">
                  Tip: press{" "}
                  <kbd className="rounded border border-[var(--color-border)] bg-[var(--color-canvas)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--color-ink-secondary)]">
                    Ctrl/⌘ + Enter
                  </kbd>{" "}
                  to analyze.
                </span>
              )}
            </div>

            <span
              className={`font-mono tabular-nums ${
                isOverLimit
                  ? "font-semibold text-[var(--color-missing-text)]"
                  : "text-[var(--color-ink-muted)]"
              }`}
            >
              {charCount.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Footer actions + Privacy notice */}
        <div className="mt-4 flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p
            id="privacy-notice"
            className="flex items-start gap-2 text-xs leading-relaxed text-[var(--color-ink-muted)]"
          >
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-ink-subtle)]" aria-hidden="true" />
            <span>
              Do not paste passwords or private payment details. SpecBridge never promotes AI assumptions to confirmed facts.
            </span>
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClear}
              disabled={isLoading || value.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-sm font-medium text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Eraser className="h-4 w-4" aria-hidden="true" />
              Reset
            </button>

            <button
              type="button"
              onClick={onSubmit}
              disabled={isLoading || (!canSubmit && trimmedLength === 0 && false)}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-accent-text)] shadow-xs transition hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-accent-text)]/30 border-t-[var(--color-accent-text)]"
                    aria-hidden="true"
                  />
                  Analyzing…
                </>
              ) : (
                <>
                  Analyze Request
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Workflow explanation strip on initial landing */}
      {!hasResults && (
        <section
          aria-label="How SpecBridge works"
          className="grid gap-4 sm:grid-cols-3"
        >
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
              <FileSearch className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[var(--color-ink)]">
              1. Extract with proof
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Every Confirmed and Unclear finding is linked to an exact verbatim quote from the client&apos;s request.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-lavender-bg)] text-[var(--color-lavender-text)]">
              <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[var(--color-ink)]">
              2. Surface gaps &amp; questions
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Detects vague words like &ldquo;modern&rdquo; or &ldquo;quickly&rdquo;, flags risks, and generates prioritized client questions.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[var(--color-ink)]">
              3. Export an honest brief
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Generates an editable 8-section project brief and deliverables checklist where undecided items stay &ldquo;To be confirmed&rdquo;.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
