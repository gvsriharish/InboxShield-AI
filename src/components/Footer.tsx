export function Footer() {
  return (
    <footer className="bg-[#0B1120]">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="font-display text-base font-bold tracking-tight text-slate-100">
            InboxShield AI
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Pause. Analyze. Respond with confidence. · Built for Larpathon Hackathon
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-400"
        >
          <a href="#analyzer" className="transition-colors hover:text-slate-100">
            Analyzer
          </a>
          <a href="#examples" className="transition-colors hover:text-slate-100">
            Examples
          </a>
          <a href="#how-it-works" className="transition-colors hover:text-slate-100">
            How it works
          </a>
          <a href="#limitations" className="transition-colors hover:text-slate-100">
            Limitations
          </a>
        </nav>
      </div>
    </footer>
  );
}
