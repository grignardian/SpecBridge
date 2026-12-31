/**
 * Deterministic, rule-based detection of vague wording in project requests.
 *
 * This module has no network or AI dependency. It only uses the catalog below
 * and small, explainable regular-expression context checks.
 */

export type VagueTermCategory =
  | "design_and_appearance"
  | "usability_and_user_experience"
  | "performance_and_quality"
  | "functionality_and_features"
  | "security_and_reliability"
  | "timeline_and_urgency"
  | "budget_and_pricing"
  | "business_and_project_scope";

export type VagueTermStatus = "needs_clarification" | "context_provided";

export interface VagueTermDefinition {
  term: string;
  explanation: string;
  category: VagueTermCategory;
  suggestion: string;
}

export interface VagueTermPosition {
  start: number;
  end: number;
  matchedText: string;
  /** Status for this specific occurrence; older consumers can ignore it. */
  status?: VagueTermStatus;
}

export interface VagueTermDetection extends VagueTermDefinition {
  count: number;
  positions: VagueTermPosition[];
  status: VagueTermStatus;
}

const definition = (
  term: string,
  category: VagueTermCategory,
  explanation: string,
  suggestion: string
): VagueTermDefinition => ({ term, category, explanation, suggestion });

/** The single source of truth for terms recognised by this detector. */
export const VAGUE_TERM_DICTIONARY: readonly VagueTermDefinition[] = [
  // Design and appearance
  definition("modern", "design_and_appearance", "Modern can mean different visual styles to different people.", "Specify visual references, colours, typography, layout, or examples of what modern means."),
  definition("simple", "design_and_appearance", "Simple does not define which features, screens, or visual details should be reduced.", "List the essential features and provide examples of the desired visual complexity."),
  definition("clean", "design_and_appearance", "Clean is subjective and may refer to whitespace, layout, colour, or code quality.", "Define spacing, visual density, layout rules, and reference designs."),
  definition("attractive", "design_and_appearance", "Attractiveness depends on the audience and personal taste.", "Specify the target audience, visual criteria, and reference examples."),
  definition("beautiful", "design_and_appearance", "Beauty is a subjective judgement rather than a measurable requirement.", "Describe the visual characteristics, brand guidelines, and examples to follow."),
  definition("elegant", "design_and_appearance", "Elegant does not identify a concrete visual treatment or interaction style.", "Specify typography, spacing, colour, motion, and reference products."),
  definition("professional", "design_and_appearance", "Professional can describe many different tones and quality expectations.", "Provide brand rules, target audience, and examples that represent the intended tone."),
  definition("visually appealing", "design_and_appearance", "Visual appeal is subjective and has no defined acceptance test.", "Describe the visual goals and give reference websites or acceptance examples."),
  definition("eye-catching", "design_and_appearance", "Eye-catching does not say which visual elements should attract attention.", "Specify the focal elements, contrast, motion, and examples of the desired result."),
  definition("minimalist", "design_and_appearance", "Minimalist may mean fewer elements, simpler navigation, or a particular aesthetic.", "Define the allowed content, navigation depth, spacing, and visual references."),
  definition("creative", "design_and_appearance", "Creativity is an open-ended quality with no shared measurement.", "Describe the desired concept, boundaries, audience, and examples of acceptable creativity."),
  definition("innovative", "design_and_appearance", "Innovative does not identify what should be new or how success will be judged.", "Name the problem to improve, the intended innovation, and measurable success criteria."),
  definition("unique", "design_and_appearance", "Unique is relative and does not specify which differentiators matter.", "Describe the intended differentiation and compare it with named alternatives."),
  definition("stylish", "design_and_appearance", "Style is subjective and can vary by audience, industry, and culture.", "Specify the style direction, brand rules, and visual references."),
  definition("aesthetic", "design_and_appearance", "Aesthetic does not define a particular visual system or outcome.", "Specify the visual system, mood, palette, typography, and reference examples."),

  // Usability and user experience
  definition("user-friendly", "usability_and_user_experience", "User-friendly does not define the users, tasks, or usability threshold.", "Name target users and key tasks, then define usability or accessibility success criteria."),
  definition("easy to use", "usability_and_user_experience", "Ease of use depends on the users and the tasks being performed.", "Define target users, task completion steps, and measurable usability goals."),
  definition("intuitive", "usability_and_user_experience", "Intuitive assumes users will understand the interface without defining why.", "Describe expected user flows and testable task-completion criteria."),
  definition("smooth", "usability_and_user_experience", "Smooth may refer to interaction, animation, performance, or the overall experience.", "Specify the interaction, animation, or performance behaviour and its target measure."),
  definition("seamless", "usability_and_user_experience", "Seamless does not identify which hand-offs or interruptions must be removed.", "List the journeys and integrations that should work without interruption."),
  definition("engaging", "usability_and_user_experience", "Engagement is subjective without a target audience or measurable behaviour.", "Define the desired user behaviour and metrics such as return rate or completion rate."),
  definition("interactive", "usability_and_user_experience", "Interactive does not specify which elements respond or what they should do.", "List the interactive elements, user actions, and expected responses."),
  definition("convenient", "usability_and_user_experience", "Convenience depends on the user's context and priorities.", "Describe the user task, constraints, and steps that should be shortened or removed."),
  definition("accessible", "usability_and_user_experience", "Accessible does not identify the accessibility standard or supported needs.", "Specify the target standard, such as WCAG 2.2 AA, and required assistive technologies."),
  definition("responsive", "usability_and_user_experience", "Responsive may mean screen layout, interaction speed, or service behaviour.", "Specify supported devices, breakpoints, and response-time targets."),
  definition("user-centric", "usability_and_user_experience", "User-centric does not define which users or needs drive decisions.", "Identify user groups, goals, research evidence, and prioritisation criteria."),
  definition("easy to navigate", "usability_and_user_experience", "Navigation ease is not defined by a sitemap or task-flow requirement.", "Provide the information architecture, navigation depth, and key user journeys."),

  // Performance and quality
  definition("fast", "performance_and_quality", "Fast has no agreed response-time or throughput threshold.", "Specify response-time, load-time, throughput, and test-condition targets."),
  definition("quickly", "timeline_and_urgency", "Quickly can describe delivery or system behaviour without a measurable target.", "State an exact delivery deadline or, if it describes system behaviour, a measurable runtime target."),
  definition("high-performance", "performance_and_quality", "High performance does not define the relevant metric or threshold.", "Specify latency, throughput, resource, and load-test targets."),
  definition("efficient", "performance_and_quality", "Efficient does not say which resource or process should improve.", "Define the resource, baseline, and measurable improvement target."),
  definition("optimized", "performance_and_quality", "Optimized does not identify the baseline or the optimisation goal.", "Name the metric, baseline, target, and test conditions."),
  definition("lightweight", "performance_and_quality", "Lightweight may refer to bundle size, memory, infrastructure, or process complexity.", "Specify the relevant size, memory, dependency, or infrastructure limit."),
  definition("robust", "performance_and_quality", "Robust does not define which failures or conditions must be handled.", "List failure cases, availability targets, and recovery behaviour."),
  definition("reliable", "performance_and_quality", "Reliable needs an agreed availability or failure-rate target.", "Specify uptime, error-rate, recovery-time, and monitoring requirements."),
  definition("high-quality", "performance_and_quality", "Quality is broad without acceptance criteria or a quality standard.", "Define acceptance tests, quality standards, and review criteria."),
  definition("best quality", "performance_and_quality", "Best quality is subjective and does not provide a comparison or threshold.", "Define measurable quality criteria and the reference standard to meet."),
  definition("smooth performance", "performance_and_quality", "Smooth performance does not define an observable performance threshold.", "Specify frame rate, latency, load time, or other relevant targets."),
  definition("scalable", "performance_and_quality", "Scalable does not state how usage or data volume may grow.", "Estimate users, traffic, data volume, growth rate, and scaling targets."),
  definition("powerful", "performance_and_quality", "Powerful does not identify the capabilities or capacity required.", "List required capabilities and measurable capacity or throughput targets."),
  definition("advanced", "performance_and_quality", "Advanced does not identify which capabilities distinguish the solution.", "Name the specific capabilities, standards, or comparison products required."),

  // Functionality and features
  definition("feature-rich", "functionality_and_features", "Feature-rich does not define which features are required or prioritised.", "List the features, priorities, and acceptance criteria for the release."),
  definition("fully functional", "functionality_and_features", "Fully functional does not define the complete scope or definition of done.", "List required workflows, edge cases, integrations, and acceptance tests."),
  definition("comprehensive", "functionality_and_features", "Comprehensive has no defined boundary for what is included.", "Define the in-scope domains, workflows, exclusions, and acceptance criteria."),
  definition("complete", "functionality_and_features", "Complete depends on an agreed scope and definition of done.", "Provide a feature checklist and explicit completion criteria."),
  definition("flexible", "functionality_and_features", "Flexible does not say which changes users or administrators need to make.", "Describe the configurable fields, rules, roles, and expected change scenarios."),
  definition("customizable", "functionality_and_features", "Customizable does not identify what can be changed or by whom.", "Specify configurable options, permissions, and limits."),
  definition("automated", "functionality_and_features", "Automated does not identify the manual process, trigger, or expected result.", "Describe the trigger, workflow, exceptions, and required output."),
  definition("smart", "functionality_and_features", "Smart does not define the decision or behaviour the system should provide.", "Specify inputs, rules, expected outputs, and cases requiring human review."),
  definition("intelligent", "functionality_and_features", "Intelligent is not a concrete capability or measurable outcome.", "Define the decision, data, rules, accuracy target, and fallback behaviour."),
  definition("dynamic", "functionality_and_features", "Dynamic does not state what changes, when it changes, or who controls it.", "Specify the changing data, trigger, update frequency, and user experience."),
  definition("real-time", "functionality_and_features", "Real-time requires a specific maximum delay to be meaningful.", "Define the maximum acceptable delay, update mechanism, and failure behaviour."),
  definition("fully integrated", "functionality_and_features", "Integrated does not identify systems, data flows, or integration depth.", "Name the systems, endpoints, fields, sync direction, and error handling."),

  // Security and reliability
  definition("secure", "security_and_reliability", "Secure does not define threats, controls, or a security standard.", "Specify the threat model, authentication, encryption, compliance, and testing requirements."),
  definition("safe", "security_and_reliability", "Safe does not identify the risks or safeguards that matter.", "List relevant risks, safeguards, compliance requirements, and acceptance tests."),
  definition("highly secure", "security_and_reliability", "Highly secure is an unmeasured security claim.", "Define the threat model, security controls, standards, and independent testing needed."),
  definition("reliable security", "security_and_reliability", "Reliable security does not define controls, coverage, or failure response.", "Specify security controls, monitoring, incident response, and compliance targets."),
  definition("strong security", "security_and_reliability", "Strong security does not provide a concrete threat model or control set.", "Name required controls, authentication methods, encryption, and security tests."),
  definition("protected", "security_and_reliability", "Protected does not say what is protected from which threats.", "Identify assets, threats, access rules, encryption, and recovery requirements."),

  // Timeline and urgency
  definition("ASAP", "timeline_and_urgency", "ASAP does not provide a calendar deadline or delivery sequence.", "Give an exact date, time zone, milestone, or priority order."),
  definition("as soon as possible", "timeline_and_urgency", "This phrase does not identify how soon delivery or action is required.", "Specify an exact date, time, milestone, or maximum waiting period."),
  definition("immediately", "timeline_and_urgency", "Immediately does not define an acceptable delay or start condition.", "Specify the trigger and maximum allowed delay."),
  definition("urgently", "timeline_and_urgency", "Urgently expresses priority without a measurable deadline.", "State the exact deadline, business impact, and priority relative to other work."),
  definition("soon", "timeline_and_urgency", "Soon is relative and has no agreed date.", "Provide a specific calendar date or time window."),
  definition("in no time", "timeline_and_urgency", "In no time is an unrealistic or undefined duration.", "Specify a realistic delivery duration, deadline, and milestones."),
  definition("within a short time", "timeline_and_urgency", "A short time is not a measurable delivery window.", "State the maximum number of hours, days, or weeks allowed."),

  // Budget and pricing
  definition("affordable", "budget_and_pricing", "Affordable depends on the buyer's budget and scope.", "Give a budget range, currency, payment terms, and included scope."),
  definition("cheap", "budget_and_pricing", "Cheap does not define a cost ceiling or acceptable trade-offs.", "Specify the maximum budget and which quality or scope trade-offs are acceptable."),
  definition("budget-friendly", "budget_and_pricing", "Budget-friendly has no numerical limit or scope boundary.", "Provide the budget range, currency, and required outcomes."),
  definition("cost-effective", "budget_and_pricing", "Cost-effective requires a comparison between cost and measurable value.", "Define the budget, expected benefits, and alternatives being compared."),
  definition("economical", "budget_and_pricing", "Economical does not identify the cost target or acceptable compromises.", "Specify the cost ceiling, operating-cost target, and scope priorities."),
  definition("low-cost", "budget_and_pricing", "Low-cost is relative and does not provide a numeric ceiling.", "State the maximum build and ongoing operating budget."),
  definition("reasonable price", "budget_and_pricing", "Reasonable price depends on scope, market, and expectations.", "Specify the budget range, included deliverables, and payment terms."),
  definition("premium", "budget_and_pricing", "Premium may refer to price, quality, service, or visual positioning.", "Define the intended positioning, quality level, features, and price range."),
  definition("expensive", "budget_and_pricing", "Expensive has no agreed price threshold or comparison point.", "Name the budget ceiling and the reference price or alternative."),
  definition("low budget", "budget_and_pricing", "Low budget is relative and does not identify a numeric constraint.", "Provide the maximum budget, currency, and scope priorities."),

  // Business and project scope
  definition("scalable solution", "business_and_project_scope", "A scalable solution does not define expected growth or capacity.", "Specify expected users, traffic, data growth, and capacity targets."),
  definition("future-proof", "business_and_project_scope", "Future-proof cannot guarantee unknown future requirements.", "Describe likely changes, compatibility requirements, and the planned evolution path."),
  definition("enterprise-ready", "business_and_project_scope", "Enterprise-ready has no single agreed set of security, support, or governance requirements.", "Specify organisation size, compliance, SSO, audit, support, SLA, and deployment needs."),
  definition("market-ready", "business_and_project_scope", "Market-ready does not define launch scope, quality, legal, or operational gates.", "List launch criteria, supported markets, compliance, content, and operational readiness checks."),
  definition("production-ready", "business_and_project_scope", "Production-ready requires a defined operational and quality checklist.", "Specify testing, monitoring, deployment, backup, security, support, and rollback criteria."),
  definition("industry-standard", "business_and_project_scope", "Industry-standard depends on the industry and the chosen standard.", "Name the applicable standard, version, regulator, or reference implementation."),
  definition("user-focused", "business_and_project_scope", "User-focused does not identify users, needs, or prioritisation evidence.", "Define user groups, goals, research inputs, and success metrics."),
  definition("end-to-end", "business_and_project_scope", "End-to-end does not define where the process starts and ends.", "Map the complete workflow, actors, systems, hand-offs, and exclusions."),
  definition("all-in-one", "business_and_project_scope", "All-in-one does not define which products or capabilities are included.", "List the included modules, integrations, roles, and out-of-scope areas."),
  definition("flexible solution", "business_and_project_scope", "A flexible solution does not define what must be configurable or extensible.", "Specify configuration points, extension mechanisms, roles, and limits."),
] as const;

