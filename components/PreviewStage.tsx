'use client';

import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Columns2,
  Copy,
  Eye,
  History,
  Link2,
  Monitor,
  Moon,
  Plus,
  Smartphone,
  Sun,
  Tablet,
  Upload,
  Wand2,
  XCircle,
} from 'lucide-react';
import PreviewCardsBundle from './PreviewCardsBundle';
import { bestInkOn, evaluateContrast, getContrastRatio } from '@/lib/color';
import type {
  ColorBlindMode,
  DualThemePalette,
  PreviewThemeView,
  PreviewViewport,
  ThemeMode,
  TypographyConfig,
} from '@/lib/types';

interface PreviewStageProps {
  themes: DualThemePalette;
  editingTheme: ThemeMode;
  previewThemeView: PreviewThemeView;
  previewViewport: PreviewViewport;
  typography: TypographyConfig;
  cvdMode: ColorBlindMode;
  activeSystemName: string;
  aiEnabled: boolean;
  historyCount: number;
  onChangePreviewThemeView: (view: PreviewThemeView) => void;
  onChangePreviewViewport: (vp: PreviewViewport) => void;
  onChangeCvdMode: (mode: ColorBlindMode) => void;
  onJumpToContrast: () => void;
  onCopyQuickCss: () => void;
  onOpenImport: () => void;
  onOpenAiGenerator: () => void;
  onOpenHistory: () => void;
  onShareLink: () => void;
  onSaveSystemPrompt: () => void;
  onCopyHex: (hex: string, label?: string) => void;
}

