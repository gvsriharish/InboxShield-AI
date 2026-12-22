export const MAX_MESSAGE_LENGTH = 8000;
export const MIN_MESSAGE_LENGTH = 10;

export type MessageCategory =
  | "recruitment"
  | "email"
  | "sms_chat"
  | "other";

export type OverallAssessment =
  | "Potentially legitimate"
  | "Needs verification"
  | "Suspicious";

export type ConfidenceLevel = "Low" | "Medium" | "High";
export type WarningSeverity = "Low" | "Medium" | "High";

export interface WarningSign {
  title: string;
  evidence: string;
  explanation: string;
  severity: WarningSeverity;
}

export interface PositiveSignal {
  signal: string;
  explanation: string;
}

export interface AnalysisResult {
  overallAssessment: OverallAssessment;
  riskScore: number;
  confidence: ConfidenceLevel;
  summary: string;
  warningSigns: WarningSign[];
  positiveSignals: PositiveSignal[];
  unknowns: string[];
  recommendedActions: string[];
  suggestedReply: string;
}

export interface AnalyzeResponsePayload {
  analysis: AnalysisResult;
  model: string;
  analyzedAt: string;
}

export interface CategoryOption {
  id: MessageCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const MESSAGE_CATEGORIES: readonly CategoryOption[] = [
  {
    id: "recruitment",
    label: "Recruitment and job offers",
    shortLabel: "Recruitment",
    description: "Recruiter outreach, interview invites, internship or job offers.",
  },
  {
    id: "email",
    label: "Email",
    shortLabel: "Email",
    description: "Unexpected emails, account notices, invoices, or external requests.",
  },
  {
    id: "sms_chat",
    label: "SMS or chat",
    shortLabel: "SMS / Chat",
    description: "Text messages, WhatsApp, Telegram, or direct-message outreach.",
  },
  {
    id: "other",
    label: "Other",
    shortLabel: "Other",
    description: "Scholarships, rental listings, marketplace chats, or general text.",
  },
] as const;

export const VALID_CATEGORY_IDS: readonly MessageCategory[] = [
  "recruitment",
  "email",
  "sms_chat",
  "other",
];

const VALID_ASSESSMENTS: readonly OverallAssessment[] = [
  "Potentially legitimate",
  "Needs verification",
  "Suspicious",
];

const VALID_LEVELS: readonly ConfidenceLevel[] = ["Low", "Medium", "High"];

export function isMessageCategory(value: unknown): value is MessageCategory {
  return (
    typeof value === "string" &&
    (VALID_CATEGORY_IDS as readonly string[]).includes(value)
  );
}

export function getCategoryLabel(category: MessageCategory): string {
  const match = MESSAGE_CATEGORIES.find((item) => item.id === category);
  return match ? match.label : "Other";
}

function asTrimmedString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

function asStringArray(value: unknown, maxItems: number, maxItemLen: number): string[] | null {
  if (!Array.isArray(value)) {
    return null;
  }
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") {
      return null;
    }
    const cleaned = item.trim();
    if (cleaned.length > 0) {
      result.push(cleaned.slice(0, maxItemLen));
    }
    if (result.length >= maxItems) {
      break;
    }
  }
  return result;
}

/**
 * Validates and normalizes the structured JSON payload returned by Gemini.
 * Returns null if required fields are missing or have invalid types.
 */
export function validateAnalysisResult(input: unknown): AnalysisResult | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const record = input as Record<string, unknown>;

  if (
    typeof record.overallAssessment !== "string" ||
    !(VALID_ASSESSMENTS as readonly string[]).includes(record.overallAssessment)
  ) {
    return null;
  }

  if (
    typeof record.riskScore !== "number" ||
    !Number.isFinite(record.riskScore)
  ) {
    return null;
  }
  const riskScore = Math.max(0, Math.min(100, Math.round(record.riskScore)));

  if (
    typeof record.confidence !== "string" ||
    !(VALID_LEVELS as readonly string[]).includes(record.confidence)
  ) {
    return null;
  }

  const summary = asTrimmedString(record.summary, 1200);
  if (!summary) {
    return null;
  }

  if (!Array.isArray(record.warningSigns)) {
    return null;
  }
  const warningSigns: WarningSign[] = [];
  for (const raw of record.warningSigns.slice(0, 12)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return null;
    }
    const w = raw as Record<string, unknown>;
    const title = asTrimmedString(w.title, 180);
    const evidence = asTrimmedString(w.evidence, 600);
    const explanation = asTrimmedString(w.explanation, 800);
    if (
      !title ||
      !evidence ||
      !explanation ||
      typeof w.severity !== "string" ||
      !(VALID_LEVELS as readonly string[]).includes(w.severity)
    ) {
      return null;
    }
    warningSigns.push({
      title,
      evidence,
      explanation,
      severity: w.severity as WarningSeverity,
    });
  }

  if (!Array.isArray(record.positiveSignals)) {
    return null;
  }
  const positiveSignals: PositiveSignal[] = [];
  for (const raw of record.positiveSignals.slice(0, 10)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return null;
    }
    const p = raw as Record<string, unknown>;
    const signal = asTrimmedString(p.signal, 180);
    const explanation = asTrimmedString(p.explanation, 800);
    if (!signal || !explanation) {
      return null;
    }
    positiveSignals.push({ signal, explanation });
  }

  const unknowns = asStringArray(record.unknowns, 10, 500);
  const recommendedActions = asStringArray(record.recommendedActions, 10, 500);
  if (!unknowns || !recommendedActions) {
    return null;
  }

  const suggestedReply =
    typeof record.suggestedReply === "string"
      ? record.suggestedReply.trim().slice(0, 1500)
      : "";

  return {
    overallAssessment: record.overallAssessment as OverallAssessment,
    riskScore,
    confidence: record.confidence as ConfidenceLevel,
    summary,
    warningSigns,
    positiveSignals,
    unknowns,
    recommendedActions,
    suggestedReply,
  };
}