interface CompiledDefinition {
  definition: VagueTermDefinition;
  expression: RegExp;
}

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const termPattern = (term: string): string =>
  // A dictionary hyphen is treated as either a hyphen or whitespace. The
  // whitespace quantifier also accepts repeated spaces, while the boundaries
  // continue to prevent matches inside unrelated words.
  escapeRegExp(term).replace(/ /g, "\\s+").replace(/-/g, "[-\\s]+");

const compiledDefinitions: CompiledDefinition[] = [...VAGUE_TERM_DICTIONARY]
  .sort((a, b) => b.term.length - a.term.length)
  .map((entry) => ({
    definition: entry,
    expression: new RegExp(`\\b${termPattern(entry.term)}\\b`, "gi"),
  }));

const sentenceBoundary = /[.!?;\n]/;

const getSentenceText = (request: string, start: number, end: number): string => {
  let sentenceStart = start;
  while (sentenceStart > 0 && !sentenceBoundary.test(request[sentenceStart - 1])) {
    sentenceStart -= 1;
  }

  let sentenceEnd = end;
  while (sentenceEnd < request.length && !sentenceBoundary.test(request[sentenceEnd])) {
    sentenceEnd += 1;
  }

  return request.slice(sentenceStart, sentenceEnd);
};

const hasConcreteDeadline = (sentence: string): boolean =>
  /\b(?:19|20)\d{2}[-/]\d{1,2}[-/]\d{1,2}\b|\b\d{1,2}[-/]\d{1,2}(?:[-/]\d{2,4})?\b|\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{1,2}(?:,?\s+(?:19|20)\d{2})?\b|\b\d{1,2}\s+(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(?:19|20)\d{2})?\b|\b(?:within|in|over the next)\s+\d+(?:\.\d+)?\s+(?:minutes?|hours?|days?|weeks?|months?)\b|\b\d+(?:\.\d+)?\s+(?:minutes?|hours?|days?|weeks?)\s+(?:from now|maximum)\b/i.test(
    sentence
  );

