"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckSquare,
  ClipboardList,
  Copy,
  Download,
  MessageSquare,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import type {
  ClarificationQuestion,
  DeliverableChecklistItem,
  DraftBrief,
} from "@/types/analysis";

interface ProjectBriefPanelProps {
  initialBrief: DraftBrief;
  originalRequest: string;
  questions?: ClarificationQuestion[];
}

interface EditableBriefState {
  projectOverview: string;
  confirmedScope: string;
  deliverablesText: string;
  functionalRequirements: string;
  constraints: string;
  timeline: string;
  responsibilities: string;
  definitionOfDone: string;
}

function buildInitialBriefState(brief: DraftBrief): EditableBriefState {
  const scopeList =
    brief.confirmed_scope && brief.confirmed_scope.length > 0
      ? brief.confirmed_scope
      : brief.confirmed_deliverables;

  const deliverablesList =
    brief.confirmed_deliverables && brief.confirmed_deliverables.length > 0
      ? brief.confirmed_deliverables
      : ["To be confirmed"];

  const functionalList =
    brief.functional_requirements && brief.functional_requirements.length > 0
      ? brief.functional_requirements
      : scopeList.length > 0
        ? scopeList.map((s) => `${s} (details: To be confirmed)`)
        : ["To be confirmed"];

  return {
    projectOverview: brief.project_overview || brief.summary || "To be confirmed",
    confirmedScope:
      scopeList.length > 0 ? scopeList.map((s) => `- ${s}`).join("\n") : "To be confirmed",
    deliverablesText: deliverablesList.map((d) => `- ${d}`).join("\n"),
    functionalRequirements: functionalList.map((f) => `- ${f}`).join("\n"),
    constraints: brief.constraints || "To be confirmed",
    timeline: brief.timeline || "To be confirmed",
    responsibilities: brief.responsibilities || "To be confirmed",
    definitionOfDone: brief.definition_of_done || "To be confirmed",
  };
}

function buildInitialChecklist(brief: DraftBrief): DeliverableChecklistItem[] {
  if (brief.deliverables_checklist && brief.deliverables_checklist.length > 0) {
    return brief.deliverables_checklist;
  }
  return brief.confirmed_deliverables.map((label, idx) => ({
    id: `del-${idx + 1}`,
    label,
    checked: false,
    confirmed: true,
  }));
}

