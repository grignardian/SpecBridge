"use client";

import { useMemo, useState } from "react";
import { Eye, FileText, Quote } from "lucide-react";
import type { RequirementItem, RequirementStatus } from "@/types/analysis";

interface OriginalRequestPaneProps {
  originalText: string;
  items: RequirementItem[];
  activeItemId: string | null;
  onSelectItemById: (id: string | null) => void;
}

interface TextSegment {
  text: string;
  itemId?: string;
  status?: RequirementStatus;
}

/**
 * Splits `originalText` into plain and highlighted segments for exact quote matches.
 * Prioritises `activeItemId` so the currently inspected finding always lights up cleanly.
 */
function buildHighlightedSegments(
  originalText: string,
  items: RequirementItem[],
  activeItemId: string | null,
  showAllQuotes: boolean
): TextSegment[] {
  const targets = items.filter((item) => {
    if (!item.quote || !item.quote_verified) return false;
    if (showAllQuotes) return true;
    return item.id === activeItemId;
  });

  if (targets.length === 0) {
    return [{ text: originalText }];
  }

  const lowerSource = originalText.toLowerCase();

  // Collect non-overlapping ranges, active item first so it wins overlaps.
  const orderedTargets = [...targets].sort((a, b) => {
    if (a.id === activeItemId) return -1;
    if (b.id === activeItemId) return 1;
    return (b.quote?.length ?? 0) - (a.quote?.length ?? 0);
  });

  const ranges: Array<{
    start: number;
    end: number;
    itemId: string;
    status: RequirementStatus;
  }> = [];

  for (const item of orderedTargets) {
    const quote = item.quote?.trim();
    if (!quote) continue;
    const lowerQuote = quote.toLowerCase();
    const start = lowerSource.indexOf(lowerQuote);
    if (start === -1) continue;
    const end = start + quote.length;

    const overlaps = ranges.some((r) => start < r.end && end > r.start);
    if (!overlaps) {
      ranges.push({ start, end, itemId: item.id, status: item.status });
    }
  }

  if (ranges.length === 0) {
    return [{ text: originalText }];
  }

  ranges.sort((a, b) => a.start - b.start);

  const segments: TextSegment[] = [];
  let cursor = 0;

  for (const range of ranges) {
    if (range.start > cursor) {
      segments.push({ text: originalText.slice(cursor, range.start) });
    }
    segments.push({
      text: originalText.slice(range.start, range.end),
      itemId: range.itemId,
      status: range.status,
    });
    cursor = range.end;
  }

  if (cursor < originalText.length) {
    segments.push({ text: originalText.slice(cursor) });
  }

  return segments;
}

function getMarkStyles(status: RequirementStatus | undefined, isActive: boolean): string {
  if (status === "Confirmed") {
    return isActive
      ? "bg-[var(--color-confirmed-mark-active)] text-[var(--color-confirmed-mark-active-text)] ring-2 ring-[var(--color-confirmed-text)]/40"
      : "bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)] hover:bg-[var(--color-confirmed-mark-hover)]";
  }
  if (status === "Unclear") {
    return isActive
      ? "bg-[var(--color-unclear-mark-active)] text-[var(--color-unclear-mark-active-text)] ring-2 ring-[var(--color-unclear-text)]/35"
      : "bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)] hover:bg-[var(--color-unclear-mark-hover)]";
  }
  return "bg-[var(--color-canvas)] text-[var(--color-ink)]";
}

export function OriginalRequestPane({
  originalText,
  items,
  activeItemId,
  onSelectItemById,
}: OriginalRequestPaneProps) {
  const [showAllQuotes, setShowAllQuotes] = useState(true);

  const verifiedQuoteCount = useMemo(
    () => items.filter((item) => item.quote && item.quote_verified).length,
    [items]
  );

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeItemId) ?? null,
    [items, activeItemId]
  );

  const segments = useMemo(
    () => buildHighlightedSegments(originalText, items, activeItemId, showAllQuotes),
    [originalText, items, activeItemId, showAllQuotes]
  );

  return (
    <aside
      aria-labelledby="original-request-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_1px_2px_rgba(20,24,31,0.04)] lg:sticky lg:top-[76px] lg:self-start"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
          <h2
            id="original-request-heading"
            className="text-sm font-semibold text-[var(--color-ink)]"
          >
            Original request (verbatim)
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAllQuotes((prev) => !prev)}
          aria-pressed={showAllQuotes}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)] ${
            showAllQuotes
              ? "border-[var(--color-border-strong)] bg-[var(--color-canvas)] text-[var(--color-ink)]"
              : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
          }`}
        >
          <Eye className="h-3 w-3" aria-hidden="true" />
          {showAllQuotes ? "All quotes on" : "Show all quotes"}
        </button>
      </div>

      {/* Original wording block */}
      <blockquote className="mt-4 whitespace-pre-wrap rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/70 p-4 text-[15px] leading-7 text-[var(--color-ink)]">
        {segments.map((seg, index) => {
          if (!seg.itemId) {
            return <span key={index}>{seg.text}</span>;
          }
          const isActive = seg.itemId === activeItemId;
          return (
            <mark
              key={index}
              role="button"
              tabIndex={0}
              onClick={() => onSelectItemById(isActive ? null : seg.itemId ?? null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectItemById(isActive ? null : seg.itemId ?? null);
                }
              }}
              aria-label={`Jump to finding for quote: ${seg.text}`}
              className={`cursor-pointer rounded px-1 py-0.5 transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-focus)] ${getMarkStyles(
                seg.status,
                isActive
              )}`}
            >
              {seg.text}
            </mark>
          );
        })}
      </blockquote>

      {/* Legend & count */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm bg-[var(--color-confirmed-bg)] ring-1 ring-[var(--color-confirmed-border)]"
              aria-hidden="true"
            />
            Confirmed quote
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm bg-[var(--color-unclear-bg)] ring-1 ring-[var(--color-unclear-border)]"
              aria-hidden="true"
            />
            Unclear wording
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[var(--color-ink-secondary)]">
          <Quote className="h-3 w-3" aria-hidden="true" />
          {verifiedQuoteCount} verified
        </span>
      </div>

      {/* Currently focused finding helper */}
      <div className="mt-4 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)]/40 px-3 py-2.5 text-xs text-[var(--color-ink-muted)]">
        {activeItem ? (
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-semibold text-[var(--color-ink)]">
                Linked finding:
              </span>{" "}
              <span>{activeItem.label}</span>
              {activeItem.status === "Missing" && (
                <span className="block pt-0.5 text-[var(--color-missing-text)]">
                  No quote exists because this detail is missing from the request.
                </span>
              )}
              {activeItem.status !== "Missing" && !activeItem.quote_verified && (
                <span className="block pt-0.5 text-[var(--color-unclear-text)]">
                  Quote could not be verified verbatim — review manually.
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => onSelectItemById(null)}
              className="shrink-0 font-medium text-[var(--color-ink-secondary)] underline decoration-[var(--color-border-strong)] underline-offset-2 hover:text-[var(--color-ink)]"
            >
              Clear
            </button>
          </div>
        ) : (
          <span>
            Select any finding card on the right (or highlighted phrase above) to trace proof
            back to the client&apos;s exact words.
          </span>
        )}
      </div>
    </aside>
  );
}
