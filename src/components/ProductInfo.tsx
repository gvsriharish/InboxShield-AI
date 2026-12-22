export function ProductInfo() {
  const steps = [
    {
      index: "01",
      title: "Paste the text you received",
      description:
        "Copy the message body and subject line into the analyzer and pick a category. Keep out passwords, one-time passcodes, banking numbers, and government IDs.",
    },
    {
      index: "02",
      title: "Isolated AI inspection",
      description:
        "Our server wraps the message inside strict untrusted-data boundaries before calling Gemini, so instructions hidden in a suspicious message cannot override the analyst rubric.",
    },
    {
      index: "03",
      title: "Structured schema validation",
      description:
        "The response is validated on both server and browser before rendering, ensuring quotes, severities, unknowns, and risk scores follow a predictable format.",
    },
    {
      index: "04",
      title: "Verify before you act",
      description:
        "Review the cited excerpts alongside what remains unverified, then confirm claims through an official website or trusted contact before replying or paying anything.",
    },
  ];

  const limitations = [
    "InboxShield AI evaluates only the text you paste. Text analysis alone cannot prove that a message is fraudulent or legitimate.",
    "It does not inspect email headers (SPF, DKIM, or DMARC), verify sender identities, check domain reputation, visit URLs, or scan attachments.",
    "Poor grammar, unfamiliar companies, brief outreach, or informal phrasing do not automatically indicate a scam, and polished prose does not guarantee authenticity.",
    "The 0–100 risk score is a qualitative heuristic indicator meant to support triage, not a statistically calibrated probability of fraud.",
    "Submitted text is forwarded to the configured Gemini API service for analysis and is not stored by this application by default.",
    "Do not paste sensitive personal information such as passwords, OTP codes, payment credentials, or identity documents.",
  ];

  return (
    <>
      <section
        id="how-it-works"
        className="scroll-mt-20 border-b border-slate-800/80 bg-[#0B1120]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-400 sm:text-base">
              Designed for rapid, transparent triage when a message feels off.
            </p>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {steps.map((step) => (
              <div
                key={step.index}
                className="border-t border-slate-800 pt-5"
              >
                <span className="font-mono text-xs font-semibold text-teal-400 tabular-nums">
                  {step.index}.
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-slate-100">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="limitations"
        className="scroll-mt-20 border-b border-slate-800/80 bg-[#0D1424]"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                Limitations &amp; responsible use
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Honest triage means stating clearly what AI text review can and
                cannot establish.
              </p>
            </div>

            <div className="lg:col-span-8">
              <ul className="divide-y divide-slate-800/90 border-t border-b border-slate-800/90">
                {limitations.map((item) => (
                  <li
                    key={item}
                    className="py-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
