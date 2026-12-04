import { useEffect, useState } from 'react';
import { Calendar, Plus, Quote, Trash2, X } from 'lucide-react';
import type { Book, ShelfStatus } from '../types/book';
import { getBookProgressPercent, SHELF_META, SHELF_ORDER } from '../utils/bookHelpers';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

interface BookDetailDrawerProps {
  book: Book | null;
  onClose: () => void;
  onUpdateBook: (id: string, patch: Partial<Book>) => void;
  onMoveShelf: (id: string, nextShelf: ShelfStatus) => void;
  onUpdateProgress: (id: string, value: number, mode: 'page' | 'percent') => void;
  onDeleteBook: (id: string) => void;
}

export function BookDetailDrawer({
  book,
  onClose,
  onUpdateBook,
  onMoveShelf,
  onUpdateProgress,
  onDeleteBook,
}: BookDetailDrawerProps) {
  const [newGenre, setNewGenre] = useState('');
  const [newQuote, setNewQuote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const pct = getBookProgressPercent(book);
  const hasTotalPages = Boolean(book.totalPages && book.totalPages > 0);

  const handleAddGenre = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newGenre.trim();
    if (!cleaned) return;
    if (!book.genres.some((g) => g.toLowerCase() === cleaned.toLowerCase())) {
      onUpdateBook(book.id, { genres: [...book.genres, cleaned] });
    }
    setNewGenre('');
  };

  const handleRemoveGenre = (genreToRemove: string) => {
    onUpdateBook(book.id, {
      genres: book.genres.filter((g) => g !== genreToRemove),
    });
  };

  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newQuote.trim();
    if (!cleaned) return;
    onUpdateBook(book.id, { quotes: [...book.quotes, cleaned] });
    setNewQuote('');
  };

  const handleRemoveQuote = (index: number) => {
    onUpdateBook(book.id, {
      quotes: book.quotes.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${book.title}`}
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[var(--paper-border)] bg-[var(--paper-bg)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-4">
          <span className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
            Book Journal Entry
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-full p-1.5 text-[var(--ink-secondary)] transition-colors hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Top Summary */}
          <div className="flex gap-5">
            <BookCover
              title={book.title}
              author={book.author}
              coverUrl={book.coverUrl}
              pastelTone={book.pastelTone}
              size="lg"
            />

            <div className="min-w-0 flex-1 space-y-3">
              <div className="space-y-1">
                <input
                  type="text"
                  value={book.title}
                  onChange={(e) => onUpdateBook(book.id, { title: e.target.value })}
                  aria-label="Book title"
                  className="w-full rounded-lg bg-transparent font-serif text-2xl font-semibold text-[var(--ink-primary)] focus:bg-[var(--paper-card)] focus:px-2 focus:outline-none"
                />
                <input
                  type="text"
                  value={book.author}
                  onChange={(e) => onUpdateBook(book.id, { author: e.target.value })}
                  aria-label="Book author"
                  className="w-full rounded-lg bg-transparent text-sm text-[var(--ink-secondary)] focus:bg-[var(--paper-card)] focus:px-2 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <StarRating
                  rating={book.rating}
                  size="md"
                  onChange={(nextRating) => onUpdateBook(book.id, { rating: nextRating })}
                />
                <span className="text-xs text-[var(--ink-secondary)]">
                  {book.rating ? `${book.rating}/5` : 'Tap to rate'}
                </span>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--ink-secondary)]">
                  Cover image URL (optional)
                </label>
                <input
                  type="url"
                  value={book.coverUrl ?? ''}
                  onChange={(e) =>
                    onUpdateBook(book.id, { coverUrl: e.target.value || undefined })
                  }
                  placeholder="https://..."
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Shelf Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Reading Shelf
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SHELF_ORDER.map((shelf) => {
                const meta = SHELF_META[shelf];
                const active = book.shelf === shelf;
                return (
                  <button
                    key={shelf}
                    type="button"
                    onClick={() => onMoveShelf(book.id, shelf)}
                    className={`rounded-2xl border px-3 py-2 text-xs font-semibold transition-all ${
                      active
                        ? meta.badgeStyle
                        : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress Tracking */}
          <div className="space-y-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                Reading Progress
              </span>
              <span className="rounded-full bg-[var(--pastel-sage-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--pastel-sage-text)]">
                {pct}%
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--paper-muted)]">
              <div
                className="h-full rounded-full bg-[var(--pastel-sage-accent)] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  {hasTotalPages ? 'Current Page' : 'Progress (%)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={hasTotalPages ? book.totalPages : 100}
                  value={hasTotalPages ? book.currentPage : pct}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (!Number.isNaN(num)) {
                      onUpdateProgress(book.id, num, hasTotalPages ? 'page' : 'percent');
                    }
                  }}
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1.5 text-sm text-[var(--ink-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  Total Pages (optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={book.totalPages ?? ''}
                  placeholder="Unknown"
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed = raw ? Math.max(1, Math.round(Number(raw))) : undefined;
                    onUpdateBook(book.id, { totalPages: parsed });
                  }}
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {hasTotalPages ? (
                <>
                  <button
                    type="button"
                    onClick={() => onUpdateProgress(book.id, book.currentPage + 10, 'page')}
                    className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1 text-xs font-medium hover:bg-[var(--pastel-sage-bg)]"
                  >
                    +10 pages
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateProgress(book.id, book.currentPage + 25, 'page')}
                    className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1 text-xs font-medium hover:bg-[var(--pastel-sage-bg)]"
                  >
                    +25 pages
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onUpdateProgress(book.id, pct + 10, 'percent')}
                  className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-1 text-xs font-medium hover:bg-[var(--pastel-sage-bg)]"
                >
                  +10%
                </button>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                <Calendar className="h-3.5 w-3.5" />
                Start Date
              </label>
              <input
                type="date"
                value={book.startDate ?? ''}
                onChange={(e) =>
                  onUpdateBook(book.id, { startDate: e.target.value || undefined })
                }
                className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                <Calendar className="h-3.5 w-3.5" />
                Finish Date
              </label>
              <input
                type="date"
                value={book.finishDate ?? ''}
                onChange={(e) =>
                  onUpdateBook(book.id, { finishDate: e.target.value || undefined })
                }
                className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Genres / Tags */}
          <div className="space-y-2.5">
            <label className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Genres & Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {book.genres.map((genre) => (
                <span
                  key={genre}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--pastel-sky-bg)] px-2.5 py-1 text-xs font-medium text-[var(--pastel-sky-text)]"
                >
                  {genre}
                  <button
                    type="button"
                    onClick={() => handleRemoveGenre(genre)}
                    aria-label={`Remove genre ${genre}`}
                    className="rounded-full p-0.5 hover:bg-black/10"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <form onSubmit={handleAddGenre} className="flex gap-2">
              <input
                type="text"
                value={newGenre}
                onChange={(e) => setNewGenre(e.target.value)}
                placeholder="Add genre or mood tag (e.g. Mystery, Cozy)..."
                className="flex-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-1.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>

          {/* Private Notes */}
          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Private Reading Notes
            </label>
            <textarea
              rows={4}
              value={book.notes}
              onChange={(e) => onUpdateBook(book.id, { notes: e.target.value })}
              placeholder="Write reflections, character impressions, or why you picked this up..."
              className="w-full rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 text-sm leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--pastel-lavender-accent)] focus:outline-none"
            />
          </div>

          {/* Favorite Quotes */}
          <div className="space-y-3">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              <Quote className="h-3.5 w-3.5" />
              Favorite Quotes
            </label>

            {book.quotes.length > 0 && (
              <div className="space-y-2">
                {book.quotes.map((quote, idx) => (
                  <div
                    key={`${idx}-${quote.slice(0, 12)}`}
                    className="flex items-start justify-between gap-2 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3"
                  >
                    <p className="font-serif text-sm leading-relaxed italic text-[var(--ink-primary)]">
                      “{quote}”
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuote(idx)}
                      aria-label="Delete quote"
                      className="shrink-0 rounded-lg p-1 text-[var(--ink-secondary)] hover:bg-[var(--pastel-rose-bg)] hover:text-[var(--pastel-rose-text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddQuote} className="flex gap-2">
              <input
                type="text"
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder="Save a memorable quote from this book..."
                className="flex-1 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--pastel-rose-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--pastel-rose-text)]"
              >
                Save Quote
              </button>
            </form>
          </div>
        </div>

        {/* Footer Delete */}
        <div className="flex items-center justify-between border-t border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-3.5">
          {confirmDelete ? (
            <div className="flex w-full items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--pastel-rose-text)]">
                Remove this book from your tracker?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-full border border-[var(--paper-border)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteBook(book.id);
                    onClose();
                  }}
                  className="rounded-full bg-[var(--pastel-rose-bg)] px-3 py-1 text-xs font-semibold text-[var(--pastel-rose-text)]"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--pastel-rose-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Book
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--ink-primary)] px-4 py-1.5 text-xs font-semibold text-[var(--paper-bg)]"
              >
                Done
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
