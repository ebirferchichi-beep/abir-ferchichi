import type { ShelfStatus } from '../types/book';
import { SHELF_META } from '../utils/bookHelpers';

interface ShelfBadgeProps {
  shelf: ShelfStatus;
  compact?: boolean;
}

export function ShelfBadge({ shelf, compact = false }: ShelfBadgeProps) {
  const meta = SHELF_META[shelf];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badgeStyle}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotColor}`} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
}
