import { FileCheck2, RotateCcw, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  hasResults?: boolean;
  onReset?: () => void;
}

export function Header({ hasResults = false, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-accent-text)] shadow-xs"
            aria-hidden="true"
          >
            <FileCheck2 className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-[var(--color-ink)]">
                SpecBridge
              </span>
              <span className="hidden rounded-md border border-[var(--color-lavender-border)] bg-[var(--color-lavender-bg)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-lavender-text)] sm:inline-block">
                AI Project Intelligence
              </span>
            </div>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Turn unclear requests into clear project plans, with proof.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasResults && (
            <nav
              aria-label="Analysis sections"
              className="hidden items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)] md:flex"
            >
              <a
                href="#analysis-section"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-[var(--color-canvas)] hover:text-[var(--color-ink)]"
              >
                Analysis
              </a>
              <a
                href="#warnings-section"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-[var(--color-canvas)] hover:text-[var(--color-ink)]"
              >
                Warnings
              </a>
              <a
                href="#questions-section"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-[var(--color-canvas)] hover:text-[var(--color-ink)]"
              >
                Questions
              </a>
              <a
                href="#brief-section"
                className="rounded-md px-2.5 py-1.5 transition hover:bg-[var(--color-canvas)] hover:text-[var(--color-ink)]"
              >
                Project Brief
              </a>
            </nav>
          )}

          {hasResults && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              New Request
            </button>
          )}

          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-secondary)]"
            title="Every Confirmed and Unclear finding must quote the client's exact words."
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-confirmed-text)]" />
            Proof-first review
          </span>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
