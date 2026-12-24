'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookmarkPlus,
  Columns2,
  Pin,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  compareConfigurations,
  computeConfigFingerprint,
  formatRelativeTime,
  HISTORY_SOURCE_LABELS,
} from '@/lib/history';
import type {
  DualThemePalette,
  HistoryEntry,
  HistorySource,
  PaletteRole,
  ThemeMode,
  TypographyConfig,
} from '@/lib/types';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  entries: HistoryEntry[];
  currentName: string;
  currentThemes: DualThemePalette;
  currentTypography: TypographyConfig;
  onSaveSnapshot: (name?: string) => void;
  onRestoreEntry: (entry: HistoryEntry) => void;
  onTogglePin: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

const SWATCH_ROLES: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

const SOURCE_FILTERS: Array<{ id: 'all' | HistorySource; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'harmony', label: 'Harmony' },
  { id: 'preset', label: 'Presets' },
  { id: 'import', label: 'Imports' },
  { id: 'manual', label: 'Saved' },
];

export default function HistoryPanel({
  isOpen,
  onClose,
  entries,
  currentName,
  currentThemes,
  currentTypography,
  onSaveSnapshot,
  onRestoreEntry,
  onTogglePin,
  onDeleteEntry,
  onClearAll,
}: HistoryPanelProps) {
  const [filter, setFilter] = useState<'all' | HistorySource>('all');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [diffMode, setDiffMode] = useState<ThemeMode>('light');
  const [confirmClear, setConfirmClear] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const currentFingerprint = useMemo(
    () => computeConfigFingerprint(currentThemes, currentTypography),
    [currentThemes, currentTypography]
  );

  const activeCompareIds = useMemo(
    () => compareIds.filter((id) => entries.some((e) => e.id === id)),
    [compareIds, entries]
  );

  const filteredEntries = useMemo(() => {
    const base = filter === 'all' ? entries : entries.filter((e) => e.source === filter);
    return [...base].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [entries, filter]);

  const handleToggleCompare = (id: string) => {
    const isRemoving = activeCompareIds.includes(id);
    setCompareIds((prev) => {
      const clean = prev.filter((x) => entries.some((e) => e.id === x));
      if (clean.includes(id)) return clean.filter((x) => x !== id);
      return clean.length >= 2 ? [clean[1], id] : [...clean, id];
    });
    if (!isRemoving) {
      window.setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }, 0);
    }
  };

  // Resolve comparison pair: 1 selected compares Snapshot vs Current; 2 compares A vs B
  const comparisonPair = useMemo(() => {
    if (activeCompareIds.length === 0) return null;
    if (activeCompareIds.length === 1) {
      const entryA = entries.find((e) => e.id === activeCompareIds[0]);
      if (!entryA) return null;
      return {
        labelA: entryA.name,
        labelB: `Current (${currentName})`,
        entryA,
        entryB: null as HistoryEntry | null,
        data: compareConfigurations(entryA, {
          themes: currentThemes,
          typography: currentTypography,
        }),
      };
    }
    const entryA = entries.find((e) => e.id === activeCompareIds[0]);
    const entryB = entries.find((e) => e.id === activeCompareIds[1]);
    if (!entryA || !entryB) return null;
    return {
      labelA: entryA.name,
      labelB: entryB.name,
      entryA,
      entryB,
      data: compareConfigurations(entryA, entryB),
    };
  }, [activeCompareIds, entries, currentName, currentThemes, currentTypography]);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSnapshot(snapshotLabel.trim() || undefined);
    setSnapshotLabel('');
  };

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      window.setTimeout(() => setConfirmClear(false), 3200);
      return;
    }
    onClearAll();
    setCompareIds([]);
    setConfirmClear(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-panel-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-zinc-950/40 backdrop-blur-[1px]"
            onClick={onClose}
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[460px] h-full bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="history-panel-title"
                  className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Local History
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                  {entries.length} snapshot{entries.length === 1 ? '' : 's'} stored in this browser
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {entries.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearClick}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      confirmClear
                        ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {confirmClear ? 'Confirm clear' : 'Clear'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close history panel"
                  className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Save Current Snapshot */}
            <form
              onSubmit={handleSaveSubmit}
              className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50/70 dark:bg-zinc-900/40"
            >
              <label htmlFor="history-snapshot-name" className="sr-only">
                Snapshot label
              </label>
              <input
                id="history-snapshot-name"
                type="text"
                maxLength={48}
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                placeholder={`Label snapshot (default: ${currentName})`}
                className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors shrink-0"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save snapshot</span>
              </button>
            </form>

            {/* Source Filters */}
            <div className="px-5 py-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-1 overflow-x-auto">
              {SOURCE_FILTERS.map((item) => {
                const active = filter === item.id;
                const count =
                  item.id === 'all'
                    ? entries.length
                    : entries.filter((e) => e.source === item.id).length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {item.label}
                    {count > 0 ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body: Optional Side-by-Side Comparison + History List */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
            >
              {/* Side-by-Side Compare View */}
              {comparisonPair && (
                <section
                  aria-label="Configuration comparison"
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50/80 dark:bg-zinc-900/60 overflow-hidden"
                >
                  <div className="px-3.5 py-2.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Columns2 className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        Comparing {activeCompareIds.length === 1 ? 'against current' : 'two snapshots'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCompareIds([])}
                      className="text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      Clear compare
                    </button>
                  </div>

                  {/* A vs B Labels + Theme Diff Switch */}
                  <div className="px-3.5 py-2.5 border-b border-zinc-200 dark:border-zinc-800 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="min-w-0">
                        <div className="font-mono uppercase text-[10px] text-zinc-400">Snapshot A</div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {comparisonPair.labelA}
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div className="font-mono uppercase text-[10px] text-zinc-400">
                          {comparisonPair.entryB ? 'Snapshot B' : 'Active'}
                        </div>
                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                          {comparisonPair.labelB}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div
                        role="tablist"
                        aria-label="Comparison theme"
                        className="inline-flex items-center gap-1 p-0.5 bg-zinc-200/80 dark:bg-zinc-800 rounded-md"
                      >
                        {(['light', 'dark'] as const).map((m) => (
                          <button
                            key={m}
                            role="tab"
                            type="button"
                            aria-selected={diffMode === m}
                            onClick={() => setDiffMode(m)}
                            className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors ${
                              diffMode === m
                                ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-sm'
                                : 'text-zinc-600 dark:text-zinc-400'
                            }`}
                          >
                            {m === 'light' ? 'Light' : 'Dark'} ({comparisonPair.data.changedColorsCount[m]})
                          </button>
                        ))}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        Text/Bg: {comparisonPair.data.textBgRatioA[diffMode].toFixed(1)} vs{' '}
                        {comparisonPair.data.textBgRatioB[diffMode].toFixed(1)}:1
                      </div>
                    </div>
                  </div>

                  {/* Color Role Diff Rows */}
                  <div className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80">
                    {comparisonPair.data.colorDiffs[diffMode].map((row) => (
                      <div
                        key={row.role}
                        className={`px-3.5 py-1.5 grid grid-cols-[84px_1fr_1fr] items-center gap-2 text-[11px] ${
                          row.changed ? 'bg-white dark:bg-zinc-950' : 'opacity-65'
                        }`}
                      >
                        <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                          {row.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                          <span
                            className="w-3.5 h-3.5 rounded-sm border border-black/15 dark:border-white/20 shrink-0"
                            style={{ backgroundColor: row.hexA }}
                          />
                          <span>{row.hexA}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                          <span
                            className="w-3.5 h-3.5 rounded-sm border border-black/15 dark:border-white/20 shrink-0"
                            style={{ backgroundColor: row.hexB }}
                          />
                          <span>{row.hexB}</span>
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Typography Diff Rows */}
                  <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200/70 dark:divide-zinc-800/80">
                    {comparisonPair.data.typographyDiffs.map((row) => (
                      <div
                        key={row.key}
                        className={`px-3.5 py-1.5 grid grid-cols-[84px_1fr_1fr] items-center gap-2 text-[11px] ${
                          row.changed ? 'bg-white dark:bg-zinc-950' : 'opacity-60'
                        }`}
                      >
                        <span className="text-zinc-500 dark:text-zinc-400 truncate">{row.label}</span>
                        <span className="text-zinc-800 dark:text-zinc-200 truncate font-medium">
                          {row.valueA}
                        </span>
                        <span className="text-zinc-800 dark:text-zinc-200 truncate font-medium">
                          {row.valueB}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Restore buttons inside compare card */}
                  <div className="px-3.5 py-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRestoreEntry(comparisonPair.entryA)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore A</span>
                    </button>
                    {comparisonPair.entryB && (
                      <button
                        type="button"
                        onClick={() => onRestoreEntry(comparisonPair.entryB!)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore B</span>
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* Hint when nothing selected for compare */}
              {!comparisonPair && entries.length > 0 && (
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Select Compare on 1 entry to diff against your current setup, or on 2 entries to compare them side by side.
                </p>
              )}

              {/* Entry List */}
              {filteredEntries.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                    No history snapshots yet
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Generate a palette, shuffle harmonies, import tokens, or save a snapshot above.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {filteredEntries.map((entry) => {
                    const isComparing = activeCompareIds.includes(entry.id);
                    const compareSlot = isComparing
                      ? activeCompareIds.indexOf(entry.id) === 0
                        ? 'A'
                        : 'B'
                      : null;
                    const isCurrent =
                      computeConfigFingerprint(entry.themes, entry.typography) ===
                      currentFingerprint;

                    return (
                      <li
                        key={entry.id}
                        className={`p-3.5 rounded-lg border transition-colors ${
                          isComparing
                            ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900/70'
                            : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        {/* Title + meta */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                                {entry.name}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                                  Active
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono">{HISTORY_SOURCE_LABELS[entry.source]}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatRelativeTime(entry.createdAt)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">
                                {entry.typography.displayFont} / {entry.typography.bodyFont}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onTogglePin(entry.id)}
                              aria-pressed={Boolean(entry.pinned)}
                              aria-label={entry.pinned ? `Unpin ${entry.name}` : `Pin ${entry.name}`}
                              className={`p-1.5 rounded transition-colors ${
                                entry.pinned
                                  ? 'text-zinc-900 dark:text-white bg-zinc-200/80 dark:bg-zinc-800'
                                  : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEntry(entry.id)}
                              aria-label={`Delete ${entry.name}`}
                              className="p-1.5 rounded text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {entry.note && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1.5 line-clamp-2">
                            {entry.note}
                          </p>
                        )}

                        {/* Compact dual-theme swatches */}
                        <div className="mt-2.5 grid grid-cols-2 gap-2">
                          <div className="flex h-4 rounded-sm overflow-hidden border border-black/10 dark:border-white/10" title="Light palette">
                            {SWATCH_ROLES.map((r) => (
                              <span
                                key={`l-${r}`}
                                className="flex-1"
                                style={{ backgroundColor: entry.themes.light[r] }}
                              />
                            ))}
                          </div>
                          <div className="flex h-4 rounded-sm overflow-hidden border border-black/10 dark:border-white/10" title="Dark palette">
                            {SWATCH_ROLES.map((r) => (
                              <span
                                key={`d-${r}`}
                                className="flex-1"
                                style={{ backgroundColor: entry.themes.dark[r] }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                            {entry.typography.baseSize}px · {entry.typography.scaleRatio}×
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-pressed={isComparing}
                              onClick={() => handleToggleCompare(entry.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                                isComparing
                                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                                  : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                              }`}
                            >
                              <Columns2 className="w-3 h-3" />
                              <span>{compareSlot ? `Compare ${compareSlot}` : 'Compare'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRestoreEntry(entry)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restore</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
