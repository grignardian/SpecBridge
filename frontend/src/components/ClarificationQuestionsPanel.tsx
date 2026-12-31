"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  HelpCircle,
  MessageSquarePlus,
  Plus,
  Trash2,
} from "lucide-react";
import type { ClarificationQuestion, QuestionPriority } from "@/types/analysis";

interface ClarificationQuestionsPanelProps {
  questions: ClarificationQuestion[];
  onChangeQuestions: (next: ClarificationQuestion[]) => void;
}

const PRIORITY_BADGE: Record<QuestionPriority, string> = {
  High: "border-[var(--color-missing-border)] bg-[var(--color-missing-bg)] text-[var(--color-missing-text)]",
  Medium:
    "border-[var(--color-unclear-border)] bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)]",
  Low: "border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink-secondary)]",
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}

export function ClarificationQuestionsPanel({
  questions,
  onChangeQuestions,
}: ClarificationQuestionsPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setCopiedId(null);
    setCopiedAll(false);
    setExpandedIds({});
    setDraftAnswers({});
  }, [questions.length === 0]);

  function handleQuestionChange(id: string, nextText: string) {
    onChangeQuestions(
      questions.map((q) => (q.id === id ? { ...q, question: nextText } : q))
    );
  }

  function handleAddQuestion() {
    onChangeQuestions([
      ...questions,
      {
        id: `q-custom-${Date.now()}`,
        priority: "Medium",
        question: "",
        related_item_id: null,
        answer: "",
      },
    ]);
  }

  function handleDeleteQuestion(id: string) {
    onChangeQuestions(questions.filter((q) => q.id !== id));
  }

  function toggleExpandAnswer(q: ClarificationQuestion) {
    const isCurrentlyOpen = Boolean(expandedIds[q.id]);
    if (!isCurrentlyOpen) {
      setDraftAnswers((prev) => ({
        ...prev,
        [q.id]: q.answer ?? "",
      }));
    }
    setExpandedIds((prev) => ({
      ...prev,
      [q.id]: !isCurrentlyOpen,
    }));
  }

  function handleDraftChange(id: string, value: string) {
    setDraftAnswers((prev) => ({
      ...prev,
      [id]: value,
    }));
  }

  function handleSaveAnswer(id: string) {
    const nextAnswer = (draftAnswers[id] ?? "").trim();
    onChangeQuestions(
      questions.map((q) => (q.id === id ? { ...q, answer: nextAnswer } : q))
    );
    setExpandedIds((prev) => ({
      ...prev,
      [id]: false,
    }));
  }

  async function handleCopySingle(id: string, text: string) {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    }
  }

  async function handleCopyAll() {
    const nonEmpty = questions.filter((q) => q.question.trim().length > 0);
    const formatted = nonEmpty
      .map((q, idx) => `${idx + 1}. [${q.priority}] ${q.question.trim()}`)
      .join("\n");
    const ok = await copyTextToClipboard(formatted);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    }
  }

  const answeredCount = questions.filter((q) => Boolean(q.answer?.trim())).length;

  return (
    <section
      id="questions-section"
      aria-labelledby="questions-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="questions-heading" className="text-base font-semibold text-[var(--color-ink)]">
                Prioritized Clarification Questions
              </h2>
              {questions.length > 0 && (
                <span className="rounded-full bg-[var(--color-canvas)] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[var(--color-ink-muted)]">
                  {answeredCount}/{questions.length} answered
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              Edit questions, record client responses, and review them before updating the project brief.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddQuestion}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Question
          </button>

          <button
            type="button"
            onClick={() => void handleCopyAll()}
            disabled={questions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-accent-text)] shadow-xs transition hover:bg-[var(--color-accent-hover)] disabled:opacity-50"
          >
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied All!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy All Questions
              </>
            )}
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-canvas)]/50 px-4 py-6 text-center text-xs text-[var(--color-ink-muted)]">
          No clarification questions yet. Click &ldquo;Add Question&rdquo; to create one.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {questions.map((q, idx) => {
            const isCopied = copiedId === q.id;
            const hasAnswer = Boolean(q.answer && q.answer.trim().length > 0);
            const isExpanded = Boolean(expandedIds[q.id]);

            return (
              <li
                key={q.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 p-3.5 transition"
              >
                {/* Main question row */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-surface)] text-xs font-bold tabular-nums text-[var(--color-ink-secondary)] ring-1 ring-[var(--color-border)]">
                      {idx + 1}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE[q.priority]}`}
                    >
                      {q.priority}
                    </span>
                  </div>

                  <div className="flex-1">
                    <label htmlFor={`question-input-${q.id}`} className="sr-only">
                      Question {idx + 1}
                    </label>
                    <input
                      id={`question-input-${q.id}`}
                      type="text"
                      value={q.question}
                      onChange={(e) => handleQuestionChange(q.id, e.target.value)}
                      placeholder="Enter clarification question for the client..."
                      className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
                    />
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopySingle(q.id, q.question)}
                      disabled={q.question.trim().length === 0}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)] disabled:opacity-45"
                      aria-label={`Copy question ${idx + 1}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[var(--color-confirmed-text)]" />
                          <span className="text-[var(--color-confirmed-text)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="inline-flex items-center justify-center rounded-lg border border-transparent p-1.5 text-[var(--color-ink-muted)] transition hover:border-[var(--color-missing-border)] hover:bg-[var(--color-missing-bg)] hover:text-[var(--color-missing-text)]"
                      aria-label={`Remove question ${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Compact answer status + Record/Edit Answer toggle */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-8">
                  <div className="flex items-center gap-2">
                    {hasAnswer ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-confirmed-border)] bg-[var(--color-confirmed-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-confirmed-text)]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Answered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Awaiting Response
                      </span>
                    )}

                    {hasAnswer && !isExpanded && (
                      <span className="line-clamp-1 max-w-md text-xs text-[var(--color-ink-secondary)]">
                        &ldquo;{q.answer}&rdquo;
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpandAnswer(q)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--color-accent)] transition hover:bg-[var(--color-accent-soft)]"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{hasAnswer ? "Edit Answer" : "Record Answer"}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {/* Expandable multiline answer editor */}
                {isExpanded && (
                  <div className="mt-2.5 space-y-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:ml-8">
                    <label htmlFor={`answer-input-${q.id}`} className="sr-only">
                      Client response for question {idx + 1}
                    </label>
                    <textarea
                      id={`answer-input-${q.id}`}
                      rows={2}
                      value={draftAnswers[q.id] ?? ""}
                      onChange={(e) => handleDraftChange(q.id, e.target.value)}
                      placeholder="Enter the client's response..."
                      className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)]/50 px-3 py-2 text-xs leading-relaxed text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--color-ink-muted)]">
                        Saved responses are staged for your review in the Project Brief below.
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleExpandAnswer(q)}
                          className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-ink-secondary)] hover:bg-[var(--color-canvas)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveAnswer(q.id)}
                          className="rounded-md bg-[var(--color-accent)] px-3 py-1 text-xs font-semibold text-[var(--color-accent-text)] transition hover:bg-[var(--color-accent-hover)]"
                        >
                          Save Answer
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
