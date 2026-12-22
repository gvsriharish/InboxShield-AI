import { useState } from "react";
import { ArrowDown, Lock, ShieldCheck } from "lucide-react";

interface HeroProps {
  onJumpToAnalyzer: () => void;
  onSelectFirstExample: () => void;
}

const HERO_IMAGE_PATH = "/src/assets/images/hero_shield_visual_1797927674656.jpg";

export function Hero({ onJumpToAnalyzer, onSelectFirstExample }: HeroProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section
      id="top"
      className="border-b border-slate-800/80 bg-[#0B1120]"
    >
      <div className="mx-auto max-w-[1200px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20 lg:pb-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="mb-4 text-sm font-medium tracking-wide text-teal-400">
              InboxShield AI · Text-based message risk triage
            </p>
            <h1 className="max-w-2xl text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-slate-50 [text-wrap:balance]">
              Pause. Analyze. Respond with confidence.
            </h1>
            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-slate-300 sm:text-lg">
              Before replying to an unexpected recruiter email, urgent job offer,
              or unfamiliar text, paste it below. InboxShield AI highlights
              specific excerpts that raise concern, separates evidence from what
              cannot be verified, and suggests safe next steps.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpToAnalyzer}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-teal-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-teal-400 active:bg-teal-300 cursor-pointer"
              >
                Analyze a Message
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onSelectFirstExample}
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-transparent px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-900/70 hover:text-slate-50 cursor-pointer"
              >
                Try an Example
              </button>
            </div>

            <div className="mt-8 flex items-start gap-2.5 text-sm text-slate-400">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" aria-hidden="true" />
              <p className="max-w-[60ch] leading-relaxed">
                Privacy notice: Submitted text is sent to our server-side Gemini
                API strictly for analysis and is not stored by this app. Do not
                paste passwords, OTP codes, banking numbers, or government IDs.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-800 bg-[#111A2E] sm:h-80 lg:h-full lg:min-h-[340px]">
              {!imageFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Abstract dark smoked glass prisms and brushed slate illuminated by subtle teal edge light"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F1B33] via-[#111A2E] to-[#0B2A30] p-6 text-center">
                  <ShieldCheck className="mb-3 h-10 w-10 text-teal-400/90" aria-hidden="true" />
                  <p className="font-display text-sm font-semibold text-slate-200">
                    InboxShield AI
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Evidence-backed message triage
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/70 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>

        {/* Three concise highlights laid out cleanly with hairline dividers */}
        <div className="mt-12 grid gap-8 border-t border-slate-800/90 pt-8 md:grid-cols-3 md:gap-10">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Evidence-backed excerpts
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Every warning sign quotes the exact phrase from your message so
              you can inspect the reasoning directly instead of trusting a black
              box label.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Honest about uncertainty
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Text alone cannot confirm a sender or domain. Reports separate
              what the message shows from facts that still require independent
              checks.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Safe, practical next steps
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Get clear verification steps and an optional cautious reply that
              asks for official proof without sharing sensitive information.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
