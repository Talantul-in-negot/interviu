import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { RobotMascot } from './RobotMascot';
import { AskAssistant } from './AskAssistant';
import { useTheme } from '../hooks/useTheme';
import { useAssistantUi } from '../store/useAssistantUi';

const NAV = [
  { to: '/', label: 'Acasă', end: true },
  { to: '/flashcards', label: 'Flashcard-uri' },
  { to: '/browse', label: 'Caută' },
  { to: '/mock', label: 'Interviu simulat' },
  { to: '/dashboard', label: 'Progres' },
  { to: '/my-questions', label: 'Întrebările mele' },
  { to: '/settings', label: 'Setări' },
];

const THEME_ICON: Record<string, string> = { light: '☀️', dark: '🌙', system: '🖥️' };

export function Layout() {
  const { theme, cycleTheme } = useTheme();
  const assistantOpen = useAssistantUi((s) => s.open);
  const openAssistant = useAssistantUi((s) => s.openAssistant);
  const closeAssistant = useAssistantUi((s) => s.closeAssistant);
  const [menuOpen, setMenuOpen] = useState(false);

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
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-mint-900"
      >
        Sari la conținut
      </a>
      <header className="sticky top-0 z-30 border-b border-mint-200/70 bg-mint-50/90 backdrop-blur dark:border-mint-800 dark:bg-mint-950/90">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2">
          <RobotMascot size={40} className="shrink-0" onClick={openAssistant} />
          <span className="flex-1 text-lg font-bold tracking-tight sm:flex-none">InterviewPrep</span>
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
      <main id="main-content" className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      <AskAssistant open={assistantOpen} onClose={closeAssistant} />
    </div>
  );
}
