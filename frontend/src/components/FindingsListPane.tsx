"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  HelpCircle,
  Quote,
  ShieldAlert,
} from "lucide-react";
import type { RequirementItem, RequirementStatus } from "@/types/analysis";

type FilterValue = "All" | RequirementStatus;

interface FindingsListPaneProps {
  items: RequirementItem[];
  activeItemId: string | null;
  onSelectItemById: (id: string | null) => void;
  sourceMode: "live" | "mock";
}

const STATUS_META: Record<
  RequirementStatus,
  {
    label: string;
    sectionTitle: string;
    sectionSubtitle: string;
    badgeClass: string;
    sectionHeaderClass: string;
    cardBorderActive: string;
    quoteClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  Confirmed: {
    label: "Confirmed",
    sectionTitle: "1. CONFIRMED",
    sectionSubtitle: "Explicitly stated by the client with verbatim evidence",
    badgeClass:
      "border-[var(--color-confirmed-border)] bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]",
    sectionHeaderClass:
      "border-[var(--color-confirmed-border)] bg-[var(--color-confirmed-bg)]/60 text-[var(--color-confirmed-text)]",
    cardBorderActive: "border-[var(--color-confirmed-text)] ring-2 ring-[var(--color-confirmed-bg)]",
    quoteClass:
      "border-l-2 border-[var(--color-confirmed-text)] bg-[var(--color-confirmed-bg)]/55 text-[var(--color-ink)]",
    Icon: CheckCircle2,
  },
  Unclear: {
    label: "Unclear",
    sectionTitle: "2. UNCLEAR",
    sectionSubtitle: "Contains vague or ambiguous language requiring clarification",
    badgeClass:
      "border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)]",
    sectionHeaderClass:
      "border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)]/70 text-[var(--color-unclear-text)]",
    cardBorderActive: "border-[var(--color-unclear-text)] ring-2 ring-[var(--color-unclear-bg)]",
    quoteClass:
      "border-l-2 border-[var(--color-unclear-text)] bg-[var(--color-unclear-bg)]/60 text-[var(--color-ink)]",
    Icon: HelpCircle,
  },
  Missing: {
    label: "Missing",
    sectionTitle: "3. MISSING",
    sectionSubtitle: "Important project details not provided — marked To be confirmed",
    badgeClass:
      "border-[var(--color-missing-border)] bg-[var(--color-missing-bg)] text-[var(--color-missing-text)]",
    sectionHeaderClass:
      "border-[var(--color-missing-border)] bg-[var(--color-missing-bg)]/65 text-[var(--color-missing-text)]",
    cardBorderActive: "border-[var(--color-missing-text)] ring-2 ring-[var(--color-missing-bg)]",
    quoteClass: "",
    Icon: CircleDashed,
  },
};

function formatCategory(category: string): string {
  if (!category) return "General";
  return category.charAt(0).toUpperCase() + category.slice(1).replace(/[_-]+/g, " ");
}

