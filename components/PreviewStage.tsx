'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Plus,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import {
  bestInkOn,
  evaluateContrast,
  getContrastRatio,
  simulatePalette,
} from '@/lib/color';
import { computeTypeScale, getFontCssStack } from '@/lib/typography';
import type {
  ColorBlindMode,
  ColorPalette,
  PaletteRole,
  TypographyConfig,
} from '@/lib/types';

interface PreviewStageProps {
  palette: ColorPalette;
  typography: TypographyConfig;
  cvdMode: ColorBlindMode;
  activeSystemName: string;
  onChangeCvdMode: (mode: ColorBlindMode) => void;
  onJumpToContrast: () => void;
  onCopyQuickCss: () => void;
  onSaveSystemPrompt: () => void;
  onCopyHex: (hex: string, label?: string) => void;
}

const CHART_MONTHS = [
  { label: 'Jul', value: 28, primary: true },
  { label: 'Aug', value: 34, primary: true },
  { label: 'Sep', value: 31, primary: false },
  { label: 'Oct', value: 42, primary: true },
  { label: 'Nov', value: 39, primary: false },
  { label: 'Dec', value: 48, primary: true },
];

const FINISH_OPTIONS = [
  { id: 'raw-aluminum', label: 'Brushed Silver' },
  { id: 'slate-wool', label: 'Slate Wool' },
  { id: 'warm-stone', label: 'Warm Stone' },
];

const CVD_MODES: Array<{ id: ColorBlindMode; label: string }> = [
  { id: 'normal', label: 'Normal' },
  { id: 'deuteranopia', label: 'Deuteranopia' },
  { id: 'protanopia', label: 'Protanopia' },
  { id: 'tritanopia', label: 'Tritanopia' },
];

const SWATCH_ROLES: Array<{ role: PaletteRole; label: string }> = [
  { role: 'background', label: 'Background' },
  { role: 'surface', label: 'Surface' },
  { role: 'text', label: 'Text' },
  { role: 'muted', label: 'Muted' },
  { role: 'primary', label: 'Primary' },
  { role: 'secondary', label: 'Secondary' },
  { role: 'accent', label: 'Accent' },
  { role: 'border', label: 'Border' },
];

