import type { OpenLibrarySearchResult } from '../types/book';

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  isbn?: string[];
  number_of_pages_median?: number;
  first_publish_year?: number;
  subject?: string[];
}

interface OpenLibraryResponse {
  docs?: OpenLibraryDoc[];
}

const NOISE_SUBJECT_PATTERN = /^(accessible book|protected daisy|in library|large type|overdrive|internet archive)/i;

function pickGenres(subjects?: string[]): string[] {
  if (!subjects || subjects.length === 0) return [];
  const cleaned: string[] = [];
  for (const subject of subjects) {
    const trimmed = subject.trim();
    if (!trimmed || trimmed.length > 26 || NOISE_SUBJECT_PATTERN.test(trimmed)) {
      continue;
    }
    if (!cleaned.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())) {
      cleaned.push(trimmed);
    }
    if (cleaned.length >= 3) break;
  }
  return cleaned;
}

function pickIsbn(isbns?: string[]): string | undefined {
  if (!isbns || isbns.length === 0) return undefined;
  return isbns.find((code) => code.length === 13) ?? isbns[0];
}

export async function searchOpenLibrary(
  query: string,
  signal?: AbortSignal,
): Promise<OpenLibrarySearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    q: trimmed,
    limit: '10',
    fields:
      'key,title,author_name,cover_i,isbn,number_of_pages_median,first_publish_year,subject',
  });

  const response = await fetch(`https://openlibrary.org/search.json?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Open Library returned status ${response.status}`);
  }

  const data = (await response.json()) as OpenLibraryResponse;
  const docs = data.docs ?? [];

  return docs
    .filter((doc): doc is OpenLibraryDoc & { title: string } => Boolean(doc.title))
    .map((doc, index) => ({
      key: doc.key ?? `${doc.title}-${index}`,
      title: doc.title,
      author: doc.author_name?.[0] ?? 'Unknown Author',
      coverUrl: doc.cover_i
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg?default=false`
        : undefined,
      totalPages:
        doc.number_of_pages_median && doc.number_of_pages_median > 0
          ? doc.number_of_pages_median
          : undefined,
      publishedYear: doc.first_publish_year,
      isbn: pickIsbn(doc.isbn),
      genres: pickGenres(doc.subject),
    }));
}
