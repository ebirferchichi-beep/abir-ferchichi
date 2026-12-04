import { BarChart3, BookMarked, BookOpen, Moon, Plus, Settings, Sun } from 'lucide-react';
import type { AppView } from '../types/book';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenAddBook: () => void;
  onOpenSettings: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  totalBooks: number;
}

const NAV_ITEMS: { id: AppView; label: string; icon: typeof BookOpen }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BookOpen },
  { id: 'library', label: 'My Library', icon: BookMarked },
  { id: 'stats', label: 'Reading Stats', icon: BarChart3 },
];

export function Navbar({
  activeView,
  onChangeView,
  onOpenAddBook,
  onOpenSettings,
  theme,
  onToggleTheme,
  totalBooks,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--paper-border)] bg-[var(--paper-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onChangeView('dashboard')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#BDD3C3] bg-[var(--pastel-sage-bg)] text-[var(--pastel-sage-text)] shadow-xs transition-transform group-hover:scale-105 dark:border-[#496A54]">
            <BookOpen className="h-4.5 w-4.5" />
          </span>
          <div>
            <span className="font-serif text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Folio
            </span>
            <span className="hidden text-xs text-[var(--ink-secondary)] sm:block">
              Personal Reading Journal
            </span>
          </div>
        </button>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-[var(--paper-border)] bg-[var(--paper-card)] p-1 shadow-xs md:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeView(id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
                {id === 'library' && (
                  <span className="rounded-full bg-[var(--paper-bg)]/80 px-1.5 py-0.5 text-[11px] leading-none text-[var(--ink-secondary)]">
                    {totalBooks}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddBook}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#BDD3C3] bg-[var(--pastel-sage-bg)] px-3.5 py-2 text-sm font-semibold text-[var(--pastel-sage-text)] shadow-xs transition-all hover:brightness-95 active:scale-[0.98] dark:border-[#496A54]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Book</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            title="Settings & Backup"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)] transition-colors hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[var(--paper-border)] bg-[var(--paper-card)] px-2 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeView(id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)]'
                  : 'text-[var(--ink-secondary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
