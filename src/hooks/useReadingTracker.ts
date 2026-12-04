import { useCallback, useEffect, useState } from 'react';
import { SAMPLE_BOOKS } from '../data/sampleBooks';
import type { Book, ShelfStatus, TrackerExportPayload, TrackerSettings } from '../types/book';
import {
  applyShelfTransition,
  createBookId,
  getTodayIsoDate,
  pickPastelToneForTitle,
} from '../utils/bookHelpers';

const BOOKS_STORAGE_KEY = 'folio-books-v1';
const SETTINGS_STORAGE_KEY = 'folio-settings-v1';

const DEFAULT_SETTINGS: TrackerSettings = {
  yearlyGoal: 12,
  goalYear: new Date().getFullYear(),
  theme: 'light',
};

function loadStoredBooks(): Book[] {
  try {
    const raw = localStorage.getItem(BOOKS_STORAGE_KEY);
    if (!raw) return SAMPLE_BOOKS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as Book[];
    }
  } catch {
    // Fall back to sample books if localStorage is unreadable or corrupted
  }
  return SAMPLE_BOOKS;
}

function loadStoredSettings(): TrackerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TrackerSettings>;
    return {
      yearlyGoal:
        typeof parsed.yearlyGoal === 'number' && parsed.yearlyGoal > 0
          ? parsed.yearlyGoal
          : DEFAULT_SETTINGS.yearlyGoal,
      goalYear:
        typeof parsed.goalYear === 'number' && parsed.goalYear >= 2000
          ? parsed.goalYear
          : DEFAULT_SETTINGS.goalYear,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export interface NewBookInput {
  title: string;
  author: string;
  shelf: ShelfStatus;
  coverUrl?: string;
  totalPages?: number;
  currentPage?: number;
  percentOverride?: number;
  rating?: number;
  startDate?: string;
  finishDate?: string;
  genres: string[];
  notes?: string;
  quotes?: string[];
  isbn?: string;
  publishedYear?: number;
}

export function useReadingTracker() {
  const [books, setBooks] = useState<Book[]>(loadStoredBooks);
  const [settings, setSettings] = useState<TrackerSettings>(loadStoredSettings);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
    } catch {
      // Ignore storage quota issues silently
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota issues silently
    }
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  const addBook = useCallback((input: NewBookInput): Book => {
    const now = new Date().toISOString();
    const today = getTodayIsoDate();
    const totalPages =
      input.totalPages && input.totalPages > 0 ? Math.round(input.totalPages) : undefined;
    let currentPage = Math.max(0, Math.round(input.currentPage ?? 0));
    let percentOverride = input.percentOverride;

    if (input.shelf === 'finished') {
      if (totalPages) currentPage = totalPages;
      else percentOverride = 100;
    } else if (totalPages && currentPage > totalPages) {
      currentPage = totalPages;
    }

    const created: Book = {
      id: createBookId(),
      title: input.title.trim(),
      author: input.author.trim() || 'Unknown Author',
      shelf: input.shelf,
      coverUrl: input.coverUrl?.trim() || undefined,
      pastelTone: pickPastelToneForTitle(input.title.trim()),
      totalPages,
      currentPage,
      percentOverride,
      rating: input.rating,
      startDate:
        input.startDate ||
        (input.shelf === 'currently_reading' || input.shelf === 'finished' ? today : undefined),
      finishDate: input.finishDate || (input.shelf === 'finished' ? today : undefined),
      genres: input.genres,
      notes: input.notes ?? '',
      quotes: input.quotes ?? [],
      isbn: input.isbn,
      publishedYear: input.publishedYear,
      isSample: false,
      addedAt: now,
      updatedAt: now,
    };

    setBooks((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateBook = useCallback((id: string, patch: Partial<Book>) => {
    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== id) return book;
        const merged: Book = {
          ...book,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        if (merged.totalPages && merged.totalPages > 0 && merged.currentPage > merged.totalPages) {
          merged.currentPage = merged.totalPages;
        }
        return merged;
      }),
    );
  }, []);

  const moveShelf = useCallback((id: string, nextShelf: ShelfStatus) => {
    setBooks((prev) =>
      prev.map((book) => (book.id === id ? applyShelfTransition(book, nextShelf) : book)),
    );
  }, []);

  const updateProgress = useCallback(
    (id: string, value: number, mode: 'page' | 'percent') => {
      setBooks((prev) =>
        prev.map((book) => {
          if (book.id !== id) return book;
          const now = new Date().toISOString();
          if (mode === 'page' && book.totalPages && book.totalPages > 0) {
            const clampedPage = Math.max(0, Math.min(book.totalPages, Math.round(value)));
            const base: Book = {
              ...book,
              currentPage: clampedPage,
              updatedAt: now,
            };
            if (clampedPage === book.totalPages && book.shelf === 'currently_reading') {
              return applyShelfTransition(base, 'finished');
            }
            return base;
          }

          const clampedPct = Math.max(0, Math.min(100, Math.round(value)));
          const base: Book = {
            ...book,
            percentOverride: clampedPct,
            updatedAt: now,
          };
          if (clampedPct === 100 && book.shelf === 'currently_reading') {
            return applyShelfTransition(base, 'finished');
          }
          return base;
        }),
      );
    },
    [],
  );

  const deleteBook = useCallback((id: string) => {
    setBooks((prev) => prev.filter((book) => book.id !== id));
  }, []);

  const clearSampleBooks = useCallback(() => {
    setBooks((prev) => prev.filter((book) => !book.isSample));
  }, []);

  const restoreSampleBooks = useCallback(() => {
    setBooks((prev) => {
      const existingIds = new Set(prev.map((b) => b.id));
      const missing = SAMPLE_BOOKS.filter((sample) => !existingIds.has(sample.id));
      return [...prev, ...missing];
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<TrackerSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const buildExportPayload = useCallback((): TrackerExportPayload => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      books,
    };
  }, [books, settings]);

  const importData = useCallback(
    (payload: TrackerExportPayload, mode: 'replace' | 'merge') => {
      if (mode === 'replace') {
        setBooks(payload.books);
        setSettings(payload.settings);
        return;
      }

      setBooks((prev) => {
        const byId = new Map(prev.map((b) => [b.id, b]));
        for (const incoming of payload.books) {
          byId.set(incoming.id, incoming);
        }
        return Array.from(byId.values());
      });
    },
    [],
  );

  const hasSampleBooks = books.some((book) => book.isSample);

  return {
    books,
    settings,
    hasSampleBooks,
    addBook,
    updateBook,
    moveShelf,
    updateProgress,
    deleteBook,
    clearSampleBooks,
    restoreSampleBooks,
    updateSettings,
    toggleTheme,
    buildExportPayload,
    importData,
  };
}
