import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Plus,
  Quote,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import type { AppView, Book, ShelfStatus, TrackerSettings } from '../types/book';
import { formatReadableDate, getBookProgressPercent } from '../utils/bookHelpers';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

interface DashboardViewProps {
  books: Book[];
  settings: TrackerSettings;
  hasSampleBooks: boolean;
  onSelectBook: (book: Book) => void;
  onUpdateProgress: (id: string, value: number, mode: 'page' | 'percent') => void;
  onMoveShelf: (id: string, nextShelf: ShelfStatus) => void;
  onOpenAddBook: () => void;
  onOpenSettings: () => void;
  onClearSamples: () => void;
  onNavigate: (view: AppView) => void;
}

export function DashboardView({
  books,
  settings,
  hasSampleBooks,
  onSelectBook,
  onUpdateProgress,
  onMoveShelf,
  onOpenAddBook,
  onOpenSettings,
  onClearSamples,
  onNavigate,
}: DashboardViewProps) {
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [pageDraft, setPageDraft] = useState('');

  const currentlyReading = books.filter((b) => b.shelf === 'currently_reading');
  const wantToRead = books.filter((b) => b.shelf === 'want_to_read');
  const finishedBooks = books.filter((b) => b.shelf === 'finished');

  const finishedInGoalYear = finishedBooks.filter((b) =>
    b.finishDate?.startsWith(String(settings.goalYear)),
  );
  const goalPercent =
    settings.yearlyGoal > 0
      ? Math.min(100, Math.round((finishedInGoalYear.length / settings.yearlyGoal) * 100))
      : 0;

  const totalPagesRead = books.reduce((sum, b) => {
    if (b.shelf === 'finished' && b.totalPages) return sum + b.totalPages;
    return sum + (b.currentPage || 0);
  }, 0);

  const ratedBooks = books.filter((b) => typeof b.rating === 'number');
  const avgRating =
    ratedBooks.length > 0
      ? (ratedBooks.reduce((s, b) => s + (b.rating ?? 0), 0) / ratedBooks.length).toFixed(1)
      : '—';

  const latestQuoteBook = books.find((b) => b.quotes.length > 0);

  const commitPageDraft = (book: Book) => {
    const parsed = Number(pageDraft);
    if (!Number.isNaN(parsed) && pageDraft.trim() !== '') {
      const mode = book.totalPages && book.totalPages > 0 ? 'page' : 'percent';
      onUpdateProgress(book.id, parsed, mode);
    }
    setEditingPageId(null);
    setPageDraft('');
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero + Yearly Goal */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] shadow-xs lg:col-span-8">
          <div className="grid h-full sm:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-8">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-rose-bg)] px-3 py-1 text-xs font-medium text-[var(--pastel-rose-text)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {settings.goalYear} Reading Space
                </span>
                <h1 className="font-serif text-3xl leading-tight font-semibold tracking-tight text-[var(--ink-primary)] sm:text-4xl">
                  Your quiet shelf for books in motion.
                </h1>
                <p className="max-w-md text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Track every chapter, keep private margin notes and favorite passages, and follow your reading rhythm across the year.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAddBook}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-[var(--paper-bg)] transition-opacity hover:opacity-90"
                >
                  <Plus className="h-4 w-4" />
                  Add a Book
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--paper-muted)]"
                >
                  Browse Library
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative min-h-48 sm:col-span-5">
              <img
                src={`${import.meta.env.BASE_URL}images/hero-books.jpg`}
                alt="Pastel linen-bound hardcover books stacked beside a ceramic teacup"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--paper-card)]/35 via-transparent to-transparent sm:bg-gradient-to-r sm:from-[var(--paper-card)]/20" />
            </div>
          </div>
        </div>

        {/* Yearly Goal Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-6 shadow-xs lg:col-span-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--pastel-sage-text)] uppercase">
                <Target className="h-3.5 w-3.5" />
                {settings.goalYear} Reading Goal
              </div>
              <p className="mt-2 font-serif text-3xl font-semibold text-[var(--ink-primary)]">
                {finishedInGoalYear.length}{' '}
                <span className="text-lg font-normal text-[var(--ink-secondary)]">
                  / {settings.yearlyGoal} books
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-muted)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Edit goal
            </button>
          </div>

          <div className="my-5 space-y-2">
            <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--paper-muted)]">
              <div
                className="h-full rounded-full bg-[var(--pastel-sage-accent)] transition-all duration-500"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
              <span>{goalPercent}% complete</span>
              <span>
                {Math.max(0, settings.yearlyGoal - finishedInGoalYear.length)} left to go
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-[var(--paper-border)] pt-4 text-center">
            <div className="rounded-2xl bg-[var(--pastel-lavender-bg)] px-2 py-2.5">
              <p className="font-serif text-lg font-semibold text-[var(--pastel-lavender-text)]">
                {currentlyReading.length}
              </p>
              <p className="text-[11px] font-medium text-[var(--pastel-lavender-text)]/80">
                Reading
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--pastel-butter-bg)] px-2 py-2.5">
              <p className="font-serif text-lg font-semibold text-[var(--pastel-butter-text)]">
                {totalPagesRead.toLocaleString()}
              </p>
              <p className="text-[11px] font-medium text-[var(--pastel-butter-text)]/80">
                Pages
              </p>
            </div>
            <div className="rounded-2xl bg-[var(--pastel-sky-bg)] px-2 py-2.5">
              <p className="font-serif text-lg font-semibold text-[var(--pastel-sky-text)]">
                {avgRating} ★
              </p>
              <p className="text-[11px] font-medium text-[var(--pastel-sky-text)]/80">
                Avg Rating
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gentle Sample Data Banner */}
      {hasSampleBooks && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CCC5EC] bg-[var(--pastel-lavender-bg)] px-4 py-3 text-sm text-[var(--pastel-lavender-text)] dark:border-[#5C548E]">
          <p>
            Showing curated sample books across all shelves so you can explore right away. Ready to track only your own reads?
          </p>
          <button
            type="button"
            onClick={onClearSamples}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--paper-card)] px-3 py-1 text-xs font-semibold text-[var(--ink-primary)] shadow-2xs transition-colors hover:bg-[var(--paper-muted)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear sample books
          </button>
        </div>
      )}

      {/* Currently Reading Spotlight */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[var(--ink-primary)]">
              Currently Reading
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              Quickly log today’s pages or open a book for notes and quotes.
            </p>
          </div>
          {currentlyReading.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              View all shelves →
            </button>
          )}
        </div>

        {currentlyReading.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-12 text-center">
            <BookOpen className="h-8 w-8 text-[var(--pastel-sage-accent)]" />
            <h3 className="mt-3 font-serif text-lg font-semibold text-[var(--ink-primary)]">
              Nothing open right now
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[var(--ink-secondary)]">
              Pick a book from your Want to Read shelf or add a new title to start logging pages.
            </p>
            <button
              type="button"
              onClick={onOpenAddBook}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-sage-bg)] px-4 py-2 text-sm font-semibold text-[var(--pastel-sage-text)]"
            >
              <Plus className="h-4 w-4" />
              Start a new book
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {currentlyReading.map((book) => {
              const pct = getBookProgressPercent(book);
              const hasPages = Boolean(book.totalPages && book.totalPages > 0);
              const isEditing = editingPageId === book.id;

              return (
                <article
                  key={book.id}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className="shrink-0 focus:outline-none"
                    >
                      <BookCover
                        title={book.title}
                        author={book.author}
                        coverUrl={book.coverUrl}
                        pastelTone={book.pastelTone}
                        size="md"
                      />
                    </button>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectBook(book)}
                          className="text-left font-serif text-xl font-semibold text-[var(--ink-primary)] hover:underline"
                        >
                          {book.title}
                        </button>
                        <p className="text-sm text-[var(--ink-secondary)]">{book.author}</p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {book.genres.slice(0, 3).map((genre) => (
                          <span
                            key={genre}
                            className="rounded-full bg-[var(--paper-muted)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-secondary)]"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>

                      {book.startDate && (
                        <p className="text-xs text-[var(--ink-secondary)]">
                          Started {formatReadableDate(book.startDate)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[var(--paper-border)] pt-4">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-[var(--ink-secondary)]">
                        {hasPages
                          ? `Page ${book.currentPage} of ${book.totalPages}`
                          : `${pct}% progress`}
                      </span>
                      <span className="rounded-full bg-[var(--pastel-sage-bg)] px-2 py-0.5 font-semibold text-[var(--pastel-sage-text)]">
                        {pct}%
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--paper-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--pastel-sage-accent)] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {hasPages ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProgress(book.id, book.currentPage + 10, 'page')
                              }
                              className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--pastel-sage-bg)] hover:text-[var(--pastel-sage-text)]"
                            >
                              +10p
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateProgress(book.id, book.currentPage + 25, 'page')
                              }
                              className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--pastel-sage-bg)] hover:text-[var(--pastel-sage-text)]"
                            >
                              +25p
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUpdateProgress(book.id, pct + 10, 'percent')}
                            className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--pastel-sage-bg)] hover:text-[var(--pastel-sage-text)]"
                          >
                            +10%
                          </button>
                        )}

                        {isEditing ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              commitPageDraft(book);
                            }}
                            className="inline-flex items-center gap-1"
                          >
                            <input
                              type="number"
                              min={0}
                              max={hasPages ? book.totalPages : 100}
                              value={pageDraft}
                              onChange={(e) => setPageDraft(e.target.value)}
                              autoFocus
                              placeholder={hasPages ? 'Page' : '%'}
                              className="w-20 rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-full bg-[var(--ink-primary)] px-2.5 py-1 text-xs font-medium text-[var(--paper-bg)]"
                            >
                              Save
                            </button>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPageId(book.id);
                              setPageDraft(String(hasPages ? book.currentPage : pct));
                            }}
                            className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          >
                            {hasPages ? 'Set page' : 'Set %'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onMoveShelf(book.id, 'finished')}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--pastel-butter-bg)] px-3 py-1 text-xs font-semibold text-[var(--pastel-butter-text)] transition-all hover:brightness-95"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Finish
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectBook(book)}
                          className="text-xs font-medium text-[var(--ink-secondary)] underline-offset-2 hover:text-[var(--ink-primary)] hover:underline"
                        >
                          Notes
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Editorial Row: Up Next + Margin Quote & Reading Nook Photo */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Want to Read Preview */}
        <div className="space-y-4 rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
                Up Next on Your Shelf
              </h2>
              <p className="text-xs text-[var(--ink-secondary)]">
                {wantToRead.length} book{wantToRead.length === 1 ? '' : 's'} waiting in Want to Read
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              See library →
            </button>
          </div>

          {wantToRead.length === 0 ? (
            <p className="py-6 text-sm text-[var(--ink-secondary)]">
              Your Want to Read queue is empty. Search Open Library to queue your next read.
            </p>
          ) : (
            <div className="space-y-3">
              {wantToRead.slice(0, 3).map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/60 p-3 transition-colors hover:bg-[var(--paper-muted)]/60"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      pastelTone={book.pastelTone}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-serif font-semibold text-[var(--ink-primary)]">
                        {book.title}
                      </p>
                      <p className="truncate text-xs text-[var(--ink-secondary)]">
                        {book.author}
                        {book.totalPages ? ` · ${book.totalPages} pages` : ''}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveShelf(book.id, 'currently_reading')}
                    className="shrink-0 rounded-full bg-[var(--pastel-lavender-bg)] px-3 py-1 text-xs font-semibold text-[var(--pastel-lavender-text)] transition-all hover:brightness-95"
                  >
                    Start reading
                  </button>
                </div>
              ))}
            </div>
          )}

          {finishedBooks.length > 0 && (
            <div className="border-t border-[var(--paper-border)] pt-4">
              <p className="mb-2.5 text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                Recently Finished
              </p>
              <div className="flex flex-wrap gap-3">
                {finishedBooks.slice(0, 3).map((book) => (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => onSelectBook(book)}
                    className="flex items-center gap-2.5 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-bg)]/60 px-3 py-2 text-left transition-colors hover:bg-[var(--paper-muted)]"
                  >
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      pastelTone={book.pastelTone}
                      size="xs"
                    />
                    <div>
                      <p className="max-w-[140px] truncate font-serif text-sm font-semibold text-[var(--ink-primary)]">
                        {book.title}
                      </p>
                      <StarRating rating={book.rating} size="sm" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Commonplace Quote + Editorial Reading Nook Photo */}
        <div className="flex flex-col overflow-hidden rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] shadow-xs lg:col-span-5">
          <div className="relative h-44 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}images/shelf-nook.jpg`}
              alt="Open hardcover book with pastel sticky tabs, pressed botanicals, and fountain pen"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--paper-card)] via-transparent to-transparent" />
          </div>

          <div className="flex flex-1 flex-col justify-between p-6 pt-3">
            {latestQuoteBook ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-sky-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--pastel-sky-text)]">
                  <Quote className="h-3 w-3" />
                  Saved Margin Quote
                </div>
                <blockquote className="font-serif text-lg leading-relaxed italic text-[var(--ink-primary)]">
                  “{latestQuoteBook.quotes[0]}”
                </blockquote>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-serif text-lg font-semibold text-[var(--ink-primary)]">
                  Collect lines worth keeping
                </p>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Open any book to save memorable quotes and personal reading reflections.
                </p>
              </div>
            )}

            {latestQuoteBook && (
              <button
                type="button"
                onClick={() => onSelectBook(latestQuoteBook)}
                className="mt-4 flex items-center justify-between border-t border-[var(--paper-border)] pt-3 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <span>
                  From <strong className="font-semibold text-[var(--ink-primary)]">{latestQuoteBook.title}</strong> · {latestQuoteBook.author}
                </span>
                <span>Open →</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
