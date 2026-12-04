import type { Book, PastelTone, ShelfStatus, TrackerExportPayload } from '../types/book';

export interface ShelfMeta {
  label: string;
  shortLabel: string;
  description: string;
  badgeStyle: string;
  dotColor: string;
}

export const SHELF_ORDER: ShelfStatus[] = [
  'currently_reading',
  'want_to_read',
  'finished',
  'dnf',
];

export const SHELF_META: Record<ShelfStatus, ShelfMeta> = {
  currently_reading: {
    label: 'Currently Reading',
    shortLabel: 'Reading',
    description: 'Books open on your nightstand right now',
    badgeStyle:
      'bg-[var(--pastel-sage-bg)] text-[var(--pastel-sage-text)] border border-[#BDD3C3] dark:border-[#496A54]',
    dotColor: 'bg-[var(--pastel-sage-accent)]',
  },
  want_to_read: {
    label: 'Want to Read',
    shortLabel: 'Want to Read',
    description: 'Queued up for future reading moods',
    badgeStyle:
      'bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)] border border-[#CCC5EC] dark:border-[#5C548E]',
    dotColor: 'bg-[var(--pastel-lavender-accent)]',
  },
  finished: {
    label: 'Finished',
    shortLabel: 'Finished',
    description: 'Completed reads, ratings, and reflections',
    badgeStyle:
      'bg-[var(--pastel-butter-bg)] text-[var(--pastel-butter-text)] border border-[#EAD4AD] dark:border-[#7B5D2E]',
    dotColor: 'bg-[var(--pastel-butter-accent)]',
  },
  dnf: {
    label: 'Did Not Finish',
    shortLabel: 'DNF',
    description: 'Paused or set aside without guilt',
    badgeStyle:
      'bg-[var(--pastel-rose-bg)] text-[var(--pastel-rose-text)] border border-[#EBC6C2] dark:border-[#7A4B47]',
    dotColor: 'bg-[var(--pastel-rose-accent)]',
  },
};

export const PASTEL_TONES: PastelTone[] = ['sage', 'rose', 'lavender', 'butter', 'sky'];

export const PASTEL_COVER_STYLES: Record<
  PastelTone,
  { bg: string; spine: string; text: string; accent: string; border: string }
> = {
  sage: {
    bg: 'bg-[#DCE9DF] dark:bg-[#293B2E]',
    spine: 'bg-[#BDD3C3] dark:bg-[#3A5241]',
    text: 'text-[#24402D] dark:text-[#D5EAD9]',
    accent: 'text-[#4B7558] dark:text-[#9FC7AB]',
    border: 'border-[#C5D8CA] dark:border-[#415C49]',
  },
  rose: {
    bg: 'bg-[#F5DFDD] dark:bg-[#3E2726]',
    spine: 'bg-[#E9C3C0] dark:bg-[#573735]',
    text: 'text-[#5A2926] dark:text-[#F4D1CE]',
    accent: 'text-[#8E4F4B] dark:text-[#DF9C97]',
    border: 'border-[#EAC9C6] dark:border-[#623E3C]',
  },
  lavender: {
    bg: 'bg-[#E5E1F6] dark:bg-[#2D2944]',
    spine: 'bg-[#CFC8EC] dark:bg-[#413B61]',
    text: 'text-[#312A58] dark:text-[#DCD7F6]',
    accent: 'text-[#62589C] dark:text-[#ABA3DF]',
    border: 'border-[#D5CEF0] dark:border-[#49436C]',
  },
  butter: {
    bg: 'bg-[#F9ECD4] dark:bg-[#3D311E]',
    spine: 'bg-[#EED9B3] dark:bg-[#55442A]',
    text: 'text-[#553A14] dark:text-[#F5DFB8]',
    accent: 'text-[#8C6429] dark:text-[#DEB873]',
    border: 'border-[#EDDDC0] dark:border-[#5E4C30]',
  },
  sky: {
    bg: 'bg-[#DFECF4] dark:bg-[#243440]',
    spine: 'bg-[#C4DBE9] dark:bg-[#334A5B]',
    text: 'text-[#203D4F] dark:text-[#D3E7F4]',
    accent: 'text-[#4B748F] dark:text-[#8EB9D4]',
    border: 'border-[#C9DFEC] dark:border-[#3A5466]',
  },
};

export function pickPastelToneForTitle(title: string): PastelTone {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = (hash * 31 + title.charCodeAt(i)) >>> 0;
  }
  return PASTEL_TONES[hash % PASTEL_TONES.length];
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getBookProgressPercent(book: Book): number {
  if (book.shelf === 'finished') return 100;
  if (book.totalPages && book.totalPages > 0) {
    const pct = Math.round((book.currentPage / book.totalPages) * 100);
    return Math.max(0, Math.min(100, pct));
  }
  return Math.max(0, Math.min(100, Math.round(book.percentOverride ?? 0)));
}

