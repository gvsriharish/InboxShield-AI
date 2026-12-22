import { type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, Loader2, RotateCcw, SearchCheck } from "lucide-react";
import {
  MAX_MESSAGE_LENGTH,
  MESSAGE_CATEGORIES,
  SAMPLE_MESSAGES,
  type AnalysisResult,
  type MessageCategory,
  type SampleMessage,
} from "../shared/types.ts";
import { AnalysisResults } from "./AnalysisResults.tsx";

interface AnalyzerWorkspaceProps {
  message: string;
  category: MessageCategory;
  isLoading: boolean;
  error: string | null;
  activeSampleId: string | null;
  result: AnalysisResult | null;
  resultMeta: { category: MessageCategory; model: string; analyzedAt: string } | null;
  onMessageChange: (value: string) => void;
  onCategoryChange: (value: MessageCategory) => void;
  onLoadSample: (sample: SampleMessage) => void;
  onAnalyze: () => void;
  onClear: () => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  resultsRef: React.RefObject<HTMLDivElement | null>;
}

export function AnalyzerWorkspace({
  message,
  category,
  isLoading,
  error,
  activeSampleId,
  result,
  resultMeta,
  onMessageChange,
  onCategoryChange,
  onLoadSample,
  onAnalyze,
  onClear,
  textareaRef,
  resultsRef,
}: AnalyzerWorkspaceProps) {
  const charCount = message.length;
  const nearLimit = charCount > MAX_MESSAGE_LENGTH * 0.9;
  const overLimit = charCount > MAX_MESSAGE_LENGTH;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAnalyze();
  };

  return (
    <section
      id="analyzer"
      className="scroll-mt-16 border-b border-slate-800/80 bg-[#0D1424]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl [text-wrap:balance]">
            Message analyzer
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400 sm:text-base">
            Paste the full text of a suspicious message below, pick the closest
            category, and run a live analysis. Avoid pasting passwords, OTP
            codes, bank details, or ID numbers.
          </p>
        </div>

        {/* Analyzer input surface */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 rounded-xl border border-slate-800 bg-[#111A2E] p-5 sm:p-6"
        >
          <div>
            <label
              id="category-label"
              className="block text-sm font-semibold text-slate-200"
            >
              Message category
            </label>
            <div
              role="radiogroup"
              aria-labelledby="category-label"
              className="mt-3 flex flex-wrap gap-2"
            >
              {MESSAGE_CATEGORIES.map((item) => {
                const isActive = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => onCategoryChange(item.id)}
                    className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? "border-teal-400 bg-teal-500/15 text-teal-200"
                        : "border-slate-700/90 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-slate-100"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="message-input"
                className="text-sm font-semibold text-slate-200"
              >
                Message content
              </label>
              <span
                aria-live="polite"
                className={`font-mono text-xs tabular-nums ${
                  overLimit
                    ? "text-rose-400"
                    : nearLimit
                      ? "text-amber-300"
                      : "text-slate-400"
                }`}
              >
                {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()} characters
              </span>
            </div>

            <textarea
              ref={textareaRef}
              id="message-input"
              value={message}
              onChange={(event) => onMessageChange(event.target.value)}
              rows={9}
              placeholder="Paste the email, recruiter message, job offer, or SMS text here (include subject line if available)..."
              aria-invalid={Boolean(error) || overLimit}
              aria-describedby={error ? "analyzer-error" : "analyzer-hint"}
              className="mt-2.5 w-full resize-y rounded-lg border border-slate-700 bg-[#0B1120] px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition-colors focus:border-teal-400 focus:outline-none sm:text-[15px]"
            />

            <p id="analyzer-hint" className="mt-2 text-xs text-slate-400">
              {activeSampleId
                ? "Illustrative example loaded. Clicking Analyze Message sends this text to the Gemini API for live evaluation."
                : "Treat pasted URLs as plain text. InboxShield AI does not visit links or download attachments."}
            </p>
          </div>

          {error && (
            <div
              id="analyzer-error"
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-teal-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-teal-400 active:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing message...
                  </>
                ) : (
                  <>
                    <SearchCheck className="h-4 w-4" aria-hidden="true" />
                    Analyze Message
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClear}
                disabled={isLoading && !message && !result}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-transparent px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800/70 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Shortcut: Ctrl/Cmd + Enter to analyze
            </p>
          </div>
        </form>

        {/* Results region */}
        <div
          ref={resultsRef}
          className="mt-10 scroll-mt-24"
          aria-label="Analysis results"
        >
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-slate-800 bg-[#111A2E] p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 text-teal-300">
                <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                <p className="font-display text-base font-semibold">
                  Evaluating text evidence with Gemini...
                </p>
              </div>
              <p className="mt-2 text-sm text-slate-400">
                Checking for payment requests, urgency cues, channel shifts,
                reassuring signals, and details that require outside verification.
              </p>
              <div className="mt-6 space-y-3" aria-hidden="true">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-slate-800" />
              </div>
            </div>
          )}

          {!isLoading && result && resultMeta && (
            <div className="rounded-xl border border-slate-800 bg-[#111A2E] p-5 sm:p-7">
              <AnalysisResults
                result={result}
                category={resultMeta.category}
                model={resultMeta.model}
                analyzedAt={resultMeta.analyzedAt}
              />
            </div>
          )}

          {!isLoading && !result && (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#0B1120]/60 p-6 sm:p-8">
              <p className="font-display text-base font-semibold text-slate-200">
                Your report will appear here
              </p>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-slate-400">
                After analyzing a message, you will see an overall assessment, a
                heuristic risk score with context, quoted warning signs,
                potentially reassuring cues, facts that cannot be confirmed from
                text alone, practical next steps, and an optional cautious reply.
              </p>
            </div>
          )}
        </div>

        {/* Illustrative demo examples */}
        <div
          id="examples"
          className="mt-14 scroll-mt-24 border-t border-slate-800/90 pt-12"
        >
          <div className="max-w-2xl">
            <h3 className="font-display text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
              Try an illustrative example
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Select a sample below to load it into the analyzer. None of these
              examples have prewritten results—each one is evaluated live through
              the Gemini API when you click Analyze Message.
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SAMPLE_MESSAGES.map((sample) => {
              const isSelected = activeSampleId === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onLoadSample(sample)}
                  className={`group flex h-full flex-col justify-between rounded-xl border p-5 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? "border-teal-400/70 bg-teal-500/10"
                      : "border-slate-800 bg-[#111A2E] hover:border-slate-700 hover:bg-[#141E35]"
                  }`}
                >
                  <div>
                    <p className="text-xs text-slate-400">
                      {sample.subtitle}
                    </p>
                    <p className="mt-2 font-display text-base font-semibold text-slate-100">
                      {sample.title}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                      {sample.content}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                    <span>{isSelected ? "Loaded in analyzer" : "Load into analyzer"}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