export function FindingsListPane({
  items,
  activeItemId,
  onSelectItemById,
  sourceMode,
}: FindingsListPaneProps) {
  const [filter, setFilter] = useState<FilterValue>("All");

  const counts = useMemo(() => {
    const result = { All: items.length, Confirmed: 0, Unclear: 0, Missing: 0 };
    for (const item of items) {
      result[item.status] += 1;
    }
    return result;
  }, [items]);

  const statusesToRender: RequirementStatus[] = useMemo(
    () => (filter === "All" ? ["Confirmed", "Unclear", "Missing"] : [filter]),
    [filter]
  );

  const filterOptions: Array<{ value: FilterValue; label: string; count: number }> = [
    { value: "All", label: "All", count: counts.All },
    { value: "Confirmed", label: "Confirmed", count: counts.Confirmed },
    { value: "Unclear", label: "Unclear", count: counts.Unclear },
    { value: "Missing", label: "Missing", count: counts.Missing },
  ];

  function renderFindingCard(item: RequirementItem) {
    const meta = STATUS_META[item.status];
    const Icon = meta.Icon;
    const isActive = item.id === activeItemId;
    const unverifiedWarning = item.status !== "Missing" && !item.quote_verified;

    return (
      <li key={item.id}>
        <article
          role="button"
          tabIndex={0}
          aria-pressed={isActive}
          onClick={() => onSelectItemById(isActive ? null : item.id)}
          onMouseEnter={() => {
            if (item.quote && item.quote_verified) {
              onSelectItemById(item.id);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelectItemById(isActive ? null : item.id);
            }
          }}
          className={`cursor-pointer rounded-xl border bg-[var(--color-surface)] p-4 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
            isActive
              ? meta.cardBorderActive
              : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
          }`}
        >
          {/* Top row: status + category + proof badge */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {meta.label}
              </span>
              <span className="rounded-md bg-[var(--color-canvas)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                {formatCategory(item.category)}
              </span>
            </div>

            {item.status !== "Missing" && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                  item.quote_verified
                    ? "text-[var(--color-confirmed-text)]"
                    : "text-[var(--color-unclear-text)]"
                }`}
              >
                {item.quote_verified ? (
                  <>
                    <Quote className="h-3 w-3" aria-hidden="true" />
                    Exact quote verified
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    Needs manual check
                  </>
                )}
              </span>
            )}
          </div>

          {/* Requirement title */}
          <h4 className="mt-2.5 text-sm font-semibold text-[var(--color-ink)]">
            {item.label}
          </h4>

          {/* Reason / why it matters */}
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-muted)]">
            {item.reason}
          </p>

          {/* Verbatim quote evidence */}
          {item.status !== "Missing" && item.quote && (
            <div
              className={`mt-3 rounded-r-md px-3 py-2 text-xs leading-relaxed ${meta.quoteClass}`}
            >
              <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                Source quote:{" "}
              </span>
              <span className="font-medium">&ldquo;{item.quote}&rdquo;</span>
            </div>
          )}

          {/* Unverified quote safety callout */}
          {unverifiedWarning && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)]/50 px-3 py-2 text-xs text-[var(--color-unclear-text)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                This quote did not match the original request verbatim, so SpecBridge will not treat it as verified proof.
              </span>
            </div>
          )}

          {/* Missing callout */}
          {item.status === "Missing" && (
            <div className="mt-3 rounded-lg border border-dashed border-[var(--color-missing-border)] bg-[var(--color-missing-bg)]/45 px-3 py-1.5 text-xs text-[var(--color-missing-text)]">
              Status: <strong className="font-semibold">To be confirmed</strong>
            </div>
          )}
        </article>
      </li>
    );
  }

  return (
    <section
      aria-labelledby="findings-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div>
          <h2 id="findings-heading" className="text-sm font-semibold text-[var(--color-ink)]">
            Structured Analysis &amp; Proof Review
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
            {sourceMode === "mock"
              ? "Click any Confirmed or Unclear card to highlight its exact quote on the left."
              : "Generated by the live API and verified against the original request."}
          </p>
        </div>

        {/* Filter pills */}
        <div
          className="flex flex-wrap gap-1.5"
          role="tablist"
          aria-label="Filter findings by status"
        >
          {filterOptions.map((option) => {
            const isSelected = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setFilter(option.value)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
                  isSelected
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-text)]"
                    : "border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface)]"
                }`}
              >
                <span>{option.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums leading-none ${
                    isSelected
                      ? "bg-[var(--color-accent-text)]/20 text-[var(--color-accent-text)]"
                      : "bg-[var(--color-surface)] text-[var(--color-ink-muted)]"
                  }`}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Three clearly separated sections */}
      <div className="mt-4 space-y-6">
        {statusesToRender.map((status) => {
          const sectionItems = items.filter((item) => item.status === status);
          const meta = STATUS_META[status];
          const Icon = meta.Icon;

          return (
            <div key={status} className="space-y-3">
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${meta.sectionHeaderClass}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-bold tracking-wide">{meta.sectionTitle}</h3>
                  <span className="hidden text-xs opacity-85 sm:inline">
                    — {meta.sectionSubtitle}
                  </span>
                </div>
                <span className="rounded-full bg-[var(--color-surface)]/80 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                  {sectionItems.length}
                </span>
              </div>

              {sectionItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)]/50 px-4 py-4 text-center text-xs text-[var(--color-ink-muted)]">
                  No {status.toLowerCase()} items detected for this request.
                </p>
              ) : (
                <ul className="space-y-3" role="list">
                  {sectionItems.map(renderFindingCard)}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
