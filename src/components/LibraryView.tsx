import { useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Search, X } from 'lucide-react';
import type { Book, LibrarySortBy, LibraryViewMode, ShelfStatus } from '../types/book';
import {
  formatReadableDate,
  getBookProgressPercent,
  SHELF_META,
  SHELF_ORDER,
} from '../utils/bookHelpers';
import { BookCover } from './BookCover';
import { ShelfBadge } from './ShelfBadge';
import { StarRating } from './StarRating';

interface LibraryViewProps {
  books: Book[];
  onSelectBook: (book: Book) => void;
  onOpenAddBook: () => void;
}

export function LibraryView({ books, onSelectBook, onOpenAddBook }: LibraryViewProps) {
  const [shelfFilter, setShelfFilter] = useState<ShelfStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<LibrarySortBy>('updated_desc');
  const [viewMode, setViewMode] = useState<LibraryViewMode>('grid');

  const allGenres = useMemo(() => {
    const set = new Set<string>();
    for (const book of books) {
      for (const genre of book.genres) {
        set.add(genre);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [books]);

  const shelfCounts = useMemo(() => {
    const counts: Record<ShelfStatus, number> = {
      currently_reading: 0,
      want_to_read: 0,
      finished: 0,
      dnf: 0,
    };
    for (const book of books) {
      counts[book.shelf] += 1;
    }
    return counts;
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = books.filter((book) => {
      if (shelfFilter !== 'all' && book.shelf !== shelfFilter) return false;
      if (genreFilter !== 'all' && !book.genres.includes(genreFilter)) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.notes.toLowerCase().includes(q) ||
        book.genres.some((g) => g.toLowerCase().includes(q)) ||
        book.quotes.some((quote) => quote.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'title_asc':
          return a.title.localeCompare(b.title);
        case 'author_asc':
          return a.author.localeCompare(b.author);
        case 'rating_desc':
          return (b.rating ?? 0) - (a.rating ?? 0);
        case 'progress_desc':
          return getBookProgressPercent(b) - getBookProgressPercent(a);
        case 'updated_desc':
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });
    return sorted;
  }, [books, shelfFilter, genreFilter, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[var(--ink-primary)]">
            My Library
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Filter across your four reading shelves, genres, notes, and saved quotes.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddBook}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink-primary)] px-4 py-2 text-sm font-medium text-[var(--paper-bg)] transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add Book
        </button>
      </div>

      {/* Shelf Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShelfFilter('all')}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
            shelfFilter === 'all'
              ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--paper-bg)]'
              : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
        >
          <span>All Books</span>
          <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[11px] leading-none dark:bg-white/10">
            {books.length}
          </span>
        </button>

        {SHELF_ORDER.map((shelf) => {
          const meta = SHELF_META[shelf];
          const active = shelfFilter === shelf;
          return (
            <button
              key={shelf}
              type="button"
              onClick={() => setShelfFilter(shelf)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? meta.badgeStyle
                  : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${meta.dotColor}`} />
              <span>{meta.label}</span>
              <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[11px] leading-none dark:bg-white/10">
                {shelfCounts[shelf]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search / Genre / Sort / View Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, author, genre, notes, or quotes..."
            className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] py-2 pr-8 pl-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--pastel-lavender-accent)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
          >
            <option value="all">All Genres</option>
            {allGenres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as LibrarySortBy)}
            className="rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
          >
            <option value="updated_desc">Recently Updated</option>
            <option value="title_asc">Title (A–Z)</option>
            <option value="author_asc">Author (A–Z)</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="progress_desc">Most Progress</option>
          </select>

          <div className="inline-flex rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'list'
                  ? 'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
            No matching books found
          </p>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Try clearing your filters or add a new book to this shelf.
          </p>
          {(shelfFilter !== 'all' || genreFilter !== 'all' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setShelfFilter('all');
                setGenreFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-full border border-[var(--paper-border)] bg-[var(--paper-muted)] px-4 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const pct = getBookProgressPercent(book);
            return (
              <button
                key={book.id}
                type="button"
                onClick={() => onSelectBook(book)}
                className="group flex flex-col justify-between gap-4 rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex gap-3.5">
                  <BookCover
                    title={book.title}
                    author={book.author}
                    coverUrl={book.coverUrl}
                    pastelTone={book.pastelTone}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <ShelfBadge shelf={book.shelf} compact />
                    <h3 className="line-clamp-2 font-serif text-lg leading-snug font-semibold text-[var(--ink-primary)] group-hover:underline">
                      {book.title}
                    </h3>
                    <p className="truncate text-xs text-[var(--ink-secondary)]">{book.author}</p>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-[var(--paper-border)] pt-3">
                  {book.genres.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {book.genres.slice(0, 3).map((genre) => (
                        <span
                          key={genre}
                          className="rounded-full bg-[var(--paper-muted)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    {book.shelf === 'currently_reading' || book.shelf === 'dnf' ? (
                      <div className="flex flex-1 items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--paper-muted)]">
                          <div
                            className="h-full rounded-full bg-[var(--pastel-sage-accent)]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-[var(--ink-secondary)]">
                          {pct}%
                        </span>
                      </div>
                    ) : (
                      <StarRating rating={book.rating} size="sm" />
                    )}

                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      {book.totalPages ? `${book.totalPages}p` : ''}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-card)] shadow-xs">
          <div className="divide-y divide-[var(--paper-border)]">
            {filteredBooks.map((book) => {
              const pct = getBookProgressPercent(book);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onSelectBook(book)}
                  className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-[var(--paper-muted)]/50 sm:flex-nowrap"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <BookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      pastelTone={book.pastelTone}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-semibold text-[var(--ink-primary)]">
                        {book.title}
                      </p>
                      <p className="truncate text-xs text-[var(--ink-secondary)]">
                        {book.author}
                        {book.genres.length > 0 ? ` · ${book.genres.slice(0, 2).join(', ')}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <ShelfBadge shelf={book.shelf} compact />
                    <div className="w-20 text-right text-xs text-[var(--ink-secondary)]">
                      {book.totalPages ? `${book.currentPage}/${book.totalPages}p` : `${pct}%`}
                    </div>
                    <div className="hidden w-24 sm:block">
                      <StarRating rating={book.rating} size="sm" />
                    </div>
                    <div className="hidden w-24 text-right text-xs text-[var(--ink-secondary)] md:block">
                      {formatReadableDate(book.finishDate ?? book.startDate)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
