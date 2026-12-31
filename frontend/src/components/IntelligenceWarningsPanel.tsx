"use client";

import {
  AlertTriangle,
  GitBranch,
  Lightbulb,
  SearchCode,
  ShieldAlert,
} from "lucide-react";
import type { IntelligenceWarnings, VagueTerm } from "@/types/analysis";

interface IntelligenceWarningsPanelProps {
  vagueTerms: VagueTerm[];
  warnings?: IntelligenceWarnings;
}

export function IntelligenceWarningsPanel({
  vagueTerms,
  warnings,
}: IntelligenceWarningsPanelProps) {
  const possibleAssumptions = warnings?.possible_assumptions ?? [];
  const missingDependencies = warnings?.missing_dependencies ?? [];
  const conflictingRequirements = warnings?.conflicting_requirements ?? [];

  return (
    <section
      id="warnings-section"
      aria-labelledby="warnings-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)]">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="warnings-heading" className="text-base font-semibold text-[var(--color-ink)]">
              Intelligence &amp; Warnings
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              Suggestions and risk signals requiring human review — never treated as confirmed client requirements.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-lavender-border)] bg-[var(--color-lavender-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-lavender-text)]">
          Requires human review
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {/* 1. Vague wording detected */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink)]">
            <SearchCode className="h-4 w-4 text-[var(--color-unclear-text)]" aria-hidden="true" />
            <span>Vague Wording Detected</span>
            <span className="ml-auto rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-ink-muted)]">
              {vagueTerms.length}
            </span>
          </div>
          {vagueTerms.length === 0 ? (
            <p className="mt-2.5 text-xs text-[var(--color-ink-muted)]">
              No common vague terms (&ldquo;modern&rdquo;, &ldquo;quickly&rdquo;, &ldquo;ASAP&rdquo;, etc.) detected.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {vagueTerms.map((vt, idx) => (
                <li
                  key={`${vt.term}-${idx}`}
                  className="rounded-lg border border-[var(--color-unclear-border)] bg-[var(--color-surface)] p-2.5 text-xs"
                >
                  <span className="inline-block rounded bg-[var(--color-unclear-bg)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-unclear-text)]">
                    &ldquo;{vt.term}&rdquo;
                  </span>
                  <p className="mt-1 text-[var(--color-ink-secondary)]">{vt.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 2. Possible assumptions */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink)]">
            <Lightbulb className="h-4 w-4 text-[var(--color-lavender-text)]" aria-hidden="true" />
            <span>Possible Assumptions (Unconfirmed)</span>
            <span className="ml-auto rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-ink-muted)]">
              {possibleAssumptions.length}
            </span>
          </div>
          {possibleAssumptions.length === 0 ? (
            <p className="mt-2.5 text-xs text-[var(--color-ink-muted)]">
              No implicit assumptions flagged.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink-secondary)]">
              {possibleAssumptions.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5"
                >
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-lavender-text)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 3. Missing dependencies */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink)]">
            <GitBranch className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
            <span>Missing Dependencies</span>
            <span className="ml-auto rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-ink-muted)]">
              {missingDependencies.length}
            </span>
          </div>
          {missingDependencies.length === 0 ? (
            <p className="mt-2.5 text-xs text-[var(--color-ink-muted)]">
              No external dependency blockers flagged.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink-secondary)]">
              {missingDependencies.map((dep, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5"
                >
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                  <span>{dep}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 4. Potential conflicting requirements */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-ink)]">
            <AlertTriangle className="h-4 w-4 text-[var(--color-missing-text)]" aria-hidden="true" />
            <span>Potential Conflicting Requirements</span>
            <span className="ml-auto rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--color-ink-muted)]">
              {conflictingRequirements.length}
            </span>
          </div>
          {conflictingRequirements.length === 0 ? (
            <p className="mt-2.5 text-xs text-[var(--color-ink-muted)]">
              No direct scope vs. timeline or complexity conflicts detected.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs text-[var(--color-ink-secondary)]">
              {conflictingRequirements.map((conflict, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-lg border border-[var(--color-missing-border)] bg-[var(--color-missing-bg)]/45 p-2.5 text-[var(--color-missing-text)]"
                >
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{conflict}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