const CVD_MODES: Array<{ id: ColorBlindMode; label: string }> = [
  { id: 'normal', label: 'Normal' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
];

export default function PreviewStage({
  themes,
  editingTheme,
  previewThemeView,
  previewViewport,
  typography,
  cvdMode,
  activeSystemName,
  aiEnabled,
  historyCount,
  onChangePreviewThemeView,
  onChangePreviewViewport,
  onChangeCvdMode,
  onJumpToContrast,
  onCopyQuickCss,
  onOpenImport,
  onOpenAiGenerator,
  onOpenHistory,
  onShareLink,
  onSaveSystemPrompt,
  onCopyHex,
}: PreviewStageProps) {
  const pulsePalette =
    previewThemeView === 'split' ? themes[editingTheme] : themes[previewThemeView];
  const rawOnPrimary = bestInkOn(pulsePalette.primary);
  const rawOnAccent = bestInkOn(pulsePalette.accent);

  const coreChecks = [
    {
      id: 'text-bg',
      label: 'Text / Bg',
      eval: evaluateContrast(getContrastRatio(pulsePalette.text, pulsePalette.background)),
    },
    {
      id: 'muted-bg',
      label: 'Muted / Bg',
      eval: evaluateContrast(getContrastRatio(pulsePalette.muted, pulsePalette.background)),
    },
    {
      id: 'btn-primary',
      label: 'Btn / Primary',
      eval: evaluateContrast(getContrastRatio(rawOnPrimary, pulsePalette.primary)),
    },
    {
      id: 'accent-surface',
      label: 'Accent / Card',
      eval: evaluateContrast(getContrastRatio(pulsePalette.accent, pulsePalette.surface)),
    },
    {
      id: 'badge-accent',
      label: 'Ink / Accent',
      eval: evaluateContrast(getContrastRatio(rawOnAccent, pulsePalette.accent)),
    },
  ];

  const viewportWrapperClass =
    previewThemeView === 'split'
      ? 'w-full'
      : previewViewport === 'mobile'
      ? 'max-w-[390px] mx-auto'
      : previewViewport === 'tablet'
      ? 'max-w-[768px] mx-auto'
      : 'w-full';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1260px] mx-auto space-y-5">
      {/* Row 1: System Title + Quick Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {activeSystemName}
          </h1>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {typography.displayFont} / {typography.bodyFont}
          </span>
          {typography.fluidEnabled && (
            <>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                ·
              </span>
              <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                Fluid clamp()
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {aiEnabled && (
            <button
              type="button"
              onClick={onOpenAiGenerator}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>AI Generate</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <History className="w-3.5 h-3.5" />
            <span className="tabular-nums">History{historyCount > 0 ? ` (${historyCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>

          <button
            type="button"
            onClick={onShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Share link</span>
          </button>

          <button
            type="button"
            onClick={onSaveSystemPrompt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={onCopyQuickCss}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy CSS</span>
          </button>
        </div>
      </div>

      {/* Row 2: Preview Controls (Dual Theme View + Responsive Viewport + CVD Simulation) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Preview theme mode"
          className="inline-flex items-center gap-1 p-1 bg-zinc-200/75 dark:bg-zinc-900 rounded-lg"
        >
          {(
            [
              { id: 'light', label: 'Light', Icon: Sun },
              { id: 'dark', label: 'Dark', Icon: Moon },
              { id: 'split', label: 'Side-by-side', Icon: Columns2 },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={previewThemeView === id}
              onClick={() => onChangePreviewThemeView(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                previewThemeView === id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {previewThemeView !== 'split' && (
            <div
              role="tablist"
              aria-label="Preview viewport width"
              className="inline-flex items-center gap-1 p-1 bg-zinc-200/75 dark:bg-zinc-900 rounded-lg"
            >
              {(
                [
                  { id: 'desktop', label: 'Desktop', Icon: Monitor },
                  { id: 'tablet', label: 'Tablet', Icon: Tablet },
                  { id: 'mobile', label: 'Mobile', Icon: Smartphone },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-label={`${label} preview`}
                  aria-selected={previewViewport === id}
                  onClick={() => onChangePreviewViewport(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    previewViewport === id
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          )}

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900">
            <Eye className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <label htmlFor="preview-cvd-select" className="sr-only">
              Color vision simulation
            </label>
            <select
              id="preview-cvd-select"
              value={cvdMode}
              onChange={(e) => onChangeCvdMode(e.target.value as ColorBlindMode)}
              className="text-xs bg-transparent text-zinc-800 dark:text-zinc-200 focus:outline-none"
            >
              {CVD_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live Contrast Strip */}
      <button
        type="button"
        onClick={onJumpToContrast}
        className="w-full text-left px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="text-[11px] font-mono uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
            {(previewThemeView === 'split' ? editingTheme : previewThemeView) === 'light'
              ? 'Light:'
              : 'Dark:'}
          </span>
          {coreChecks.map((item) => {
            const Icon = item.eval.aaNormal
              ? CheckCircle2
              : item.eval.aaLarge
              ? AlertTriangle
              : XCircle;
            const tone = item.eval.aaNormal
              ? 'text-emerald-700 dark:text-emerald-400'
              : item.eval.aaLarge
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-red-600 dark:text-red-400';
            return (
              <div key={item.id} className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap">
                <Icon className={`w-3.5 h-3.5 ${tone}`} />
                <span className="text-zinc-500 dark:text-zinc-400">{item.label}</span>
                <span className="font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {item.eval.ratio.toFixed(1)}:1
                </span>
                <span className={`font-medium ${tone}`}>{item.eval.grade}</span>
              </div>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
          <span>Full audit</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* Preview Canvas (Single Theme w/ Viewport Frame OR Dual Light/Dark Side-by-Side) */}
      <div data-testid="live-preview-canvas">
        {previewThemeView === 'split' ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
            <PreviewCardsBundle
              rawPalette={themes.light}
              typography={typography}
              cvdMode={cvdMode}
              viewport="tablet"
              compact
              label="Light Theme (:root)"
              onCopyHex={onCopyHex}
            />
            <PreviewCardsBundle
              rawPalette={themes.dark}
              typography={typography}
              cvdMode={cvdMode}
              viewport="tablet"
              compact
              label='Dark Theme ([data-theme="dark"])'
              onCopyHex={onCopyHex}
            />
          </div>
        ) : (
          <div className={`transition-all duration-200 ${viewportWrapperClass}`}>
            {previewViewport !== 'desktop' && (
              <div className="text-center text-[11px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400 mb-2">
                {previewViewport === 'mobile' ? 'Mobile · 390px frame' : 'Tablet · 768px frame'}
              </div>
            )}
            <PreviewCardsBundle
              rawPalette={themes[previewThemeView]}
              typography={typography}
              cvdMode={cvdMode}
              viewport={previewViewport}
              onCopyHex={onCopyHex}
            />
          </div>
        )}
      </div>
    </div>
  );
}