const hasConcretePerformanceTarget = (sentence: string): boolean =>
  /\b(?:response|respond|load|latency|page|request|api)\b[^.!?\n]{0,100}\b\d+(?:\.\d+)?\s*(?:ms|milliseconds?|seconds?|s)\b|\b\d+(?:\.\d+)?\s*(?:ms|milliseconds?|seconds?|s)\b[^.!?\n]{0,100}\b(?:response|respond|load|latency|page|request|api)\b/i.test(
    sentence
  );

const SECURITY_CONTROL_PATTERN =
  "(?:encrypt(?:ion|ed)?|tls|ssl|https|two[-\\s]?factor|2fa|mfa|multi[-\\s]?factor|oauth|sso|soc\\s*2|iso\\s*27001|penetration test)";

const hasRelatedSecurityContext = (
  sentence: string,
  matchedText: string
): boolean => {
  // Relate the control to this exact occurrence instead of accepting any
  // security keyword that happens to appear in the same sentence.
  const matchedTermPattern = escapeRegExp(matchedText).replace(/-/g, "\\-");
  return new RegExp(
    `\\b${matchedTermPattern}\\b\\s+(?:using|with|via|through|by)\\s+${SECURITY_CONTROL_PATTERN}\\b|\\b${SECURITY_CONTROL_PATTERN}\\b\\s+(?:for|to|on)\\s+[^.!?;\\n]{0,40}\\b${matchedTermPattern}\\b`,
    "i"
  ).test(sentence);
};

