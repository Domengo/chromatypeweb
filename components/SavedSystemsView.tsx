'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  FolderOpen,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { buildAuditPairs } from '@/lib/export';
import type { SavedSystem } from '@/lib/types';

interface SavedSystemsViewProps {
  savedSystems: SavedSystem[];
  onLoadSystem: (system: SavedSystem) => void;
  onSaveCurrent: (name: string) => void;
  onRenameSystem: (id: string, name: string) => void;
  onDuplicateSystem: (id: string) => void;
  onDeleteSystem: (id: string) => void;
}

export default function SavedSystemsView({
  savedSystems,
  onLoadSystem,
  onSaveCurrent,
  onRenameSystem,
  onDuplicateSystem,
  onDeleteSystem,
}: SavedSystemsViewProps) {
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');

  const filtered = savedSystems.filter((sys) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      sys.name.toLowerCase().includes(q) ||
      sys.typography.displayFont.toLowerCase().includes(q) ||
      sys.typography.bodyFont.toLowerCase().includes(q) ||
      sys.mode.toLowerCase().includes(q)
    );
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setNameError('Enter a name for this system before saving.');
      return;
    }
    setNameError('');
    onSaveCurrent(trimmed);
    setNewName('');
  };

  const commitRename = (id: string) => {
    const trimmed = editingDraft.trim();
    if (!trimmed) {
      setEditingId(null);
      return;
    }
    onRenameSystem(id, trimmed);
    setEditingId(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Saved Systems
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Snapshots are stored locally in your browser so you can compare, duplicate, and reload explorations anytime.
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
          {savedSystems.length} saved
        </span>
      </div>

      {/* Save Current Form */}
      <form
        onSubmit={handleSave}
        noValidate
        className="flex flex-col sm:flex-row sm:items-start gap-3 pb-6 border-b border-zinc-200 dark:border-zinc-800"
      >
        <div className="flex-1 min-w-0">
          <label htmlFor="save-system-name" className="sr-only">
            System name
          </label>
          <input
            id="save-system-name"
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (nameError) setNameError('');
            }}
            placeholder="Name the current palette and type system (e.g., Harbor Docs Light)"
            className={`w-full px-3.5 py-2.5 text-sm rounded-md border bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 ${
              nameError
                ? 'border-red-500 focus:ring-red-500'
                : 'border-zinc-200 dark:border-zinc-700 focus:ring-zinc-400'
            }`}
          />
          {nameError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-1.5">
              {nameError}
            </p>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors shrink-0 whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Save current</span>
        </button>
      </form>

      {/* Search */}
      {savedSystems.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="search-saved-systems" className="sr-only">
            Search saved systems
          </label>
          <input
            id="search-saved-systems"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or font..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
          />
        </div>
      )}

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950">
          <FolderOpen className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {savedSystems.length === 0
              ? 'No saved systems yet'
              : 'No matching systems'}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {savedSystems.length === 0
              ? 'Enter a name above to save your active palette and typography scale.'
              : 'Try a different keyword or clear the filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((sys) => {
            const audit = buildAuditPairs(sys.colors);
            const passing = audit.filter((a) => a.evaluation.ratio >= a.requiredAA).length;
            const isEditing = editingId === sys.id;

            return (
              <article
                key={sys.id}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden flex flex-col justify-between"
              >
                {/* Palette Strip */}
                <div className="flex h-16 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex-1" style={{ backgroundColor: sys.colors.background }} />
                  <div className="flex-1" style={{ backgroundColor: sys.colors.surface }} />
                  <div className="flex-1" style={{ backgroundColor: sys.colors.text }} />
                  <div className="flex-1" style={{ backgroundColor: sys.colors.primary }} />
                  <div className="flex-1" style={{ backgroundColor: sys.colors.secondary }} />
                  <div className="flex-1" style={{ backgroundColor: sys.colors.accent }} />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editingDraft}
                          onChange={(e) => setEditingDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(sys.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          aria-label={`Rename ${sys.name}`}
                          className="flex-1 px-2.5 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(sys.id)}
                          aria-label="Confirm rename"
                          className="p-1.5 rounded text-emerald-700 dark:text-emerald-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="p-1.5 rounded text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {sys.name}
                      </h2>
                    )}

                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 space-x-1.5">
                      <span className="capitalize">{sys.mode}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {sys.typography.displayFont} / {sys.typography.bodyFont}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {passing}/{audit.length} AA
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadSystem(sys)}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors"
                    >
                      Load system
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(sys.id);
                          setEditingDraft(sys.name);
                        }}
                        aria-label={`Rename ${sys.name}`}
                        className="p-2 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateSystem(sys.id)}
                        aria-label={`Duplicate ${sys.name}`}
                        className="p-2 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSystem(sys.id)}
                        aria-label={`Delete ${sys.name}`}
                        className="p-2 rounded text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
