import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  HelpCircle,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  formatAnalysisAsText,
  getCategoryLabel,
  type AnalysisResult,
  type MessageCategory,
  type OverallAssessment,
  type WarningSeverity,
} from "../shared/types.ts";

interface AnalysisResultsProps {
  result: AnalysisResult;
  category: MessageCategory;
  model: string;
  analyzedAt: string;
}

function getAssessmentMeta(assessment: OverallAssessment) {
  switch (assessment) {
    case "Potentially legitimate":
      return {
        label: "Potentially legitimate",
        icon: ShieldCheck,
        textClass: "text-emerald-300",
        meterClass: "bg-emerald-400",
        surfaceClass: "border-emerald-500/30 bg-emerald-500/5",
        note: "Few text-based warning signs were found, though independent verification is still sensible before sharing sensitive details.",
      };
    case "Suspicious":
      return {
        label: "Suspicious",
        icon: ShieldAlert,
        textClass: "text-rose-300",
        meterClass: "bg-rose-400",
        surfaceClass: "border-rose-500/30 bg-rose-500/5",
        note: "Multiple or severe text-based warning signs were identified. Pause before replying, paying, or sharing personal data.",
      };
    default:
      return {
        label: "Needs verification",
        icon: AlertTriangle,
        textClass: "text-amber-300",
        meterClass: "bg-amber-400",
        surfaceClass: "border-amber-500/30 bg-amber-500/5",
        note: "The text lacks enough verifiable context—or mixes ordinary and concerning cues—so confirm details independently.",
      };
  }
}

function getSeverityTextClass(severity: WarningSeverity): string {
  switch (severity) {
    case "High":
      return "text-rose-300";
    case "Medium":
      return "text-amber-300";
    default:
      return "text-slate-300";
  }
}

function formatAnalyzedTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AnalysisResults({
  result,
  category,
  model,
  analyzedAt,
}: AnalysisResultsProps) {
  const [copiedFull, setCopiedFull] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const meta = getAssessmentMeta(result.overallAssessment);
  const AssessmentIcon = meta.icon;

  const copyText = async (
    text: string,
    setFlag: (val: boolean) => void,
  ): Promise<void> => {
    setCopyError(null);
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.focus();
        helper.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(helper);
        if (!ok) {
          throw new Error("Copy command rejected");
        }
      }
      setFlag(true);
      window.setTimeout(() => setFlag(false), 2200);
    } catch {
      setCopyError("Clipboard access was blocked by your browser. Please select and copy the text manually.");
    }
  };

  const handleCopyFull = () => {
    const formatted = formatAnalysisAsText(result, category, model);
    void copyText(formatted, setCopiedFull);
  };

  const handleCopyReply = () => {
    if (!result.suggestedReply) return;
    void copyText(result.suggestedReply, setCopiedReply);
  };

  return (
    <div
      aria-live="polite"
      className="space-y-8"
    >
      {/* Primary assessment summary band */}
      <div className={`rounded-xl border p-5 sm:p-6 ${meta.surfaceClass}`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>{getCategoryLabel(category)}</span>
              <span aria-hidden="true">·</span>
              <span>Confidence: {result.confidence}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Analyzed {formatAnalyzedTime(analyzedAt)}</span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <AssessmentIcon
                className={`h-6 w-6 shrink-0 ${meta.textClass}`}
                aria-hidden="true"
              />
              <h3 className={`font-display text-2xl font-bold tracking-tight ${meta.textClass}`}>
                {meta.label}
              </h3>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              {result.summary}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {meta.note}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-4 lg:w-64 lg:items-end">
            <div className="w-full">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Heuristic risk score
                </span>
                <span className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">
                  {result.riskScore}
                  <span className="text-sm font-normal text-slate-400">/100</span>
                </span>
              </div>
              <div
                role="meter"
                aria-label="Heuristic risk score out of 100"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={result.riskScore}
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-opacity duration-200 ${meta.meterClass}`}
                  style={{ width: `${result.riskScore}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-snug text-slate-400">
                Qualitative text-indicator scale, not a statistical probability of fraud.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyFull}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-600 hover:bg-slate-800 cursor-pointer lg:w-auto"
            >
              {copiedFull ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  Analysis copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy full analysis
                </>
              )}
            </button>
          </div>
        </div>

        {copyError && (
          <p role="alert" className="mt-4 text-xs text-amber-300">
            {copyError}
          </p>
        )}
      </div>

      {/* Warning signs */}
      <section aria-labelledby="heading-warning-signs" className="border-t border-slate-800 pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4
            id="heading-warning-signs"
            className="font-display text-lg font-semibold text-slate-100"
          >
            Warning signs found in text
          </h4>
          <span className="text-xs text-slate-400 tabular-nums">
            {result.warningSigns.length}{" "}
            {result.warningSigns.length === 1 ? "item" : "items"}
          </span>
        </div>

        {result.warningSigns.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No clear warning signs were established directly from the supplied text.
            Still verify identities and links through official channels before acting.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-800/80">
            {result.warningSigns.map((sign, index) => (
              <div key={`${sign.title}-${index}`} className="py-4 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-sm font-semibold text-slate-100 sm:text-base">
                    {sign.title}
                  </p>
                  <span className={`text-xs font-medium ${getSeverityTextClass(sign.severity)}`}>
                    Severity: {sign.severity}
                  </span>
                </div>
                <p className="mt-2 font-mono text-xs leading-relaxed text-slate-300 break-words bg-slate-900/70 rounded-md px-3 py-2">
                  “{sign.evidence}”
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {sign.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Two-column balance: reassuring signals vs unknowns */}
      <div className="grid gap-8 border-t border-slate-800 pt-6 md:grid-cols-2 md:gap-10">
        <section aria-labelledby="heading-positive-signals">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h4
              id="heading-positive-signals"
              className="font-display text-lg font-semibold text-slate-100"
            >
              Potentially reassuring signals
            </h4>
          </div>
          {result.positiveSignals.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No notably reassuring cues stood out in the supplied text alone.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {result.positiveSignals.map((item, index) => (
                <li key={`${item.signal}-${index}`}>
                  <p className="text-sm font-semibold text-slate-200">
                    {item.signal}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">
                    {item.explanation}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="heading-unknowns">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-teal-400" aria-hidden="true" />
            <h4
              id="heading-unknowns"
              className="font-display text-lg font-semibold text-slate-100"
            >
              Cannot be verified from text alone
            </h4>
          </div>
          {result.unknowns.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              Sender identity, email headers, and live domain ownership were not
              verified externally.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-300">
              {result.unknowns.map((item, index) => (
                <li key={`${item.slice(0, 24)}-${index}`} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recommended actions */}
      <section aria-labelledby="heading-actions" className="border-t border-slate-800 pt-6">
        <h4
          id="heading-actions"
          className="font-display text-lg font-semibold text-slate-100"
        >
          Recommended next steps
        </h4>
        {result.recommendedActions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            Verify the sender independently through an official website or contact
            directory before replying or clicking any links.
          </p>
        ) : (
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
            {result.recommendedActions.map((action, index) => (
              <li key={`${action.slice(0, 24)}-${index}`} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold text-teal-400 tabular-nums pt-0.5 shrink-0">
                  {String(index + 1).padStart(2, "0")}.
                </span>
                <span>{action}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Suggested cautious reply */}
      {result.suggestedReply && (
        <section aria-labelledby="heading-reply" className="border-t border-slate-800 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-teal-400" aria-hidden="true" />
              <h4
                id="heading-reply"
                className="font-display text-lg font-semibold text-slate-100"
              >
                Suggested cautious reply
              </h4>
            </div>
            <button
              type="button"
              onClick={handleCopyReply}
              className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 cursor-pointer"
            >
              {copiedReply ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  Reply copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy reply
                </>
              )}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Review before sending. Never include personal documents, passwords,
            or payment details.
          </p>
          <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-[#0D1526] p-4 font-sans text-sm leading-relaxed text-slate-200">
            {result.suggestedReply}
          </pre>
        </section>
      )}

      {/* Quiet provenance footer */}
      <p className="border-t border-slate-800/80 pt-4 text-xs leading-relaxed text-slate-500">
        Model: {model} · Analysis evaluates pasted text only; no sender identity,
        domain reputation, website, or attachment checks were executed.
      </p>
    </div>
  );
}
