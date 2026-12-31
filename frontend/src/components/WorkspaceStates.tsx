import { AlertCircle, RefreshCw, Sparkles } from "lucide-react";

export function SplitViewSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Analyzing project request"
      className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
    >
      <span className="sr-only">Analyzing your project request…</span>

      {/* Left skeleton: original request */}
      <div className="animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <div className="h-4 w-44 rounded bg-[var(--color-canvas)]" />
          <div className="h-6 w-24 rounded-md bg-[var(--color-canvas)]" />
        </div>
        <div className="mt-4 space-y-2.5 rounded-xl bg-[var(--color-canvas)]/70 p-4">
          <div className="h-4 w-full rounded bg-[var(--color-border)]/70" />
          <div className="h-4 w-11/12 rounded bg-[var(--color-border)]/70" />
          <div className="h-4 w-3/4 rounded bg-[var(--color-border)]/70" />
        </div>
        <div className="mt-4 h-3 w-2/3 rounded bg-[var(--color-canvas)]" />
      </div>

      {/* Right skeleton: findings cards */}
      <div className="animate-pulse rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-4">
          <div className="h-4 w-36 rounded bg-[var(--color-canvas)]" />
          <div className="flex gap-2">
            <div className="h-6 w-14 rounded-full bg-[var(--color-canvas)]" />
            <div className="h-6 w-20 rounded-full bg-[var(--color-canvas)]" />
            <div className="h-6 w-18 rounded-full bg-[var(--color-canvas)]" />
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--color-border)] p-4"
            >
              <div className="flex gap-2">
                <div className="h-5 w-20 rounded-full bg-[var(--color-canvas)]" />
                <div className="h-5 w-16 rounded bg-[var(--color-canvas)]" />
              </div>
              <div className="mt-3 h-4 w-2/3 rounded bg-[var(--color-canvas)]" />
              <div className="mt-2 h-3 w-full rounded bg-[var(--color-canvas)]/80" />
              <div className="mt-3 h-8 w-full rounded bg-[var(--color-canvas)]/70" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ErrorBannerProps {
  message: string;
  onRetry: () => void;
  onUseMockFallback?: () => void;
}

export function ErrorBanner({
  message,
  onRetry,
  onUseMockFallback,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--color-missing-border)] bg-[var(--color-missing-bg)] p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-missing-text)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-[var(--color-missing-text)]">
              Could not analyze request
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{message}</p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-missing-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-missing-text)] transition hover:bg-[var(--color-missing-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-missing-text)]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>

          {onUseMockFallback && (
            <button
              type="button"
              onClick={onUseMockFallback}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 py-1.5 text-xs font-medium text-[var(--color-accent-text)] transition hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Preview with demo data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
