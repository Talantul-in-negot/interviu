import { Suspense, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { useAppStore } from '../store/useAppStore';
import { QuestionsGate } from './QuestionsGate';
import { DOMAINS, isDomainId } from '../data/domains';

const NAV = [
  { to: '/', label: 'Acasă', end: true },
  { to: '/flashcards', label: 'Flashcard-uri' },
  { to: '/browse', label: 'Caută' },
  { to: '/mock', label: 'Interviu simulat' },
  { to: '/dashboard', label: 'Progres' },
  { to: '/my-questions', label: 'Întrebările mele' },
  { to: '/settings', label: 'Setări' },
];

function DomainSelect({ className = '' }: { className?: string }) {
  const domain = useAppStore((s) => s.domain);
  const setDomain = useAppStore((s) => s.setDomain);
  return (
    <select
      aria-label="Domeniu"
      value={domain}
      onChange={(e) => isDomainId(e.target.value) && setDomain(e.target.value)}
      className={`focus-ring rounded-full border border-mint-400 bg-white px-3 py-1.5 text-sm font-semibold text-mint-800 dark:border-mint-600 dark:bg-mint-900 dark:text-mint-100 ${className}`}
    >
      {DOMAINS.map((d) => (
        <option key={d.id} value={d.id}>
          {d.label}
        </option>
      ))}
    </select>
  );
}

const THEME_ICON: Record<string, string> = { light: '☀️', dark: '🌙', system: '🖥️' };

export function Layout() {
  const { theme, cycleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const domain = useAppStore((s) => s.domain);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `focus-ring rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-mint-600 text-white'
        : 'text-mint-800 hover:bg-mint-200/70 dark:text-mint-100 dark:hover:bg-mint-800/60'
    }`;

  return (
    <div className="min-h-screen text-mint-900 dark:text-mint-50">
      <a
        href="#main-content"
        onClick={(e) => {
          e.preventDefault(); // the app's routes live in the hash, so following the link would look like a missing page
          document.getElementById('main-content')?.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-mint-900"
      >
        Sari la conținut
      </a>
      <header className="sticky top-0 z-30 border-b border-mint-200/70 bg-mint-50/90 backdrop-blur dark:border-mint-800 dark:bg-mint-950/90">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
          <span className="flex-1 text-lg font-bold tracking-tight sm:flex-none">InterviewPrep</span>
          <DomainSelect className="hidden sm:block" />
          <nav aria-label="Navigare principală" className="ml-4 hidden flex-1 flex-wrap gap-1 sm:flex">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={cycleTheme}
            className="focus-ring rounded-full border border-mint-300 px-3 py-1.5 text-sm dark:border-mint-700"
            aria-label={`Temă curentă: ${theme}. Apasă pentru a schimba.`}
            title={`Temă: ${theme}`}
          >
            {THEME_ICON[theme]}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
            className="focus-ring rounded-full border border-mint-300 px-3 py-1.5 text-sm dark:border-mint-700 sm:hidden"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
        <div className="px-4 pb-2 sm:hidden">
          <DomainSelect className="w-full" />
        </div>
        {menuOpen && (
          <nav
            id="mobile-nav"
            aria-label="Navigare principală (mobil)"
            className="flex flex-col gap-1 border-t border-mint-200/70 px-4 py-3 sm:hidden dark:border-mint-800"
          >
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkClass}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 focus:outline-none">
        <QuestionsGate key={domain} domain={domain}>
          <Suspense fallback={<p role="status" className="py-10 text-center">Se încarcă…</p>}>
            <Outlet />
          </Suspense>
        </QuestionsGate>
      </main>
    </div>
  );
}