export interface SampleMessage {
  id: string;
  title: string;
  subtitle: string;
  category: MessageCategory;
  content: string;
}

export const SAMPLE_MESSAGES: readonly SampleMessage[] = [
  {
    id: "professional-recruiter",
    title: "Structured recruiter outreach",
    subtitle: "Illustrative example · Names a role, process, and public careers portal",
    category: "recruitment",
    content: `Subject: Backend Engineering Internship (Summer) — Northbridge Logistics

Hi Priya,

Thank you for applying through our university career fair portal last week. I'm Daniel Park on the early-careers recruiting team at Northbridge Logistics.

Our engineering team reviewed your GitHub coursework on distributed queues and would like to invite you to an initial 25-minute introductory call with me before scheduling a technical interview.

Role overview:
- Position: Backend Engineering Intern (12 weeks, hybrid in Austin)
- Team: Shipment Event Platform (Python, PostgreSQL, Kafka)
- Compensation: Listed on the official posting at careers.northbridgelogistics.example/internships/2027-backend

If you're still interested, please reply directly to this email with two windows that work for you next Tuesday or Wednesday, or select a slot through our Greenhouse scheduling link referenced in your application confirmation email. No personal documents or financial information are needed at this stage.

Best regards,
Daniel Park
Early Careers Recruiter, Northbridge Logistics`,
  },
  {
    id: "upfront-fee",
    title: "Urgent upfront-fee offer",
    subtitle: "Illustrative example · Requests payment, quick decision, and off-platform chat",
    category: "recruitment",
    content: `CONGRATULATIONS!! You have been selected immediately for the Remote Data Operations Associate position with Global Axis Holdings.

Salary: $58/hour part-time (20 hours/week, flexible schedule, NO prior experience required and NO interview needed!).

Because we are finalizing payroll before 5:00 PM today, please confirm your seat right away. To activate your onboarding profile and ship your company laptop package, every new hire must submit a refundable $185 registration and background-check deposit via Zelle or prepaid gift card within 3 hours.

Do NOT reply to this email thread. Download Telegram immediately and message our HR Director @axis_hr_desk with your full name, home address, bank routing number for direct deposit setup, and payment receipt screenshot.

Slots close tonight and unconfirmed offers will be given to the next candidate.`,
  },
  {
    id: "ambiguous-opportunity",
    title: "Sparse, ambiguous outreach",
    subtitle: "Illustrative example · Limited details make authenticity hard to judge from text alone",
    category: "sms_chat",
    content: `Hi, I came across your profile and think you'd be a great fit for a flexible part-time research assistant project our small team is starting next month. Pay is competitive depending on experience and most work can be done remotely after a quick intro call. Can I send over a short brief? Let me know your email or WhatsApp when you get a chance. — Sam`,
  },
] as const;

export function formatAnalysisAsText(
  result: AnalysisResult,
  category: MessageCategory,
  model: string,
): string {
  const lines: string[] = [
    "InboxShield AI — Message Analysis",
    `Category: ${getCategoryLabel(category)}`,
    `Assessment: ${result.overallAssessment}`,
    `Heuristic Risk Score: ${result.riskScore}/100 (not a statistical probability of fraud)`,
    `Confidence: ${result.confidence}`,
    `Model: ${model}`,
    "",
    "Summary",
    result.summary,
  ];

  if (result.warningSigns.length > 0) {
    lines.push("", "Warning Signs");
    for (const item of result.warningSigns) {
      lines.push(`- [${item.severity}] ${item.title}`);
      lines.push(`  Evidence: "${item.evidence}"`);
      lines.push(`  Why it matters: ${item.explanation}`);
    }
  }

  if (result.positiveSignals.length > 0) {
    lines.push("", "Potentially Reassuring Signals");
    for (const item of result.positiveSignals) {
      lines.push(`- ${item.signal}: ${item.explanation}`);
    }
  }

  if (result.unknowns.length > 0) {
    lines.push("", "Unknown / Unverifiable from Text Alone");
    for (const item of result.unknowns) {
      lines.push(`- ${item}`);
    }
  }

  if (result.recommendedActions.length > 0) {
    lines.push("", "Recommended Next Steps");
    for (const item of result.recommendedActions) {
      lines.push(`- ${item}`);
    }
  }

  if (result.suggestedReply) {
    lines.push("", "Suggested Cautious Reply", result.suggestedReply);
  }

  lines.push(
    "",
    "Note: Text analysis alone cannot prove legitimacy or fraud. Verify important claims independently.",
  );

  return lines.join("\n");
}