const hasContext = (
  term: VagueTermDefinition,
  request: string,
  start: number,
  end: number
): boolean => {
  const sentence = getSentenceText(request, start, end);

  switch (term.term.toLowerCase()) {
    case "secure":
    case "highly secure":
    case "reliable security":
    case "strong security":
    case "protected":
    case "safe":
      // This is supporting context, not proof that the full security
      // requirement is complete; deterministic rules cannot reliably infer
      // control scope or implementation quality.
      return hasRelatedSecurityContext(sentence, request.slice(start, end));

    case "fast":
    case "high-performance":
    case "smooth performance":
      return hasConcretePerformanceTarget(sentence);

    case "quickly":
      return hasConcretePerformanceTarget(sentence) || hasConcreteDeadline(sentence);

    case "affordable":
    case "cheap":
    case "budget-friendly":
    case "cost-effective":
    case "economical":
    case "low-cost":
    case "reasonable price":
    case "expensive":
    case "low budget":
      return /(?:[$€£₹]\s*\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s*(?:usd|eur|gbp|inr|dollars?|euros?|pounds?|rupees?)\b|\b(?:budget|price|cost)\b[^.!?\n]{0,80}\b\d[\d,]*(?:\.\d+)?\b)/i.test(sentence);

    case "asap":
    case "as soon as possible":
    case "immediately":
    case "urgently":
    case "soon":
    case "in no time":
    case "within a short time":
      return hasConcreteDeadline(sentence);

    default:
      return false;
  }
};

