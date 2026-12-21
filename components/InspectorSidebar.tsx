'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Lock,
  Moon,
  Shuffle,
  Sun,
  Unlock,
  Undo2,
  Redo2,
} from 'lucide-react';
import { generateShadeScale, isLightColor, isValidHex, normalizeHex } from '@/lib/color';
import { PALETTE_PRESETS } from '@/lib/presets';
import { AVAILABLE_FONTS, FONT_PAIRINGS, SCALE_RATIOS } from '@/lib/typography';
import {
  PALETTE_ROLE_META,
  type ColorPalette,
  type FontPairing,
  type HarmonyMode,
  type PaletteRole,
  type TypographyConfig,
} from '@/lib/types';

interface InspectorSidebarProps {
  palette: ColorPalette;
  activePresetId: string | null;
  lockedRoles: Partial<Record<PaletteRole, boolean>>;
  harmonyMode: HarmonyMode;
  typography: TypographyConfig;
  studioDarkChrome: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onChangeColor: (role: PaletteRole, hex: string) => void;
  onToggleLock: (role: PaletteRole) => void;
  onSelectPreset: (presetId: string) => void;
  onChangeHarmonyMode: (mode: HarmonyMode) => void;
  onGenerateHarmony: () => void;
  onInvertPaletteMode: () => void;
  onSelectPairing: (pairing: FontPairing) => void;
  onChangeTypography: (patch: Partial<TypographyConfig>) => void;
  onToggleStudioChrome: () => void;
  onCopyHex: (hex: string, label?: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

const ROLE_ORDER: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

const HARMONY_OPTIONS: Array<{ value: HarmonyMode; label: string }> = [
  { value: 'complementary', label: 'Complementary' },
  { value: 'analogous', label: 'Analogous' },
  { value: 'triadic', label: 'Triadic' },
  { value: 'split', label: 'Split Complementary' },
  { value: 'monochromatic', label: 'Monochromatic' },
];

function ColorTokenRow({
  role,
  hex,
  locked,
  onChange,
  onToggleLock,
  onCopy,
}: {
  role: PaletteRole;
  hex: string;
  locked: boolean;
  onChange: (hex: string) => void;
  onToggleLock: () => void;
  onCopy: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const meta = PALETTE_ROLE_META[role];
  const displayValue = draft ?? hex;
  const invalid = draft !== null && draft.trim().length >= 4 && !isValidHex(draft);

  const handleDraftChange = (value: string) => {
    setDraft(value);
    if (isValidHex(value)) {
      onChange(normalizeHex(value));
    }
  };

  const handleBlur = () => {
    if (draft !== null && isValidHex(draft)) {
      onChange(normalizeHex(draft));
    }
    setDraft(null);
  };

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="py-2 flex items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800/80 last:border-b-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative w-7 h-7 rounded-md shrink-0 border border-black/15 dark:border-white/15 overflow-hidden">
          <input
            type="color"
            aria-label={`${meta.label} color picker`}
            value={hex}
            onChange={(e) => onChange(normalizeHex(e.target.value))}
            className="swatch-picker w-full h-full block"
          />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
            {meta.label}
          </div>
          <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
            {meta.cssVar}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <input
          type="text"
          aria-label={`${meta.label} hex value`}
          value={displayValue}
          onChange={(e) => handleDraftChange(e.target.value)}
          onBlur={handleBlur}
          spellCheck={false}
          className={`w-[68px] px-1.5 py-1 text-[11px] font-mono uppercase tabular-nums rounded border bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 ${
            invalid
              ? 'border-red-500 focus:ring-red-500'
              : 'border-zinc-200 dark:border-zinc-700 focus:ring-zinc-400'
          }`}
        />
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${meta.label} hex`}
          className="p-1 rounded text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
        <button
          type="button"
          onClick={onToggleLock}
          aria-pressed={locked}
          aria-label={`${locked ? 'Unlock' : 'Lock'} ${meta.label}`}
          className={`p-1 rounded transition-colors ${
            locked
              ? 'text-zinc-900 dark:text-white bg-zinc-200/80 dark:bg-zinc-700'
              : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          {locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default function InspectorSidebar({
  palette,
  activePresetId,
  lockedRoles,
  harmonyMode,
  typography,
  studioDarkChrome,
  canUndo,
  canRedo,
  onChangeColor,
  onToggleLock,
  onSelectPreset,
  onChangeHarmonyMode,
  onGenerateHarmony,
  onInvertPaletteMode,
  onSelectPairing,
  onChangeTypography,
  onToggleStudioChrome,
  onCopyHex,
  onUndo,
  onRedo,
}: InspectorSidebarProps) {
  const [tab, setTab] = useState<'color' | 'type'>('color');
  const isLightPreview = isLightColor(palette.background);
  const shades = generateShadeScale(palette.primary);
  const serifAndSansFonts = AVAILABLE_FONTS.filter((f) => f.category !== 'mono');
  const monoFonts = AVAILABLE_FONTS.filter((f) => f.category === 'mono');

  return (
    <aside
      aria-label="Design inspector"
      className="w-full lg:w-[340px] shrink-0 bg-white dark:bg-zinc-950 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 flex flex-col lg:h-[calc(100vh-3.5rem)] lg:sticky lg:top-14"
    >
      {/* Inspector Tab Switcher + Undo/Redo */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <div
          role="tablist"
          aria-label="Inspector sections"
          className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg flex-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'color'}
            onClick={() => setTab('color')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'color'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Color
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'type'}
            onClick={() => setTab('type')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'type'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
            }`}
          >
            Typography
          </button>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo change"
            className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo change"
            className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {tab === 'color' ? (
          <>
            {/* Curated Palette Presets */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Curated Presets
                </h2>
                <button
                  type="button"
                  onClick={onInvertPaletteMode}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                >
                  {isLightPreview ? (
                    <>
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark variant</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light variant</span>
                    </>
                  )}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PALETTE_PRESETS.map((preset) => {
                  const isActive = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className={`text-left p-2 rounded-md border transition-colors ${
                        isActive
                          ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex h-4 rounded-sm overflow-hidden mb-1.5 border border-black/10">
                        <span className="flex-1" style={{ backgroundColor: preset.colors.background }} />
                        <span className="flex-1" style={{ backgroundColor: preset.colors.text }} />
                        <span className="flex-1" style={{ backgroundColor: preset.colors.primary }} />
                        <span className="flex-1" style={{ backgroundColor: preset.colors.accent }} />
                      </div>
                      <div className="text-[11px] font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {preset.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Harmony Generator */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="harmony-mode-select"
                  className="text-xs font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Harmony Generator
                </label>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Keeps locked colors
                </span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  id="harmony-mode-select"
                  value={harmonyMode}
                  onChange={(e) => onChangeHarmonyMode(e.target.value as HarmonyMode)}
                  className="flex-1 min-w-0 px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {HARMONY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={onGenerateHarmony}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Shuffle</span>
                </button>
              </div>
            </section>

            {/* Semantic Tokens */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                Palette Tokens
              </h2>
              <div>
                {ROLE_ORDER.map((role) => (
                  <ColorTokenRow
                    key={role}
                    role={role}
                    hex={palette[role]}
                    locked={Boolean(lockedRoles[role])}
                    onChange={(hex) => onChangeColor(role, hex)}
                    onToggleLock={() => onToggleLock(role)}
                    onCopy={() => onCopyHex(palette[role], PALETTE_ROLE_META[role].label)}
                  />
                ))}
              </div>
            </section>

            {/* Primary Tonal Ramp */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Primary Tonal Ramp
                </h2>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Click to copy
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {shades.map((s) => (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => onCopyHex(s.hex, `Primary ${s.step}`)}
                    className="group text-left focus-visible:rounded"
                    aria-label={`Copy primary shade ${s.step} (${s.hex})`}
                  >
                    <div
                      className="h-7 rounded-sm border border-black/10 dark:border-white/10 transition-transform duration-150 group-hover:scale-[1.04]"
                      style={{ backgroundColor: s.hex }}
                    />
                    <div className="mt-1 text-[10px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {s.step}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Font Pairings */}
            <section>
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-2.5">
                Curated Font Pairings
              </h2>
              <div className="space-y-1.5">
                {FONT_PAIRINGS.map((pairing) => {
                  const isActive = typography.pairingId === pairing.id;
                  return (
                    <button
                      key={pairing.id}
                      type="button"
                      onClick={() => onSelectPairing(pairing)}
                      className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors ${
                        isActive
                          ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {pairing.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                        {pairing.displayFont} · {pairing.bodyFont}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Independent Font Selectors */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Font Families
              </h2>
              <div>
                <label
                  htmlFor="display-font-select"
                  className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Display &amp; Headings
                </label>
                <select
                  id="display-font-select"
                  value={typography.displayFont}
                  onChange={(e) =>
                    onChangeTypography({ displayFont: e.target.value, pairingId: 'custom' })
                  }
                  className="w-full px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {serifAndSansFonts.map((font) => (
                    <option key={font.family} value={font.family}>
                      {font.family} ({font.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="body-font-select"
                  className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Body Prose
                </label>
                <select
                  id="body-font-select"
                  value={typography.bodyFont}
                  onChange={(e) =>
                    onChangeTypography({ bodyFont: e.target.value, pairingId: 'custom' })
                  }
                  className="w-full px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {serifAndSansFonts.map((font) => (
                    <option key={font.family} value={font.family}>
                      {font.family} ({font.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="mono-font-select"
                  className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Monospace &amp; Figures
                </label>
                <select
                  id="mono-font-select"
                  value={typography.monoFont}
                  onChange={(e) =>
                    onChangeTypography({ monoFont: e.target.value, pairingId: 'custom' })
                  }
                  className="w-full px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                >
                  {monoFonts.map((font) => (
                    <option key={font.family} value={font.family}>
                      {font.family}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Scale Controls */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
              <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Modular Scale
              </h2>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <label htmlFor="base-size-range" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Base Size
                  </label>
                  <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {typography.baseSize}px
                  </span>
                </div>
                <input
                  id="base-size-range"
                  type="range"
                  min={14}
                  max={20}
                  step={1}
                  value={typography.baseSize}
                  onChange={(e) => onChangeTypography({ baseSize: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div>
                <label
                  htmlFor="scale-ratio-select"
                  className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1"
                >
                  Scale Ratio
                </label>
                <select
                  id="scale-ratio-select"
                  value={typography.scaleRatio}
                  onChange={(e) => onChangeTypography({ scaleRatio: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-mono tabular-nums"
                >
                  {SCALE_RATIOS.map((ratio) => (
                    <option key={ratio.value} value={ratio.value}>
                      {ratio.label} — {ratio.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Display Weight
                </span>
                <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-md">
                  {[400, 500, 600, 700].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onChangeTypography({ displayWeight: w })}
                      className={`py-1.5 text-xs font-mono tabular-nums rounded transition-colors ${
                        typography.displayWeight === w
                          ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm font-semibold'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <label htmlFor="heading-tracking-range" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Heading Tracking
                  </label>
                  <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {typography.headingTracking.toFixed(3)}em
                  </span>
                </div>
                <input
                  id="heading-tracking-range"
                  type="range"
                  min={-0.05}
                  max={0.04}
                  step={0.005}
                  value={typography.headingTracking}
                  onChange={(e) => onChangeTypography({ headingTracking: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <label htmlFor="heading-lh-range" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Heading Line-Height
                  </label>
                  <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {typography.headingLineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  id="heading-lh-range"
                  type="range"
                  min={1.0}
                  max={1.4}
                  step={0.05}
                  value={typography.headingLineHeight}
                  onChange={(e) => onChangeTypography({ headingLineHeight: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <label htmlFor="body-lh-range" className="font-medium text-zinc-600 dark:text-zinc-400">
                    Body Line-Height
                  </label>
                  <span className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {typography.bodyLineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  id="body-lh-range"
                  type="range"
                  min={1.35}
                  max={1.85}
                  step={0.05}
                  value={typography.bodyLineHeight}
                  onChange={(e) => onChangeTypography({ bodyLineHeight: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>
            </section>

            {/* Specimen Text */}
            <section className="pt-5 border-t border-zinc-200 dark:border-zinc-800">
              <label
                htmlFor="specimen-copy-input"
                className="block text-xs font-semibold text-zinc-900 dark:text-zinc-100 mb-2"
              >
                Specimen Sample Copy
              </label>
              <textarea
                id="specimen-copy-input"
                rows={3}
                value={typography.specimenText}
                onChange={(e) => onChangeTypography({ specimenText: e.target.value })}
                className="w-full px-2.5 py-2 text-xs rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 resize-y"
              />
            </section>
          </>
        )}
      </div>

      {/* Studio Chrome Appearance Toggle (kept out of top bar) */}
      <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span>Studio chrome</span>
        <button
          type="button"
          onClick={onToggleStudioChrome}
          aria-pressed={studioDarkChrome}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {studioDarkChrome ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span>{studioDarkChrome ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </aside>
  );
}