export function applyShelfTransition(book: Book, nextShelf: ShelfStatus): Book {
  const today = getTodayIsoDate();
  const updated: Book = {
    ...book,
    shelf: nextShelf,
    updatedAt: new Date().toISOString(),
  };

  if (nextShelf === 'currently_reading' && !updated.startDate) {
    updated.startDate = today;
  }

  if (nextShelf === 'finished') {
    if (!updated.startDate) updated.startDate = today;
    if (!updated.finishDate) updated.finishDate = today;
    if (updated.totalPages && updated.totalPages > 0) {
      updated.currentPage = updated.totalPages;
    } else {
      updated.percentOverride = 100;
    }
  }

  return updated;
}

export function formatReadableDate(isoDate?: string): string {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function createBookId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `book-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const VALID_SHELVES = new Set<ShelfStatus>(SHELF_ORDER);
const VALID_TONES = new Set<PastelTone>(PASTEL_TONES);

export function validateAndParseImport(rawJson: string): TrackerExportPayload {
  const parsed: unknown = JSON.parse(rawJson);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Backup file must be a JSON object.');
  }

  const record = parsed as Record<string, unknown>;
  if (!Array.isArray(record.books)) {
    throw new Error('Backup file is missing a valid "books" array.');
  }

  const sanitizedBooks: Book[] = record.books.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Book entry #${idx + 1} is invalid.`);
    }
    const b = item as Record<string, unknown>;
    if (typeof b.title !== 'string' || !b.title.trim()) {
      throw new Error(`Book entry #${idx + 1} is missing a title.`);
    }
    const shelf: ShelfStatus =
      typeof b.shelf === 'string' && VALID_SHELVES.has(b.shelf as ShelfStatus)
        ? (b.shelf as ShelfStatus)
        : 'want_to_read';
    const pastelTone: PastelTone =
      typeof b.pastelTone === 'string' && VALID_TONES.has(b.pastelTone as PastelTone)
        ? (b.pastelTone as PastelTone)
        : pickPastelToneForTitle(b.title);

    return {
      id: typeof b.id === 'string' && b.id ? b.id : createBookId(),
      title: b.title.trim(),
      author: typeof b.author === 'string' && b.author.trim() ? b.author.trim() : 'Unknown Author',
      shelf,
      coverUrl: typeof b.coverUrl === 'string' && b.coverUrl.trim() ? b.coverUrl.trim() : undefined,
      pastelTone,
      totalPages:
        typeof b.totalPages === 'number' && b.totalPages > 0 ? Math.round(b.totalPages) : undefined,
      currentPage:
        typeof b.currentPage === 'number' && b.currentPage >= 0 ? Math.round(b.currentPage) : 0,
      percentOverride:
        typeof b.percentOverride === 'number'
          ? Math.max(0, Math.min(100, Math.round(b.percentOverride)))
          : undefined,
      rating:
        typeof b.rating === 'number' && b.rating >= 1 && b.rating <= 5
          ? Math.round(b.rating)
          : undefined,
      startDate: typeof b.startDate === 'string' ? b.startDate : undefined,
      finishDate: typeof b.finishDate === 'string' ? b.finishDate : undefined,
      genres: Array.isArray(b.genres)
        ? b.genres.filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
        : [],
      notes: typeof b.notes === 'string' ? b.notes : '',
      quotes: Array.isArray(b.quotes)
        ? b.quotes.filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
        : [],
      isbn: typeof b.isbn === 'string' ? b.isbn : undefined,
      publishedYear: typeof b.publishedYear === 'number' ? b.publishedYear : undefined,
      isSample: Boolean(b.isSample),
      addedAt: typeof b.addedAt === 'string' ? b.addedAt : new Date().toISOString(),
      updatedAt: typeof b.updatedAt === 'string' ? b.updatedAt : new Date().toISOString(),
    };
  });

  const rawSettings =
    record.settings && typeof record.settings === 'object'
      ? (record.settings as Record<string, unknown>)
      : {};

  const currentYear = new Date().getFullYear();

  return {
    version: 1,
    exportedAt:
      typeof record.exportedAt === 'string' ? record.exportedAt : new Date().toISOString(),
    settings: {
      yearlyGoal:
        typeof rawSettings.yearlyGoal === 'number' && rawSettings.yearlyGoal > 0
          ? Math.round(rawSettings.yearlyGoal)
          : 24,
      goalYear:
        typeof rawSettings.goalYear === 'number' && rawSettings.goalYear >= 2000
          ? Math.round(rawSettings.goalYear)
          : currentYear,
      theme: rawSettings.theme === 'dark' ? 'dark' : 'light',
    },
    books: sanitizedBooks,
  };
}
