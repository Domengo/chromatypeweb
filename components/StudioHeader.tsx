'use client';

import type { StudioView } from '@/lib/types';

interface StudioHeaderProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  onOpenExport: () => void;
  failingCount: number;
  savedCount: number;
}

const NAV_ITEMS: Array<{ id: StudioView; label: string }> = [
  { id: 'preview', label: 'Preview' },
  { id: 'contrast', label: 'Contrast' },
  { id: 'scale', label: 'Type Scale' },
  { id: 'saved', label: 'Saved' },
];

export default function StudioHeader({
  activeView,
  onSelectView,
  onOpenExport,
  failingCount,
  savedCount,
}: StudioHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 sm:gap-8 h-14 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('preview')}
          className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-100 whitespace-nowrap shrink-0 focus-visible:rounded"
        >
          Swatch &amp; Scale
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Studio views"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const suffix =
              item.id === 'contrast' && failingCount > 0
                ? ` (${failingCount})`
                : item.id === 'saved'
                ? ` (${savedCount})`
                : '';

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative py-4 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-zinc-950 dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                <span>{item.label}</span>
                {suffix && (
                  <span
                    className={`ml-1.5 font-mono text-xs tabular-nums ${
                      item.id === 'contrast' && failingCount > 0
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {suffix.trim()}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-zinc-900 dark:bg-zinc-100"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Export CSS
          </button>
        </div>
      </div>

      {/* Compact mobile view bar (keeps total sticky height well under 15% of 844px) */}
      <nav
        aria-label="Studio views mobile"
        className="flex md:hidden items-center gap-1 px-3 pb-2 overflow-x-auto border-t border-zinc-100 dark:border-zinc-900"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectView(item.id)}
              className={`px-3 py-1.5 mt-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
              }`}
            >
              {item.label}
              {item.id === 'contrast' && failingCount > 0 ? ` (${failingCount})` : ''}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