/**
 * Finds every distinct vague term occurrence and groups occurrences by its
 * dictionary entry. Longer phrases claim their text before shorter terms do.
 */
export function detectVagueTerms(request: string): VagueTermDetection[] {
  if (!request) return [];

  const occupied = new Set<number>();
  const matches: Array<{
    entry: VagueTermDefinition;
    start: number;
    end: number;
    matchedText: string;
  }> = [];

  for (const { definition: entry, expression } of compiledDefinitions) {
    expression.lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = expression.exec(request)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = [...occupied].some((position) => position >= start && position < end);

      if (!overlaps) {
        matches.push({ entry, start, end, matchedText: match[0] });
        for (let position = start; position < end; position += 1) occupied.add(position);
      }

      // All patterns consume text, but this guard keeps the loop safe if one is
      // changed to a zero-width expression in the future.
      if (match[0].length === 0) expression.lastIndex += 1;
    }
  }

  const grouped = new Map<string, VagueTermDetection>();
  for (const match of matches.sort((a, b) => a.start - b.start)) {
    const key = match.entry.term.toLowerCase();
    const current = grouped.get(key);
    const occurrenceStatus: VagueTermStatus = hasContext(
      match.entry,
      request,
      match.start,
      match.end
    )
      ? "context_provided"
      : "needs_clarification";
    const position = {
      start: match.start,
      end: match.end,
      matchedText: match.matchedText,
      status: occurrenceStatus,
    };

    if (current) {
      current.positions.push(position);
      current.count += 1;
      // A grouped term stays conservative: it is context-provided only when
      // every occurrence has supporting context. Individual positions retain
      // their own status for mixed cases.
      current.status = current.positions.every(
        (item) => item.status === "context_provided"
      )
        ? "context_provided"
        : "needs_clarification";
      continue;
    }

    grouped.set(key, {
      ...match.entry,
      count: 1,
      positions: [position],
      status: occurrenceStatus,
    });
  }

  return [...grouped.values()];
}

export default detectVagueTerms;