async function copyText(text: string): Promise<boolean> {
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

export function ProjectBriefPanel({
  initialBrief,
  originalRequest,
  questions = [],
}: ProjectBriefPanelProps) {
  const [briefState, setBriefState] = useState<EditableBriefState>(() =>
    buildInitialBriefState(initialBrief)
  );
  const [checklist, setChecklist] = useState<DeliverableChecklistItem[]>(() =>
    buildInitialChecklist(initialBrief)
  );
  const [newChecklistLabel, setNewChecklistLabel] = useState("");
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [targetSections, setTargetSections] = useState<
    Record<string, keyof EditableBriefState>
  >({});
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});

  const answeredQuestions = questions.filter(
    (q) => Boolean(q.answer && q.answer.trim().length > 0)
  );

  function inferDefaultSection(questionText: string): keyof EditableBriefState {
    const lower = questionText.toLowerCase();
    if (/(when|deadline|timeline|date|deliver|launch)/.test(lower)) return "timeline";
    if (/(payment|integrat|auth|login|admin|action|feature)/.test(lower))
      return "functionalRequirements";
    if (/(page|deliverable|build)/.test(lower)) return "deliverablesText";
    if (/(who|content|responsib|provide)/.test(lower)) return "responsibilities";
    if (/(budget|constraint|limit)/.test(lower)) return "constraints";
    if (/(done|complete|sign|accept)/.test(lower)) return "definitionOfDone";
    return "confirmedScope";
  }

  function handleApplyAnswerToBrief(q: ClarificationQuestion) {
    const answerText = q.answer?.trim();
    if (!answerText) return;
    const field = targetSections[q.id] ?? inferDefaultSection(q.question);
    const current = briefState[field].trim();
    const isUnresolved =
      current === "" || current.toLowerCase().startsWith("to be confirmed");

    const isListField =
      field === "confirmedScope" ||
      field === "deliverablesText" ||
      field === "functionalRequirements";

    const formattedAddition = isListField ? `- ${answerText}` : answerText;
    const nextValue = isUnresolved
      ? formattedAddition
      : `${current}${isListField ? "\n" : "; "}${formattedAddition}`;

    updateField(field, nextValue);
    setAppliedIds((prev) => ({ ...prev, [q.id]: true }));
  }

  useEffect(() => {
    setBriefState(buildInitialBriefState(initialBrief));
    setChecklist(buildInitialChecklist(initialBrief));
    setCopiedBrief(false);
  }, [initialBrief]);

  function updateField(field: keyof EditableBriefState, value: string) {
    setBriefState((prev) => ({ ...prev, [field]: value }));
  }

  function toggleChecklistItem(id: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }

  function updateChecklistLabel(id: string, label: string) {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, label } : item))
    );
  }

  function removeChecklistItem(id: string) {
    setChecklist((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddChecklistItem() {
    const trimmed = newChecklistLabel.trim();
    if (!trimmed) return;
    setChecklist((prev) => [
      ...prev,
      {
        id: `del-custom-${Date.now()}`,
        label: trimmed,
        checked: false,
        confirmed: false,
      },
    ]);
    setNewChecklistLabel("");
  }

  function formatMarkdownBrief(): string {
    const checklistMarkdown =
      checklist.length > 0
        ? checklist
            .map((item) => `- [${item.checked ? "x" : " "}] ${item.label}`)
            .join("\n")
        : "- [ ] To be confirmed";

    return [
      "# SpecBridge Project Brief",
      "",
      "## Original Client Request",
      `> ${originalRequest}`,
      "",
      "## 1. Project Overview",
      briefState.projectOverview || "To be confirmed",
      "",
      "## 2. Confirmed Scope",
      briefState.confirmedScope || "To be confirmed",
      "",
      "## 3. Deliverables",
      briefState.deliverablesText || "To be confirmed",
      "",
      "### Deliverables Checklist",
      checklistMarkdown,
      "",
      "## 4. Functional Requirements",
      briefState.functionalRequirements || "To be confirmed",
      "",
      "## 5. Constraints",
      briefState.constraints || "To be confirmed",
      "",
      "## 6. Timeline",
      briefState.timeline || "To be confirmed",
      "",
      "## 7. Responsibilities",
      briefState.responsibilities || "To be confirmed",
      "",
      "## 8. Definition of Done",
      briefState.definitionOfDone || "To be confirmed",
      "",
    ].join("\n");
  }

  async function handleCopyBrief() {
    const ok = await copyText(formatMarkdownBrief());
    if (ok) {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 1800);
    }
  }

  function handleDownloadBrief() {
    const markdown = formatMarkdownBrief();
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "specbridge-project-brief.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const completedCount = checklist.filter((i) => i.checked).length;

  return (
    <section
      id="brief-section"
      aria-labelledby="brief-heading"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 id="brief-heading" className="text-base font-semibold text-[var(--color-ink)]">
              Generated Project Brief (Editable)
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              Only confirmed facts are committed. All unresolved items remain marked{" "}
              <strong className="font-semibold text-[var(--color-ink-secondary)]">
                &ldquo;To be confirmed&rdquo;
              </strong>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopyBrief()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)]"
          >
            {copiedBrief ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--color-confirmed-text)]" />
                <span className="text-[var(--color-confirmed-text)]">Copied Brief!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Brief
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadBrief}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-accent-text)] shadow-xs transition hover:bg-[var(--color-accent-hover)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Brief (.md)
          </button>
        </div>
      </div>

      {/* Saved client responses staged for manual review */}
      {answeredQuestions.length > 0 && (
        <div className="mt-4 rounded-xl border border-[var(--color-lavender-border)] bg-[var(--color-lavender-bg)]/55 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-lavender-text)]">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>
                Saved Client Responses ({answeredQuestions.length}) — Review &amp; Incorporate
              </span>
            </div>
            <span className="text-[11px] text-[var(--color-ink-muted)]">
              Answers are never auto-committed without your review.
            </span>
          </div>

          <ul className="mt-2.5 space-y-2">
            {answeredQuestions.map((q) => {
              const selectedSection =
                targetSections[q.id] ?? inferDefaultSection(q.question);
              const isApplied = Boolean(appliedIds[q.id]);

              return (
                <li
                  key={q.id}
                  className="flex flex-col gap-2 rounded-lg border border-[var(--color-lavender-border)] bg-[var(--color-surface)] p-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[var(--color-ink-muted)]">{q.question}</p>
                    <p className="mt-0.5 font-semibold text-[var(--color-ink)]">
                      Client response: &ldquo;{q.answer}&rdquo;
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <select
                      aria-label={`Target brief section for ${q.question}`}
                      value={selectedSection}
                      onChange={(e) =>
                        setTargetSections((prev) => ({
                          ...prev,
                          [q.id]: e.target.value as keyof EditableBriefState,
                        }))
                      }
                      className="rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--color-ink-secondary)]"
                    >
                      <option value="projectOverview">1. Project Overview</option>
                      <option value="confirmedScope">2. Confirmed Scope</option>
                      <option value="deliverablesText">3. Deliverables</option>
                      <option value="functionalRequirements">4. Functional Req.</option>
                      <option value="constraints">5. Constraints</option>
                      <option value="timeline">6. Timeline</option>
                      <option value="responsibilities">7. Responsibilities</option>
                      <option value="definitionOfDone">8. Definition of Done</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleApplyAnswerToBrief(q)}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        isApplied
                          ? "border border-[var(--color-confirmed-border)] bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]"
                          : "bg-[var(--color-accent)] text-[var(--color-accent-text)] hover:bg-[var(--color-accent-hover)]"
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        "Apply to Brief"
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* 8-section editable grid */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor="brief-overview"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            1. Project Overview
          </label>
          <textarea
            id="brief-overview"
            rows={2}
            value={briefState.projectOverview}
            onChange={(e) => updateField("projectOverview", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-scope"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            2. Confirmed Scope
          </label>
          <textarea
            id="brief-scope"
            rows={4}
            value={briefState.confirmedScope}
            onChange={(e) => updateField("confirmedScope", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-deliverables"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            3. Deliverables
          </label>
          <textarea
            id="brief-deliverables"
            rows={4}
            value={briefState.deliverablesText}
            onChange={(e) => updateField("deliverablesText", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="brief-functional"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            4. Functional Requirements
          </label>
          <textarea
            id="brief-functional"
            rows={3}
            value={briefState.functionalRequirements}
            onChange={(e) => updateField("functionalRequirements", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2.5 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-constraints"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            5. Constraints
          </label>
          <input
            id="brief-constraints"
            type="text"
            value={briefState.constraints}
            onChange={(e) => updateField("constraints", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-timeline"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            6. Timeline
          </label>
          <input
            id="brief-timeline"
            type="text"
            value={briefState.timeline}
            onChange={(e) => updateField("timeline", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-responsibilities"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            7. Responsibilities
          </label>
          <input
            id="brief-responsibilities"
            type="text"
            value={briefState.responsibilities}
            onChange={(e) => updateField("responsibilities", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>

        <div>
          <label
            htmlFor="brief-dod"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
          >
            8. Definition of Done
          </label>
          <input
            id="brief-dod"
            type="text"
            value={briefState.definitionOfDone}
            onChange={(e) => updateField("definitionOfDone", e.target.value)}
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/45 px-3.5 py-2 text-sm text-[var(--color-ink)] focus:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
        </div>
      </div>

      {/* Editable Deliverables Checklist */}
      <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]/55 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[var(--color-ink)]">
            Editable Deliverables Checklist
          </h3>
          <span className="text-xs font-medium tabular-nums text-[var(--color-ink-muted)]">
            {completedCount} of {checklist.length} completed
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
            >
              <button
                type="button"
                onClick={() => toggleChecklistItem(item.id)}
                aria-pressed={item.checked}
                aria-label={`Toggle ${item.label}`}
                className="shrink-0 text-[var(--color-accent)] transition hover:opacity-80"
              >
                {item.checked ? (
                  <CheckSquare className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Square className="h-4 w-4 text-[var(--color-ink-muted)]" aria-hidden="true" />
                )}
              </button>

              <input
                type="text"
                value={item.label}
                onChange={(e) => updateChecklistLabel(item.id, e.target.value)}
                className={`flex-1 bg-transparent text-xs font-medium focus:outline-none ${
                  item.checked
                    ? "text-[var(--color-ink-muted)] line-through"
                    : "text-[var(--color-ink)]"
                }`}
              />

              <span
                className={`hidden rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-block ${
                  item.confirmed
                    ? "bg-[var(--color-confirmed-bg)] text-[var(--color-confirmed-text)]"
                    : "bg-[var(--color-unclear-bg)] text-[var(--color-unclear-text)]"
                }`}
              >
                {item.confirmed ? "Confirmed" : "To be confirmed"}
              </span>

              <button
                type="button"
                onClick={() => removeChecklistItem(item.id)}
                aria-label={`Remove ${item.label}`}
                className="rounded p-1 text-[var(--color-ink-muted)] transition hover:bg-[var(--color-missing-bg)] hover:text-[var(--color-missing-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newChecklistLabel}
            onChange={(e) => setNewChecklistLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddChecklistItem();
              }
            }}
            placeholder="Add a deliverable item..."
            className="flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-subtle)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[var(--color-focus)]"
          />
          <button
            type="button"
            onClick={handleAddChecklistItem}
            disabled={newChecklistLabel.trim().length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink-secondary)] transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-canvas)] disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </button>
        </div>
      </div>
    </section>
  );
}
