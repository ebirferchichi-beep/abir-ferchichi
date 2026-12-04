import { useState } from 'react';
import type { PastelTone } from '../types/book';
import { PASTEL_COVER_STYLES } from '../utils/bookHelpers';

interface BookCoverProps {
  title: string;
  author: string;
  coverUrl?: string;
  pastelTone: PastelTone;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BookCoverProps['size']>, string> = {
  xs: 'w-11 h-16 rounded-md',
  sm: 'w-16 h-24 rounded-lg',
  md: 'w-24 h-36 rounded-lg',
  lg: 'w-32 h-48 rounded-xl',
};

const TITLE_TEXT_CLASSES: Record<NonNullable<BookCoverProps['size']>, string> = {
  xs: 'text-[8px] leading-tight line-clamp-3',
  sm: 'text-[10px] leading-tight line-clamp-3',
  md: 'text-xs leading-snug line-clamp-4',
  lg: 'text-sm leading-snug line-clamp-4',
};

export function BookCover({
  title,
  author,
  coverUrl,
  pastelTone,
  size = 'md',
  className = '',
}: BookCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const tone = PASTEL_COVER_STYLES[pastelTone];
  const sizeClass = SIZE_CLASSES[size];

  if (coverUrl && failedUrl !== coverUrl) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-[var(--paper-border)] bg-[var(--paper-muted)] shadow-sm ${sizeClass} ${className}`}
      >
        <img
          src={coverUrl}
          alt={`Cover of ${title}`}
          loading="lazy"
          onError={() => setFailedUrl(coverUrl)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden border shadow-sm select-none ${tone.bg} ${tone.border} ${sizeClass} ${className}`}
      aria-label={`Generated cover for ${title}`}
    >
      {/* Subtle cloth book spine crease */}
      <div className={`absolute inset-y-0 left-0 w-[12%] border-r border-black/5 dark:border-white/5 ${tone.spine}`} />
      <div className="relative flex h-full flex-col justify-between p-2 pl-[18%]">
        <div className="border-t border-b border-current/20 py-1">
          <p className={`font-serif font-semibold tracking-tight ${tone.text} ${TITLE_TEXT_CLASSES[size]}`}>
            {title}
          </p>
        </div>
        {size !== 'xs' && (
          <p className={`truncate text-[10px] font-medium ${tone.accent}`}>
            {author}
          </p>
        )}
      </div>
    </div>
  );
}
