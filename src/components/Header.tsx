import { useState } from "react";
import { Menu, X } from "lucide-react";

interface HeaderProps {
  onJumpToAnalyzer: () => void;
}

const NAV_LINKS = [
  { href: "#analyzer", label: "Analyzer" },
  { href: "#examples", label: "Examples" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#limitations", label: "Limitations" },
] as const;

export function Header({ onJumpToAnalyzer }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleCtaClick = () => {
    setMobileMenuOpen(false);
    onJumpToAnalyzer();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 transition-colors hover:text-teal-300"
        >
          InboxShield AI
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-teal-400/70 hover:text-slate-50"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center shrink-0 md:flex">
          <button
            type="button"
            onClick={handleCtaClick}
            className="whitespace-nowrap shrink-0 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-teal-400 active:bg-teal-300 cursor-pointer"
          >
            Analyze Message
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 transition-colors hover:border-slate-700 hover:bg-slate-900 md:hidden cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#0B1120] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-teal-300"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={handleCtaClick}
              className="mt-3 w-full rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 cursor-pointer"
            >
              Analyze Message
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
