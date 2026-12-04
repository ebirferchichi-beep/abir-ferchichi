import { BookCheck, BookOpen, Quote, Star } from 'lucide-react';
import type { Book, TrackerSettings } from '../types/book';
import { SHELF_META, SHELF_ORDER } from '../utils/bookHelpers';

interface StatsViewProps {
  books: Book[];
  settings: TrackerSettings;
  onSelectBook: (book: Book) => void;
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function StatsView({ books, settings, onSelectBook }: StatsViewProps) {
  const finishedBooks = books.filter((b) => b.shelf === 'finished');
  const finishedInYear = finishedBooks.filter((b) =>
    b.finishDate?.startsWith(String(settings.goalYear)),
  );

  const totalPagesRead = books.reduce((sum, book) => {
    if (book.shelf === 'finished' && book.totalPages) return sum + book.totalPages;
    return sum + (book.currentPage || 0);
  }, 0);

  const ratedBooks = books.filter((b) => typeof b.rating === 'number');
  const avgRating =
    ratedBooks.length > 0
      ? (ratedBooks.reduce((s, b) => s + (b.rating ?? 0), 0) / ratedBooks.length).toFixed(2)
      : '—';

  // Monthly finished breakdown for goalYear
  const monthlyCounts = Array.from({ length: 12 }, () => 0);
  for (const book of finishedInYear) {
    if (!book.finishDate) continue;
    const parts = book.finishDate.split('-');
    const monthIndex = Number(parts[1]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      monthlyCounts[monthIndex] += 1;
    }
  }
  const maxMonthCount = Math.max(1, ...monthlyCounts);

  // Genre distribution across all books
  const genreMap = new Map<string, number>();
  for (const book of books) {
    for (const genre of book.genres) {
      genreMap.set(genre, (genreMap.get(genre) ?? 0) + 1);
    }
  }
  const topGenres = Array.from(genreMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxGenreCount = topGenres[0]?.[1] ?? 1;

  const quoteEntries = books.flatMap((book) =>
    book.quotes.map((quote, idx) => ({ book, quote, key: `${book.id}-${idx}` })),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
          Reading Stats
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          A gentle overview of your shelves, yearly pace, genres, and saved lines.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#BDD3C3] bg-[var(--pastel-sage-bg)] p-5 dark:border-[#496A54]">
          <div className="flex items-center justify-between text-[var(--pastel-sage-text)]">
            <span className="text-xs font-semibold tracking-wider uppercase">Total Library</span>
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[var(--pastel-sage-text)]">
            {books.length}
          </p>
          <p className="mt-1 text-xs text-[var(--pastel-sage-text)]/80">
            Books tracked across 4 shelves
          </p>
        </div>

        <div className="rounded-3xl border border-[#EAD4AD] bg-[var(--pastel-butter-bg)] p-5 dark:border-[#7B5D2E]">
          <div className="flex items-center justify-between text-[var(--pastel-butter-text)]">
            <span className="text-xs font-semibold tracking-wider uppercase">
              Finished in {settings.goalYear}
            </span>
            <BookCheck className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[var(--pastel-butter-text)]">
            {finishedInYear.length}
          </p>
          <p className="mt-1 text-xs text-[var(--pastel-butter-text)]/80">
            Goal: {settings.yearlyGoal} books
          </p>
        </div>

        <div className="rounded-3xl border border-[#CCC5EC] bg-[var(--pastel-lavender-bg)] p-5 dark:border-[#5C548E]">
          <div className="flex items-center justify-between text-[var(--pastel-lavender-text)]">
            <span className="text-xs font-semibold tracking-wider uppercase">Pages Logged</span>
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[var(--pastel-lavender-text)]">
            {totalPagesRead.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[var(--pastel-lavender-text)]/80">
            Completed & in-progress pages
          </p>
        </div>

        <div className="rounded-3xl border border-[#EBC6C2] bg-[var(--pastel-rose-bg)] p-5 dark:border-[#7A4B47]">
          <div className="flex items-center justify-between text-[var(--pastel-rose-text)]">
            <span className="text-xs font-semibold tracking-wider uppercase">Average Rating</span>
            <Star className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[var(--pastel-rose-text)]">
            {avgRating}
          </p>
          <p className="mt-1 text-xs text-[var(--pastel-rose-text)]/80">
            Across {ratedBooks.length} rated book{ratedBooks.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Monthly Breakdown + Shelf Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-6 shadow-xs lg:col-span-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                Books Finished by Month ({settings.goalYear})
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                Based on each book’s finish date
              </p>
            </div>
            <span className="rounded-full bg-[var(--pastel-sage-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--pastel-sage-text)]">
              {finishedInYear.length} total
            </span>
          </div>

          <div className="grid h-44 grid-cols-12 items-end gap-2 pt-4">
            {monthlyCounts.map((count, idx) => {
              const heightPct = count > 0 ? Math.max(16, Math.round((count / maxMonthCount) * 100)) : 6;
              return (
                <div key={MONTH_LABELS[idx]} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
                    {count > 0 ? count : ''}
                  </span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      title={`${MONTH_LABELS[idx]}: ${count} book${count === 1 ? '' : 's'}`}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
                        count > 0
                          ? idx % 2 === 0
                            ? 'bg-[var(--pastel-sage-accent)]'
                            : 'bg-[var(--pastel-lavender-accent)]'
                          : 'bg-[var(--paper-muted)]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--ink-secondary)]">{MONTH_LABELS[idx]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Shelf & Top Genres */}
        <div className="space-y-6 rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-6 shadow-xs lg:col-span-5">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
              Shelves & Top Genres
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {SHELF_ORDER.map((shelf) => {
                const count = books.filter((b) => b.shelf === shelf).length;
                const meta = SHELF_META[shelf];
                return (
                  <div
                    key={shelf}
                    className={`rounded-2xl px-3 py-2.5 ${meta.badgeStyle}`}
                  >
                    <p className="font-serif text-xl font-semibold">{count}</p>
                    <p className="text-xs font-medium">{meta.label}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--paper-border)] pt-4">
            <p className="mb-3 text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Most Read Genres
            </p>
            {topGenres.length === 0 ? (
              <p className="text-xs text-[var(--ink-secondary)]">
                Add genre tags to your books to see genre stats here.
              </p>
            ) : (
              <div className="space-y-2.5">
                {topGenres.map(([genre, count]) => (
                  <div key={genre} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[var(--ink-primary)]">{genre}</span>
                      <span className="text-[var(--ink-secondary)]">
                        {count} book{count === 1 ? '' : 's'}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--paper-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--pastel-sky-accent)]"
                        style={{ width: `${Math.round((count / maxGenreCount) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Commonplace Quote Wall */}
      <section className="rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <Quote className="h-4 w-4 text-[var(--pastel-rose-accent)]" />
          <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
            Saved Quotes ({quoteEntries.length})
          </h2>
        </div>

        {quoteEntries.length === 0 ? (
          <p className="text-sm text-[var(--ink-secondary)]">
            No quotes saved yet. Open any book to jot down memorable passages.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {quoteEntries.map(({ book, quote, key }) => (
              <button
                key={key}
                type="button"
                onClick={() => onSelectBook(book)}
                className="flex flex-col justify-between rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/70 p-4 text-left transition-colors hover:bg-[var(--paper-muted)]/60"
              >
                <p className="font-serif text-base leading-relaxed italic text-[var(--ink-primary)]">
                  “{quote}”
                </p>
                <p className="mt-3 text-xs text-[var(--ink-secondary)]">
                  — <strong className="font-semibold text-[var(--ink-primary)]">{book.title}</strong>, {book.author}
                </p>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
