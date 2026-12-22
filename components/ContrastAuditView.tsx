'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  Eye,
  Info,
  Moon,
  Sun,
  Wand2,
  XCircle,
} from 'lucide-react';
import { buildAuditPairs } from '@/lib/export';
import { simulatePalette } from '@/lib/color';
import type {
  ColorBlindMode,
  ContrastAuditPair,
  DualThemePalette,
  ThemeMode,
} from '@/lib/types';

interface ContrastAuditViewProps {
  themes: DualThemePalette;
  editingTheme: ThemeMode;
  cvdMode: ColorBlindMode;
  onChangeEditingTheme: (mode: ThemeMode) => void;
  onChangeCvdMode: (mode: ColorBlindMode) => void;
  onAutoFixPair: (pair: ContrastAuditPair, targetRatio: number) => void;
  onFixAllFailing: () => void;
}

const CVD_MODES: Array<{ id: ColorBlindMode; label: string }> = [
  { id: 'normal', label: 'Normal vision' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
];

export default function ContrastAuditView({
  themes,
  editingTheme,
  cvdMode,
  onChangeEditingTheme,
  onChangeCvdMode,
  onAutoFixPair,
  onFixAllFailing,
}: ContrastAuditViewProps) {
  const [filter, setFilter] = useState<'all' | 'failing' | 'aaa'>('all');

  const activePalette = themes[editingTheme];
  const displayPalette = simulatePalette(activePalette, cvdMode);
  const auditPairs = buildAuditPairs(displayPalette);
  const rawPairs = buildAuditPairs(activePalette);

  const lightFailCount = buildAuditPairs(themes.light).filter(
    (p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA
  ).length;
  const darkFailCount = buildAuditPairs(themes.dark).filter(
    (p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA
  ).length;

  const failingPairs = rawPairs.filter(
    (p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA
  );
  const aaaPairs = rawPairs.filter((p) => p.evaluation.ratio >= p.requiredAAA);
  const aaPairs = rawPairs.filter(
    (p) => p.isLargeOrUi || p.evaluation.ratio >= p.requiredAA
  );

  const visiblePairs = auditPairs.filter((pair) => {
    if (filter === 'failing') return !pair.isLargeOrUi && pair.evaluation.ratio < pair.requiredAA;
    if (filter === 'aaa') return pair.evaluation.ratio >= pair.requiredAAA;
    return true;
  });

  const getStatusDisplay = (pair: ContrastAuditPair) => {
    if (pair.isLargeOrUi) {
      if (pair.evaluation.ratio >= 3.0) {
        return {
          label: 'UI Border AA (3:1+)',
          className: 'text-emerald-700 dark:text-emerald-400',
          Icon: CheckCircle2,
        };
      }
      return {
        label: 'Soft divider',
        className: 'text-zinc-600 dark:text-zinc-400',
        Icon: Info,
      };
    }
    if (pair.evaluation.ratio >= pair.requiredAAA) {
      return {
        label: 'AAA Pass',
        className: 'text-emerald-700 dark:text-emerald-400',
        Icon: CheckCircle2,
      };
    }
    if (pair.evaluation.ratio >= pair.requiredAA) {
      return {
        label: 'AA Pass',
        className: 'text-emerald-700 dark:text-emerald-400',
        Icon: CheckCircle2,
      };
    }
    if (pair.evaluation.ratio >= 3.0) {
      return {
        label: 'AA Large Only',
        className: 'text-amber-700 dark:text-amber-400',
        Icon: AlertTriangle,
      };
    }
    return {
      label: 'Fail',
      className: 'text-red-700 dark:text-red-400',
      Icon: XCircle,
    };
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            WCAG Contrast Audit
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            Audit both Light and Dark themes against WCAG 2.1 luminance ratios and auto-fix failing tokens while preserving hue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            role="tablist"
            aria-label="Audit theme"
            className="inline-flex items-center gap-1 p-1 bg-zinc-200/75 dark:bg-zinc-900 rounded-lg"
          >
            <button
              role="tab"
              type="button"
              aria-selected={editingTheme === 'light'}
              onClick={() => onChangeEditingTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                editingTheme === 'light'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
              {lightFailCount > 0 && (
                <span className="font-mono text-[11px] text-red-600 dark:text-red-400">
                  ({lightFailCount})
                </span>
              )}
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={editingTheme === 'dark'}
              onClick={() => onChangeEditingTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                editingTheme === 'dark'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
              {darkFailCount > 0 && (
                <span className="font-mono text-[11px] text-red-600 dark:text-red-400">
                  ({darkFailCount})
                </span>
              )}
            </button>
          </div>

          {failingPairs.length > 0 && (
            <button
              type="button"
              onClick={onFixAllFailing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Fix {failingPairs.length} failing</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
            {editingTheme} passing AA
          </div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-1">
            {aaPairs.length} / {rawPairs.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
            {editingTheme} passing AAA
          </div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 mt-1">
            {aaaPairs.length} / {rawPairs.length}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Needs attention</div>
          <div
            className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${
              failingPairs.length > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}
          >
            {failingPairs.length}
          </div>
        </div>
      </div>

      {/* Controls: Filter + Color Vision Simulation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter contrast pairs"
          className="inline-flex items-center gap-1 p-1 bg-zinc-200/70 dark:bg-zinc-900 rounded-lg self-start"
        >
          {(
            [
              { id: 'all', label: `All (${rawPairs.length})` },
              { id: 'failing', label: `Failing (${failingPairs.length})` },
              { id: 'aaa', label: `AAA (${aaaPairs.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={filter === item.id}
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                filter === item.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
          <label htmlFor="audit-cvd-select" className="text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
            Simulate
          </label>
          <select
            id="audit-cvd-select"
            value={cvdMode}
            onChange={(e) => onChangeCvdMode(e.target.value as ColorBlindMode)}
            className="px-2.5 py-1.5 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
          >
            {CVD_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Audit Rows */}
      {visiblePairs.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-3" />
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {filter === 'failing'
              ? `Every pairing in the ${editingTheme} theme passes WCAG AA`
              : 'No pairings match this filter'}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {filter === 'failing'
              ? 'All foreground text and button labels meet minimum luminance contrast standards.'
              : 'Switch back to All to inspect the complete matrix.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y divide-zinc-200 dark:divide-zinc-800 overflow-hidden">
          {visiblePairs.map((pair) => {
            const rawPair = rawPairs.find((r) => r.id === pair.id) ?? pair;
            const status = getStatusDisplay(pair);
            const StatusIcon = status.Icon;
            const needsAA = !rawPair.isLargeOrUi && rawPair.evaluation.ratio < rawPair.requiredAA;
            const needsUiBoost = rawPair.isLargeOrUi && rawPair.evaluation.ratio < 3.0;
            const canFixAAA =
              !rawPair.isLargeOrUi && !needsAA && rawPair.evaluation.ratio < rawPair.requiredAAA;

            return (
              <div
                key={pair.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40 transition-colors"
                data-pair-id={pair.id}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="w-24 h-14 rounded-md shrink-0 flex flex-col items-center justify-center border border-black/10 dark:border-white/10"
                    style={{ backgroundColor: pair.bgHex, color: pair.fgHex }}
                  >
                    {pair.isLargeOrUi ? (
                      <div className="w-12 h-6 rounded border-2" style={{ borderColor: pair.fgHex }} />
                    ) : (
                      <>
                        <span className="text-lg font-semibold leading-none">Aa</span>
                        <span className="text-[10px] mt-1">Sample</span>
                      </>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {pair.label}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {pair.usage}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-zinc-600 dark:text-zinc-400 mt-1">
                      <span>{pair.fgHex}</span>
                      <span aria-hidden="true">on</span>
                      <span>{pair.bgHex}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                  <div className="text-left md:text-right">
                    <div className="text-lg font-semibold font-mono tabular-nums text-zinc-900 dark:text-zinc-100 leading-tight">
                      {pair.evaluation.ratio.toFixed(2)}:1
                    </div>
                    <div className={`inline-flex items-center gap-1 text-xs font-medium mt-0.5 ${status.className}`}>
                      <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{status.label}</span>
                    </div>
                  </div>

                  <div className="w-[108px] flex justify-end shrink-0">
                    {needsAA && rawPair.fixTarget ? (
                      <button
                        type="button"
                        onClick={() => onAutoFixPair(rawPair, rawPair.requiredAA)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors whitespace-nowrap"
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>Fix AA</span>
                      </button>
                    ) : needsUiBoost && rawPair.fixTarget ? (
                      <button
                        type="button"
                        onClick={() => onAutoFixPair(rawPair, 3.0)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                      >
                        <ArrowUp className="w-3 h-3" />
                        <span>Boost 3:1</span>
                      </button>
                    ) : canFixAAA && rawPair.fixTarget ? (
                      <button
                        type="button"
                        onClick={() => onAutoFixPair(rawPair, rawPair.requiredAAA)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
                      >
                        <ArrowUp className="w-3 h-3" />
                        <span>Target AAA</span>
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">Optimal</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
