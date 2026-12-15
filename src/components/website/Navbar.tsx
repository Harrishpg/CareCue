import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'problem', label: 'Problem' },
  { id: 'solution', label: 'Solution' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'team', label: 'Team' },
];

export function Navbar() {
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0.05 }
    );

    for (const sec of SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="flex items-center gap-2.5 shrink-0"
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B2545] text-[#13A89E]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path
                d="M6.5 10.5a5.5 5.5 0 1 1 10.4 2.5c-.6 1.2-1.9 2-2.2 3.3-.2.9-.8 1.7-1.7 1.7a1.5 1.5 0 0 1-1.5-1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M9.5 10.5a2.5 2.5 0 0 1 4.5-1.4" strokeLinecap="round" />
              <path d="M19.5 8.5c1.1 1.6 1.1 4.4 0 6" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-[#0B2545] whitespace-nowrap">
            CareCue
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav aria-label="Website navigation" className="hidden md:flex items-center gap-7">
          {SECTIONS.map((sec) => {
            const active = activeId === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(sec.id);
                }}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
                  active
                    ? 'border-[#13A89E] text-[#0B2545]'
                    : 'border-transparent text-slate-600 hover:text-[#0B2545]'
                }`}
              >
                {sec.label}
              </a>
            );
          })}
        </nav>

        {/* Primary CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/app"
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#13A89E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0f8f86] whitespace-nowrap shrink-0"
          >
            Open monitor
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#0B2545] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-2">
            {SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(sec.id);
                }}
                className={`rounded-lg px-3 py-2 text-sm font-medium ${
                  activeId === sec.id
                    ? 'bg-[#13A89E]/10 text-[#0B2545]'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {sec.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
