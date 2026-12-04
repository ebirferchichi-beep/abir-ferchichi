export type ShelfStatus =
  | 'currently_reading'
  | 'want_to_read'
  | 'finished'
  | 'dnf';

export type PastelTone = 'sage' | 'rose' | 'lavender' | 'butter' | 'sky';

export type AppView = 'dashboard' | 'library' | 'stats';

export type LibraryViewMode = 'grid' | 'list';

export type LibrarySortBy =
  | 'updated_desc'
  | 'title_asc'
  | 'author_asc'
  | 'rating_desc'
  | 'progress_desc';

export interface Book {
  id: string;
  title: string;
  author: string;
  shelf: ShelfStatus;
  coverUrl?: string;
  pastelTone: PastelTone;
  totalPages?: number;
  currentPage: number;
  percentOverride?: number;
  rating?: number;
  startDate?: string;
  finishDate?: string;
  genres: string[];
  notes: string;
  quotes: string[];
  isbn?: string;
  publishedYear?: number;
  isSample?: boolean;
  addedAt: string;
  updatedAt: string;
}

export interface TrackerSettings {
  yearlyGoal: number;
  goalYear: number;
  theme: 'light' | 'dark';
}

export interface TrackerExportPayload {
  version: 1;
  exportedAt: string;
  settings: TrackerSettings;
  books: Book[];
}

export interface OpenLibrarySearchResult {
  key: string;
  title: string;
  author: string;
  coverUrl?: string;
  totalPages?: number;
  publishedYear?: number;
  isbn?: string;
  genres: string[];
}