export default function PreviewStage({
  palette,
  typography,
  cvdMode,
  activeSystemName,
  onChangeCvdMode,
  onJumpToContrast,
  onCopyQuickCss,
  onSaveSystemPrompt,
  onCopyHex,
}: PreviewStageProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [bagCount, setBagCount] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState('raw-aluminum');
  const [activeMonth, setActiveMonth] = useState(5);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [prodImgError, setProdImgError] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);

  const p = simulatePalette(palette, cvdMode);
  const onPrimary = bestInkOn(p.primary);
  const onSecondary = bestInkOn(p.secondary);
  const onAccent = bestInkOn(p.accent);

  const scale = computeTypeScale(typography);
  const getStep = (key: string) => scale.find((s) => s.key === key)!;
  const h1Step = getStep('h1');
  const h2Step = getStep('h2');
  const h3Step = getStep('h3');
  const bodyStep = getStep('body');
  const smallStep = getStep('small');
  const captionStep = getStep('caption');

  const displayFontCss = getFontCssStack(typography.displayFont);
  const bodyFontCss = getFontCssStack(typography.bodyFont);
  const monoFontCss = getFontCssStack(typography.monoFont);

  // Core WCAG contrast pulse values (evaluated on actual active palette)
  const rawOnPrimary = bestInkOn(palette.primary);
  const rawOnAccent = bestInkOn(palette.accent);
  const coreChecks = [
    {
      id: 'text-bg',
      label: 'Text / Bg',
      eval: evaluateContrast(getContrastRatio(palette.text, palette.background)),
    },
    {
      id: 'muted-bg',
      label: 'Muted / Bg',
      eval: evaluateContrast(getContrastRatio(palette.muted, palette.background)),
    },
    {
      id: 'btn-primary',
      label: 'Btn / Primary',
      eval: evaluateContrast(getContrastRatio(rawOnPrimary, palette.primary)),
    },
    {
      id: 'accent-surface',
      label: 'Accent / Card',
      eval: evaluateContrast(getContrastRatio(palette.accent, palette.surface)),
    },
    {
      id: 'badge-accent',
      label: 'Ink / Accent',
      eval: evaluateContrast(getContrastRatio(rawOnAccent, palette.accent)),
    },
  ];

  const previewVars = {
    '--p-bg': p.background,
    '--p-surface': p.surface,
    '--p-text': p.text,
    '--p-muted': p.muted,
    '--p-primary': p.primary,
    '--p-primary-ink': onPrimary,
    '--p-secondary': p.secondary,
    '--p-secondary-ink': onSecondary,
    '--p-accent': p.accent,
    '--p-accent-ink': onAccent,
    '--p-border': p.border,
  } as CSSProperties;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Enter a valid email address.');
      setSubscribed(false);
      return;
    }
    setEmailError('');
    setSubscribed(true);
  };

  const activeBar = CHART_MONTHS[activeMonth];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1180px] mx-auto space-y-5">
      {/* Stage Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {activeSystemName}
          </h1>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
            {typography.displayFont} / {typography.bodyFont}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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

          <button
            type="button"
            onClick={onSaveSystemPrompt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save system</span>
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

      {/* Live Contrast Strip (click jumps to full matrix) */}
      <button
        type="button"
        onClick={onJumpToContrast}
        className="w-full text-left px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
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
                <span className={`font-medium ${tone}`}>
                  {item.eval.grade}
                </span>
              </div>
            );
          })}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
          <span>Full audit</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </button>

      {/* Live Preview Canvas — Styled STRICTLY via user's active palette & typography */}
      <div
        data-testid="live-preview-canvas"
        style={{
          ...previewVars,
          backgroundColor: p.background,
          color: p.text,
          borderColor: p.border,
          fontFamily: bodyFontCss,
        }}
        className="rounded-xl border p-5 sm:p-7 transition-colors duration-200 space-y-6"
      >
        {/* Row 1: Editorial Feature Card (7 cols) + Analytics Metric Card (5 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* Editorial Feature Card */}
          <article
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
            }}
            className="xl:col-span-7 rounded-lg border overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-56 sm:h-64 w-full overflow-hidden">
              {!heroImgError ? (
                <Image
                  src="/images/editorial-ceramic.jpg"
                  alt="Minimalist matte stoneware vessels beside folded linen on a concrete plinth"
                  fill
                  sizes="(max-width: 1280px) 100vw, 600px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                  priority
                  onError={() => setHeroImgError(true)}
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-sm"
                  style={{ backgroundColor: p.background, color: p.muted }}
                >
                  Editorial studio photograph
                </div>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div
                  style={{
                    color: p.accent,
                    fontSize: `${Math.max(11, captionStep.px)}px`,
                    lineHeight: captionStep.lineHeight,
                  }}
                  className="font-semibold mb-2"
                >
                  Architecture · Issue 14 · 6 min read
                </div>
                <h2
                  style={{
                    fontFamily: displayFontCss,
                    fontSize: `clamp(1.5rem, 2.2vw, ${Math.min(h1Step.px, 38)}px)`,
                    lineHeight: h1Step.lineHeight,
                    letterSpacing: h1Step.letterSpacing,
                    fontWeight: h1Step.weight,
                    color: p.text,
                    textWrap: 'balance',
                  }}
                >
                  Quiet materials and the discipline of daylight
                </h2>
                <p
                  style={{
                    color: p.muted,
                    fontSize: `${bodyStep.px}px`,
                    lineHeight: bodyStep.lineHeight,
                  }}
                  className="mt-3 max-w-[62ch]"
                >
                  How contemporary studios pair raw plaster, unbleached linen, and measured proportions to build spaces that age with calm precision.
                </p>
              </div>

              <div
                style={{ borderColor: p.border }}
                className="pt-4 border-t flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0">
                    {!avatarImgError ? (
                      <Image
                        src="/images/avatar-designer.jpg"
                        alt="Hannah Keller portrait"
                        fill
                        sizes="36px"
                        className="object-cover"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarImgError(true)}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center text-xs font-semibold"
                        style={{ backgroundColor: p.secondary, color: onSecondary }}
                      >
                        HK
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      style={{ color: p.text, fontSize: `${Math.max(12, smallStep.px)}px` }}
                      className="font-semibold truncate"
                    >
                      Hannah Keller
                    </div>
                    <div
                      style={{ color: p.muted, fontSize: `${Math.max(11, captionStep.px)}px` }}
                      className="truncate"
                    >
                      Editorial Director · Zurich
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setBookmarked((b) => !b)}
                    aria-pressed={bookmarked}
                    aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                    style={{
                      borderColor: p.border,
                      color: bookmarked ? p.primary : p.muted,
                      backgroundColor: 'transparent',
                    }}
                    className="p-2.5 rounded-md border transition-opacity hover:opacity-80"
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={bookmarked ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookmarked(true)}
                    style={{
                      backgroundColor: p.primary,
                      color: onPrimary,
                      fontSize: `${Math.max(12, smallStep.px)}px`,
                    }}
                    className="px-4 py-2 rounded-md font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                  >
                    Read essay
                  </button>
                </div>
              </div>
            </div>
          </article>

          {/* SaaS Analytics Metric Card */}
          <section
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
            }}
            className="xl:col-span-5 rounded-lg border p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div
                    style={{
                      color: p.muted,
                      fontSize: `${Math.max(12, smallStep.px)}px`,
                    }}
                    className="font-medium"
                  >
                    Monthly recurring revenue
                  </div>
                  <div
                    style={{
                      fontFamily: displayFontCss,
                      fontSize: `clamp(1.75rem, 2.5vw, ${Math.min(h1Step.px, 40)}px)`,
                      lineHeight: 1.1,
                      letterSpacing: h1Step.letterSpacing,
                      fontWeight: h1Step.weight,
                      color: p.text,
                    }}
                    className="mt-1 tabular-nums"
                  >
                    ${activeBar.value},290
                  </div>
                </div>
                <span
                  style={{
                    color: p.secondary,
                    fontSize: `${Math.max(12, smallStep.px)}px`,
                    fontFamily: monoFontCss,
                  }}
                  className="font-semibold tabular-nums whitespace-nowrap"
                >
                  +14.2% MoM
                </span>
              </div>
              <div
                style={{
                  color: p.muted,
                  fontSize: `${Math.max(11, captionStep.px)}px`,
                }}
                className="mt-1"
              >
                Viewing {activeBar.label} 2026 · Click a column to inspect
              </div>
            </div>

            {/* Interactive SVG Column Chart styled strictly with active palette */}
            <div className="py-2">
              <div className="grid grid-cols-6 gap-2.5 items-end h-36">
                {CHART_MONTHS.map((m, idx) => {
                  const isSelected = idx === activeMonth;
                  const barHeight = Math.round((m.value / 52) * 100);
                  return (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setActiveMonth(idx)}
                      aria-label={`Inspect ${m.label}: $${m.value},290`}
                      className="flex flex-col items-center gap-2 h-full justify-end group"
                    >
                      <div className="w-full flex-1 flex items-end">
                        <div
                          style={{
                            height: `${barHeight}%`,
                            backgroundColor: isSelected
                              ? p.primary
                              : m.primary
                              ? p.secondary
                              : p.border,
                          }}
                          className="w-full rounded-t transition-all duration-200 group-hover:opacity-85"
                        />
                      </div>
                      <span
                        style={{
                          fontFamily: monoFontCss,
                          fontSize: `${Math.max(10, captionStep.px - 1)}px`,
                          color: isSelected ? p.text : p.muted,
                          fontWeight: isSelected ? 600 : 400,
                        }}
                      >
                        {m.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact breakdown rows */}
            <div
              style={{ borderColor: p.border }}
              className="border-t pt-4 space-y-2.5 text-sm"
            >
              {[
                { label: 'Active workspaces', value: '1,482', delta: '+8.4%' },
                { label: 'Net revenue retention', value: '118%', delta: '+2.1%' },
                { label: 'Trial conversion', value: '24.6%', delta: '+3.0%' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3"
                  style={{ fontSize: `${Math.max(12, smallStep.px)}px` }}
                >
                  <span style={{ color: p.muted }}>{row.label}</span>
                  <div className="flex items-center gap-3 tabular-nums" style={{ fontFamily: monoFontCss }}>
                    <span className="font-semibold" style={{ color: p.text }}>
                      {row.value}
                    </span>
                    <span style={{ color: p.secondary }} className="text-[11px] font-medium w-12 text-right">
                      {row.delta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Row 2: Pricing Tier (4) + Product Card (4) + Account Form Card (4) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-6 items-stretch">
          {/* Pricing Card */}
          <section
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
            }}
            className="xl:col-span-4 rounded-lg border p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3
                  style={{
                    fontFamily: displayFontCss,
                    fontSize: `${Math.min(h3Step.px, 24)}px`,
                    lineHeight: h3Step.lineHeight,
                    letterSpacing: h3Step.letterSpacing,
                    fontWeight: h3Step.weight,
                    color: p.text,
                  }}
                >
                  Studio Pro
                </h3>
                <div
                  style={{ borderColor: p.border, backgroundColor: p.background }}
                  className="inline-flex rounded-md border p-0.5 text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => setBilling('monthly')}
                    style={{
                      backgroundColor: billing === 'monthly' ? p.surface : 'transparent',
                      color: billing === 'monthly' ? p.text : p.muted,
                    }}
                    className="px-2 py-1 rounded font-medium transition-colors"
                  >
                    Mo
                  </button>
                  <button
                    type="button"
                    onClick={() => setBilling('annual')}
                    style={{
                      backgroundColor: billing === 'annual' ? p.surface : 'transparent',
                      color: billing === 'annual' ? p.text : p.muted,
                    }}
                    className="px-2 py-1 rounded font-medium transition-colors"
                  >
                    Yr
                  </button>
                </div>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span
                  style={{
                    fontFamily: displayFontCss,
                    fontSize: `clamp(1.75rem, 2.2vw, ${Math.min(h2Step.px + 6, 36)}px)`,
                    fontWeight: h2Step.weight,
                    color: p.text,
                  }}
                  className="tabular-nums"
                >
                  ${billing === 'monthly' ? 29 : 24}
                </span>
                <span
                  style={{ color: p.muted, fontSize: `${Math.max(12, smallStep.px)}px` }}
                >
                  / member / month
                </span>
              </div>
              <p
                style={{
                  color: p.muted,
                  fontSize: `${Math.max(12, smallStep.px)}px`,
                  lineHeight: 1.5,
                }}
                className="mt-2"
              >
                For product teams shipping cohesive multi-theme interfaces.
              </p>

              <ul
                style={{ borderColor: p.border, fontSize: `${Math.max(12, smallStep.px)}px` }}
                className="mt-5 pt-4 border-t space-y-2.5"
              >
                {[
                  'Unlimited palettes & type scales',
                  'Automated WCAG AA & AAA reports',
                  'CSS variables & Tailwind v4 export',
                  'Shared brand token libraries',
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: p.secondary }}
                    />
                    <span style={{ color: p.text }}>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setBilling((b) => (b === 'monthly' ? 'annual' : 'monthly'))}
              style={{
                backgroundColor: p.primary,
                color: onPrimary,
                fontSize: `${Math.max(12, smallStep.px)}px`,
              }}
              className="w-full py-2.5 rounded-md font-semibold transition-opacity hover:opacity-90"
            >
              Start 14-day trial
            </button>
          </section>

          {/* Product Showcase Card */}
          <article
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
            }}
            className="xl:col-span-4 rounded-lg border overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-48 w-full overflow-hidden">
              {!prodImgError ? (
                <Image
                  src="/images/product-speaker.jpg"
                  alt="Field One cylindrical brushed aluminum wireless desk speaker"
                  fill
                  sizes="(max-width: 1280px) 100vw, 380px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setProdImgError(true)}
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-sm"
                  style={{ backgroundColor: p.background, color: p.muted }}
                >
                  Product photograph
                </div>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    style={{
                      fontFamily: displayFontCss,
                      fontSize: `${Math.min(h3Step.px, 24)}px`,
                      lineHeight: h3Step.lineHeight,
                      fontWeight: h3Step.weight,
                      color: p.text,
                    }}
                  >
                    Field One
                  </h3>
                  <span
                    style={{
                      fontFamily: monoFontCss,
                      fontSize: `${bodyStep.px}px`,
                      color: p.text,
                    }}
                    className="font-semibold tabular-nums"
                  >
                    $240
                  </span>
                </div>
                <div
                  style={{
                    color: p.muted,
                    fontSize: `${Math.max(12, smallStep.px)}px`,
                  }}
                  className="mt-1"
                >
                  Acoustic wool · 14h battery · AirPlay 2
                </div>

                <div className="mt-4">
                  <div
                    style={{ color: p.muted, fontSize: `${Math.max(11, captionStep.px)}px` }}
                    className="mb-1.5"
                  >
                    Finish: {FINISH_OPTIONS.find((f) => f.id === selectedFinish)?.label}
                  </div>
                  <div className="flex items-center gap-2">
                    {[
                      { id: 'raw-aluminum', hex: p.border },
                      { id: 'slate-wool', hex: p.secondary },
                      { id: 'warm-stone', hex: p.accent },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-label={`Select ${opt.id} finish`}
                        aria-pressed={selectedFinish === opt.id}
                        onClick={() => setSelectedFinish(opt.id)}
                        style={{
                          backgroundColor: opt.hex,
                          outline:
                            selectedFinish === opt.id
                              ? `2px solid ${p.text}`
                              : `1px solid ${p.border}`,
                          outlineOffset: '2px',
                        }}
                        className="w-6 h-6 rounded-full transition-transform hover:scale-105"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setBagCount((c) => c + 1)}
                style={{
                  backgroundColor: p.secondary,
                  color: onSecondary,
                  fontSize: `${Math.max(12, smallStep.px)}px`,
                }}
                className="w-full py-2.5 rounded-md font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{bagCount > 0 ? `Add another (${bagCount} in bag)` : 'Add to bag'}</span>
              </button>
            </div>
          </article>

          {/* Form / Account Card */}
          <section
            style={{
              backgroundColor: p.surface,
              borderColor: p.border,
            }}
            className="xl:col-span-4 rounded-lg border p-6 flex flex-col justify-between gap-5"
          >
            <div>
              <h3
                style={{
                  fontFamily: displayFontCss,
                  fontSize: `${Math.min(h3Step.px, 24)}px`,
                  lineHeight: h3Step.lineHeight,
                  fontWeight: h3Step.weight,
                  color: p.text,
                }}
              >
                Weekly design notes
              </h3>
              <p
                style={{
                  color: p.muted,
                  fontSize: `${Math.max(12, smallStep.px)}px`,
                  lineHeight: bodyStep.lineHeight,
                }}
                className="mt-2"
              >
                Receive concise breakdowns of typography pairings, color systems, and accessible interface patterns every Tuesday.
              </p>

              <form onSubmit={handleSubscribe} noValidate className="mt-5 space-y-3">
                <div>
                  <label
                    htmlFor="preview-email-input"
                    style={{
                      color: p.text,
                      fontSize: `${Math.max(12, smallStep.px)}px`,
                    }}
                    className="block font-medium mb-1.5"
                  >
                    Work email
                  </label>
                  <input
                    id="preview-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="you@studio.com"
                    style={{
                      backgroundColor: p.background,
                      borderColor: emailError ? p.accent : p.border,
                      color: p.text,
                      fontSize: `${Math.max(13, smallStep.px)}px`,
                    }}
                    className="w-full px-3 py-2 rounded-md border focus:outline-none"
                  />
                  {emailError && (
                    <p
                      role="alert"
                      style={{ color: p.accent, fontSize: `${Math.max(11, captionStep.px)}px` }}
                      className="mt-1.5 font-medium"
                    >
                      {emailError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  style={{
                    backgroundColor: p.accent,
                    color: onAccent,
                    fontSize: `${Math.max(12, smallStep.px)}px`,
                  }}
                  className="w-full py-2.5 rounded-md font-semibold transition-opacity hover:opacity-90"
                >
                  Subscribe
                </button>
              </form>

              {subscribed && (
                <div
                  role="status"
                  style={{
                    borderColor: p.border,
                    backgroundColor: p.background,
                    color: p.text,
                    fontSize: `${Math.max(12, smallStep.px)}px`,
                  }}
                  className="mt-3 p-3 rounded-md border flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: p.secondary }} />
                  <span>Subscribed. Check your inbox on Tuesday.</span>
                </div>
              )}
            </div>

            <div
              style={{
                borderColor: p.border,
                color: p.muted,
                fontSize: `${Math.max(11, captionStep.px)}px`,
              }}
              className="pt-4 border-t"
            >
              No spam · Unsubscribe anytime · 14,200 readers
            </div>
          </section>
        </div>

        {/* Row 3: Live Palette Swatch Strip inside Preview Canvas */}
        <section
          style={{ borderColor: p.border }}
          className="pt-6 border-t"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3
              style={{
                fontFamily: displayFontCss,
                fontSize: `${Math.min(h3Step.px, 20)}px`,
                color: p.text,
                fontWeight: h3Step.weight,
              }}
            >
              Active palette tokens
            </h3>
            <span
              style={{
                color: p.muted,
                fontSize: `${Math.max(11, captionStep.px)}px`,
                fontFamily: monoFontCss,
              }}
            >
              Click any swatch to copy hex
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {SWATCH_ROLES.map(({ role, label }) => {
              const hex = p[role];
              const rawHex = palette[role];
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => onCopyHex(rawHex, label)}
                  className="text-left group focus-visible:rounded"
                  aria-label={`Copy ${label} (${rawHex})`}
                >
                  <div
                    className="h-12 rounded-md border transition-transform duration-150 group-hover:-translate-y-0.5"
                    style={{
                      backgroundColor: hex,
                      borderColor: 'rgba(128,128,128,0.28)',
                    }}
                  />
                  <div
                    style={{
                      color: p.text,
                      fontSize: `${Math.max(11, captionStep.px)}px`,
                    }}
                    className="mt-1.5 font-medium truncate"
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      color: p.muted,
                      fontFamily: monoFontCss,
                      fontSize: '11px',
                    }}
                    className="tabular-nums"
                  >
                    {rawHex}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
