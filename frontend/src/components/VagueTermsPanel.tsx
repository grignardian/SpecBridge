"use client";

import { AlertTriangle, CheckCircle2, SearchCode } from "lucide-react";
import { detectVagueTerms } from "@/lib/vagueTerms";
import type { VagueTermCategory, VagueTermStatus } from "@/lib/vagueTerms";

interface VagueTermsPanelProps {
  originalText: string;
}

const STATUS_META: Record<
  VagueTermStatus,
  { label: string; className: string; Icon: typeof AlertTriangle }
> = {
  needs_clarification: {
    label: "Needs clarification",
    className:
      "border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)]",
    Icon: AlertTriangle,
  },
  context_provided: {
    label: "Context provided",
    className:
      "border-[var(--color-confirmed-border)] bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]",
    Icon: CheckCircle2,
  },
};

function formatCategory(category: VagueTermCategory): string {
  return category
    .replace(/_and_/g, " & ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function VagueTermsPanel({ originalText }: VagueTermsPanelProps) {
  const detections = detectVagueTerms(originalText);

  return (
    <section
      aria-labelledby="vague-terms-heading"
      className="mt-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_1px_2px_rgba(20,24,31,0.04)]"
    >
      <div className="flex items-start gap-2 border-b border-[var(--color-border)] pb-3">
        <SearchCode className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink-muted)]" aria-hidden="true" />
        <div>
          <h2 id="vague-terms-heading" className="text-sm font-semibold text-[var(--color-ink)]">
            Vague terms
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
            Rule-based wording review from the original request.
          </p>
        </div>
      </div>

      {detections.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)]/50 px-4 py-6 text-center">
          <p className="text-sm font-medium text-[var(--color-ink-secondary)]">
            No vague terms detected
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
            The rule-based catalog did not find any flagged wording in this request.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {detections.map((detection) => {
            const statusMeta = STATUS_META[detection.status];
            const StatusIcon = statusMeta.Icon;

            return (
              <article
                key={detection.term}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--color-ink)]">
                      &ldquo;{detection.term}&rdquo;
                    </span>
                    <span className="rounded-md bg-[var(--color-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                      {formatCategory(detection.category)}
                    </span>
                  </div>

                  <span className="shrink-0 text-xs tabular-nums text-[var(--color-ink-muted)]">
                    {detection.count} {detection.count === 1 ? "occurrence" : "occurrences"}
                  </span>
                </div>

                <div className="mt-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.className}`}
                  >
                    <StatusIcon className="h-3 w-3" aria-hidden="true" />
                    {statusMeta.label}
                  </span>
                </div>

                <dl className="mt-3 space-y-2 text-xs leading-relaxed">
                  <div>
                    <dt className="font-semibold text-[var(--color-ink-secondary)]">Why it is vague</dt>
                    <dd className="text-[var(--color-ink-muted)]">{detection.explanation}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--color-ink-secondary)]">Clarify with</dt>
                    <dd className="text-[var(--color-ink-muted)]">{detection.suggestion}</dd>
                  </div>
                </dl>

                {detection.status === "context_provided" && (
                  <p className="mt-3 rounded-lg border border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)]/50 px-3 py-2 text-xs leading-relaxed text-[var(--color-unclear-text)]">
                    Context was found, but this does not mean the requirement is complete or verified.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
