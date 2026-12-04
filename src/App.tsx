import { useState } from 'react';
import { AddBookModal } from './components/AddBookModal';
import { BookDetailDrawer } from './components/BookDetailDrawer';
import { DashboardView } from './components/DashboardView';
import { LibraryView } from './components/LibraryView';
import { Navbar } from './components/Navbar';
import { SettingsModal } from './components/SettingsModal';
import { StatsView } from './components/StatsView';
import { useReadingTracker } from './hooks/useReadingTracker';
import type { AppView } from './types/book';

export function App() {
  const {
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
  } = useReadingTracker();

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const selectedBook = books.find((b) => b.id === selectedBookId) ?? null;

  return (
    <div className="min-h-screen bg-[var(--paper-bg)] text-[var(--ink-primary)]">
      <Navbar
        activeView={activeView}
        onChangeView={setActiveView}
        onOpenAddBook={() => setIsAddOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        theme={settings.theme}
        onToggleTheme={toggleTheme}
        totalBooks={books.length}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeView === 'dashboard' && (
          <DashboardView
            books={books}
            settings={settings}
            hasSampleBooks={hasSampleBooks}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onUpdateProgress={updateProgress}
            onMoveShelf={moveShelf}
            onOpenAddBook={() => setIsAddOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onClearSamples={clearSampleBooks}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            books={books}
            onSelectBook={(book) => setSelectedBookId(book.id)}
            onOpenAddBook={() => setIsAddOpen(true)}
          />
        )}

        {activeView === 'stats' && (
          <StatsView
            books={books}
            settings={settings}
            onSelectBook={(book) => setSelectedBookId(book.id)}
          />
        )}
      </main>

      <BookDetailDrawer
        key={selectedBook?.id ?? 'closed'}
        book={selectedBook}
        onClose={() => setSelectedBookId(null)}
        onUpdateBook={updateBook}
        onMoveShelf={moveShelf}
        onUpdateProgress={updateProgress}
        onDeleteBook={deleteBook}
      />

      <AddBookModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAddBook={addBook}
      />

      <SettingsModal
        key={isSettingsOpen ? 'open' : 'closed'}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        hasSampleBooks={hasSampleBooks}
        onUpdateSettings={updateSettings}
        onClearSampleBooks={clearSampleBooks}
        onRestoreSampleBooks={restoreSampleBooks}
        onBuildExport={buildExportPayload}
        onImportData={importData}
      />
    </div>
  );
}

export default App;
