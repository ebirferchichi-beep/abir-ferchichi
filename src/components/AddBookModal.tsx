import { useEffect, useState } from 'react';
import { Loader2, Plus, Search, X } from 'lucide-react';
import type { NewBookInput } from '../hooks/useReadingTracker';
import { searchOpenLibrary } from '../services/openLibrary';
import type { OpenLibrarySearchResult, ShelfStatus } from '../types/book';
import { pickPastelToneForTitle, SHELF_META, SHELF_ORDER } from '../utils/bookHelpers';
import { BookCover } from './BookCover';
import { StarRating } from './StarRating';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddBook: (input: NewBookInput) => void;
}

export function AddBookModal({ isOpen, onClose, onAddBook }: AddBookModalProps) {
  const [activeTab, setActiveTab] = useState<'search' | 'manual'>('search');

  // Open Library search state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<OpenLibrarySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Manual / review form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [shelf, setShelf] = useState<ShelfStatus>('want_to_read');
  const [coverUrl, setCoverUrl] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [currentPage, setCurrentPage] = useState('');
  const [genresText, setGenresText] = useState('');
  const [rating, setRating] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [isbn, setIsbn] = useState<string | undefined>(undefined);
  const [publishedYear, setPublishedYear] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const resetForm = () => {
    setQuery('');
    setResults([]);
    setSearchError(null);
    setHasSearched(false);
    setTitle('');
    setAuthor('');
    setShelf('want_to_read');
    setCoverUrl('');
    setTotalPages('');
    setCurrentPage('');
    setGenresText('');
    setRating(undefined);
    setNotes('');
    setIsbn(undefined);
    setPublishedYear(undefined);
    setActiveTab('search');
  };

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const found = await searchOpenLibrary(query);
      setResults(found);
    } catch (err) {
      setSearchError(
        err instanceof Error
          ? `Could not reach Open Library (${err.message}). You can still add books manually.`
          : 'Search failed. Please try again or use Manual Entry.',
      );
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const populateFromResult = (item: OpenLibrarySearchResult) => {
    setTitle(item.title);
    setAuthor(item.author);
    setCoverUrl(item.coverUrl ?? '');
    setTotalPages(item.totalPages ? String(item.totalPages) : '');
    setGenresText(item.genres.join(', '));
    setIsbn(item.isbn);
    setPublishedYear(item.publishedYear);
    setActiveTab('manual');
  };

  const quickAddResult = (item: OpenLibrarySearchResult, targetShelf: ShelfStatus) => {
    onAddBook({
      title: item.title,
      author: item.author,
      shelf: targetShelf,
      coverUrl: item.coverUrl,
      totalPages: item.totalPages,
      genres: item.genres,
      isbn: item.isbn,
      publishedYear: item.publishedYear,
    });
    resetForm();
    onClose();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedGenres = genresText
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);

    const parsedTotal = totalPages ? Math.max(1, Math.round(Number(totalPages))) : undefined;
    const parsedCurrent = currentPage ? Math.max(0, Math.round(Number(currentPage))) : 0;

    onAddBook({
      title: title.trim(),
      author: author.trim() || 'Unknown Author',
      shelf,
      coverUrl: coverUrl.trim() || undefined,
      totalPages: parsedTotal,
      currentPage: parsedTotal ? parsedCurrent : 0,
      percentOverride: !parsedTotal && parsedCurrent > 0 ? Math.min(100, parsedCurrent) : undefined,
      rating,
      genres: parsedGenres,
      notes,
      isbn,
      publishedYear,
    });

    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Add a book"
        className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-bg)] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
              Add a Book
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Search Open Library to auto-fill details, or enter a book manually.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[var(--paper-border)] bg-[var(--paper-card)] px-6 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('search')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'search'
                ? 'bg-[var(--pastel-sage-bg)] text-[var(--pastel-sage-text)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-muted)]'
            }`}
          >
            Search Open Library
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'manual'
                ? 'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--paper-muted)]'
            }`}
          >
            Manual Entry / Details
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'search' ? (
            <div className="space-y-4">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--ink-secondary)]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by title, author, or ISBN (e.g. Dune, Toni Morrison)..."
                    autoFocus
                    className="w-full rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] py-2.5 pr-4 pl-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)] focus:border-[var(--pastel-sage-accent)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSearching || !query.trim()}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--ink-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--paper-bg)] disabled:opacity-50"
                >
                  {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
                </button>
              </form>

              {searchError && (
                <div className="rounded-2xl border border-[#EBC6C2] bg-[var(--pastel-rose-bg)] p-3 text-xs text-[var(--pastel-rose-text)]">
                  {searchError}
                </div>
              )}

              {!hasSearched && !isSearching && (
                <div className="rounded-2xl border border-dashed border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-10 text-center">
                  <p className="font-serif text-base font-medium text-[var(--ink-primary)]">
                    Find any book in seconds
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Results include cover artwork, page counts, and subjects from Open Library.
                  </p>
                </div>
              )}

              {hasSearched && !isSearching && !searchError && results.length === 0 && (
                <div className="rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-8 text-center">
                  <p className="text-sm text-[var(--ink-secondary)]">
                    No results found for “{query}”. Try another search or switch to{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setTitle(query);
                        setActiveTab('manual');
                      }}
                      className="font-semibold text-[var(--ink-primary)] underline"
                    >
                      Manual Entry
                    </button>
                    .
                  </p>
                </div>
              )}

              {results.length > 0 && (
                <div className="space-y-2.5">
                  {results.map((item) => (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <BookCover
                          title={item.title}
                          author={item.author}
                          coverUrl={item.coverUrl}
                          pastelTone={pickPastelToneForTitle(item.title)}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-serif text-base font-semibold text-[var(--ink-primary)]">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-[var(--ink-secondary)]">
                            {item.author}
                            {item.publishedYear ? ` · ${item.publishedYear}` : ''}
                            {item.totalPages ? ` · ${item.totalPages}p` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => quickAddResult(item, 'currently_reading')}
                          className="rounded-full bg-[var(--pastel-sage-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pastel-sage-text)] hover:brightness-95"
                        >
                          + Reading
                        </button>
                        <button
                          type="button"
                          onClick={() => quickAddResult(item, 'want_to_read')}
                          className="rounded-full bg-[var(--pastel-lavender-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pastel-lavender-text)] hover:brightness-95"
                        >
                          + Want to Read
                        </button>
                        <button
                          type="button"
                          onClick={() => populateFromResult(item)}
                          className="rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                        >
                          Customize
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="flex gap-4">
                <BookCover
                  title={title || 'Untitled Book'}
                  author={author || 'Author'}
                  coverUrl={coverUrl || undefined}
                  pastelTone={pickPastelToneForTitle(title || 'Untitled Book')}
                  size="md"
                />

                <div className="flex-1 space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                      Book Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. The Left Hand of Darkness"
                      className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                      Author
                    </label>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="e.g. Ursula K. Le Guin"
                      className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]">
                  Shelf
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SHELF_ORDER.map((option) => {
                    const meta = SHELF_META[option];
                    const active = shelf === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setShelf(option)}
                        className={`rounded-2xl border px-3 py-2 text-xs font-semibold transition-all ${
                          active
                            ? meta.badgeStyle
                            : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                    Total Pages
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={totalPages}
                    onChange={(e) => setTotalPages(e.target.value)}
                    placeholder="e.g. 320"
                    className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                    {totalPages ? 'Current Page' : 'Progress (%)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={totalPages ? Number(totalPages) : 100}
                    value={currentPage}
                    onChange={(e) => setCurrentPage(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                    Rating (optional)
                  </label>
                  <div className="flex h-9 items-center">
                    <StarRating rating={rating} onChange={setRating} size="md" />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                    Genres (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={genresText}
                    onChange={(e) => setGenresText(e.target.value)}
                    placeholder="Sci-Fi, Classics"
                    className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                    Cover Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--ink-secondary)]">
                  Initial Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Why you want to read this, or initial thoughts..."
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-3 text-sm text-[var(--ink-primary)] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[var(--paper-border)] px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink-primary)] px-5 py-2 text-xs font-semibold text-[var(--paper-bg)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save to Library
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
