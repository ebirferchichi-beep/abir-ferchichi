import { useEffect, useRef, useState } from 'react';
import { Download, Moon, RotateCcw, Sun, Trash2, Upload, X } from 'lucide-react';
import type { TrackerExportPayload, TrackerSettings } from '../types/book';
import { getTodayIsoDate, validateAndParseImport } from '../utils/bookHelpers';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TrackerSettings;
  hasSampleBooks: boolean;
  onUpdateSettings: (patch: Partial<TrackerSettings>) => void;
  onClearSampleBooks: () => void;
  onRestoreSampleBooks: () => void;
  onBuildExport: () => TrackerExportPayload;
  onImportData: (payload: TrackerExportPayload, mode: 'replace' | 'merge') => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  hasSampleBooks,
  onUpdateSettings,
  onClearSampleBooks,
  onRestoreSampleBooks,
  onBuildExport,
  onImportData,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingPayload, setPendingPayload] = useState<TrackerExportPayload | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = onBuildExport();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `folio-reading-backup-${getTodayIsoDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      text: `Exported ${payload.books.length} books to JSON backup.`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = validateAndParseImport(text);
      setPendingPayload(parsed);
      setFeedback(null);
    } catch (err) {
      setPendingPayload(null);
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Invalid JSON backup file.',
      });
    }
  };

  const applyImport = (mode: 'replace' | 'merge') => {
    if (!pendingPayload) return;
    onImportData(pendingPayload, mode);
    setFeedback({
      type: 'success',
      text:
        mode === 'replace'
          ? `Replaced library with ${pendingPayload.books.length} imported books.`
          : `Merged ${pendingPayload.books.length} books into your library.`,
    });
    setPendingPayload(null);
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
        aria-label="Settings and backup"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[var(--paper-border)] bg-[var(--paper-bg)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--paper-border)] bg-[var(--paper-card)] px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[var(--ink-primary)]">
              Settings & Backup
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              Reading goal, theme, and JSON library portability.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--paper-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Reading Goal */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Yearly Reading Goal
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  Target Books
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={settings.yearlyGoal}
                  onChange={(e) => {
                    const num = Math.max(1, Math.round(Number(e.target.value) || 1));
                    onUpdateSettings({ yearlyGoal: num });
                  }}
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[var(--ink-secondary)]">
                  Goal Year
                </label>
                <input
                  type="number"
                  min={2000}
                  max={2100}
                  value={settings.goalYear}
                  onChange={(e) => {
                    const yr = Math.max(2000, Math.round(Number(e.target.value) || 2026));
                    onUpdateSettings({ goalYear: yr });
                  }}
                  className="w-full rounded-xl border border-[var(--paper-border)] bg-[var(--paper-card)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
              Appearance
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  settings.theme === 'light'
                    ? 'border-[#EAD4AD] bg-[var(--pastel-butter-bg)] text-[var(--pastel-butter-text)]'
                    : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)]'
                }`}
              >
                <Sun className="h-4 w-4" />
                Paper & Pastel
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                  settings.theme === 'dark'
                    ? 'border-[#5C548E] bg-[var(--pastel-lavender-bg)] text-[var(--pastel-lavender-text)]'
                    : 'border-[var(--paper-border)] bg-[var(--paper-card)] text-[var(--ink-secondary)]'
                }`}
              >
                <Moon className="h-4 w-4" />
                Midnight Study
              </button>
            </div>
          </div>

          {/* JSON Export / Import */}
          <div className="space-y-3 rounded-2xl border border-[var(--paper-border)] bg-[var(--paper-card)] p-4">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[var(--ink-secondary)] uppercase">
                JSON Backup & Restore
              </h3>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Your library is saved in this browser’s local storage. Export anytime for safekeeping.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--pastel-sage-bg)] px-4 py-2 text-xs font-semibold text-[var(--pastel-sage-text)] hover:brightness-95"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-bg)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--paper-muted)]"
              >
                <Upload className="h-3.5 w-3.5" />
                Import JSON
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {pendingPayload && (
              <div className="space-y-2 rounded-xl border border-[var(--paper-border)] bg-[var(--paper-bg)] p-3">
                <p className="text-xs text-[var(--ink-primary)]">
                  Ready to import <strong>{pendingPayload.books.length} books</strong>. How should we apply them?
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyImport('merge')}
                    className="rounded-full bg-[var(--pastel-lavender-bg)] px-3 py-1 text-xs font-semibold text-[var(--pastel-lavender-text)]"
                  >
                    Merge with current
                  </button>
                  <button
                    type="button"
                    onClick={() => applyImport('replace')}
                    className="rounded-full bg-[var(--pastel-rose-bg)] px-3 py-1 text-xs font-semibold text-[var(--pastel-rose-text)]"
                  >
                    Replace library
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingPayload(null)}
                    className="rounded-full px-3 py-1 text-xs text-[var(--ink-secondary)]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {feedback && (
              <p
                className={`rounded-xl px-3 py-2 text-xs font-medium ${
                  feedback.type === 'error'
                    ? 'bg-[var(--pastel-rose-bg)] text-[var(--pastel-rose-text)]'
                    : 'bg-[var(--pastel-sage-bg)] text-[var(--pastel-sage-text)]'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </div>

          {/* Sample Books Controls */}
          <div className="flex items-center justify-between border-t border-[var(--paper-border)] pt-4">
            <div>
              <p className="text-xs font-semibold text-[var(--ink-primary)]">Sample Books</p>
              <p className="text-[11px] text-[var(--ink-secondary)]">
                {hasSampleBooks
                  ? 'Clear starter sample books without touching books you added.'
                  : 'Restore the 8 starter sample books if you want examples.'}
              </p>
            </div>
            {hasSampleBooks ? (
              <button
                type="button"
                onClick={() => {
                  onClearSampleBooks();
                  setFeedback({ type: 'success', text: 'Sample books cleared.' });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--pastel-rose-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--pastel-rose-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Samples
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onRestoreSampleBooks();
                  setFeedback({ type: 'success', text: 'Sample books restored.' });
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--paper-border)] bg-[var(--paper-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restore Samples
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
