'use client';

import { useState } from 'react';
import { Check, Copy, Monitor, Smartphone, Tablet } from 'lucide-react';
import { buildTypeScaleCssOnly } from '@/lib/export';
import {
  computeTypeScale,
  getFontCssStack,
  interpolateStepPx,
  VIEWPORT_WIDTHS,
} from '@/lib/typography';
import type {
  ColorPalette,
  PreviewViewport,
  TypographyConfig,
} from '@/lib/types';

interface TypeScaleViewProps {
  palette: ColorPalette;
  typography: TypographyConfig;
  previewViewport: PreviewViewport;
  onChangePreviewViewport: (vp: PreviewViewport) => void;
  onChangeSpecimenText: (text: string) => void;
  onToggleFluid: (enabled: boolean) => void;
}

export default function TypeScaleView({
  palette,
  typography,
  previewViewport,
  onChangePreviewViewport,
  onChangeSpecimenText,
  onToggleFluid,
}: TypeScaleViewProps) {
  const [copied, setCopied] = useState(false);
  const [copiedStepKey, setCopiedStepKey] = useState<string | null>(null);

  const scale = computeTypeScale(typography);
  const displayCss = getFontCssStack(typography.displayFont);
  const bodyCss = getFontCssStack(typography.bodyFont);
  const monoCss = getFontCssStack(typography.monoFont);

  const handleCopyScale = async () => {
    const css = buildTypeScaleCssOnly(typography);
    try {
      await navigator.clipboard.writeText(css);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = css;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleCopyClamp = async (key: string, clampCss: string) => {
    try {
      await navigator.clipboard.writeText(`font-size: ${clampCss};`);
    } catch {
      // ignore fallback
    }
    setCopiedStepKey(key);
    window.setTimeout(() => setCopiedStepKey(null), 1200);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Typography Scale Specimen
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            {typography.displayFont} + {typography.bodyFont}
            {typography.fluidEnabled
              ? ` · Fluid ${typography.minViewportPx}px → ${typography.maxViewportPx}px (${typography.minScaleRatio} → ${typography.scaleRatio})`
              : ` · Static base ${typography.baseSize}px · Ratio ${typography.scaleRatio}`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyScale}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
              <span>Copied scale CSS</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy scale CSS</span>
            </>
          )}
        </button>
      </div>

      {/* Viewport & Fluid Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Simulate viewport width"
          className="inline-flex items-center gap-1 p-1 bg-zinc-200/75 dark:bg-zinc-900 rounded-lg self-start"
        >
          {(
            [
              { id: 'mobile', label: `Mobile ${VIEWPORT_WIDTHS.mobile}px`, Icon: Smartphone },
              { id: 'tablet', label: `Tablet ${VIEWPORT_WIDTHS.tablet}px`, Icon: Tablet },
              { id: 'desktop', label: `Desktop ${VIEWPORT_WIDTHS.desktop}px`, Icon: Monitor },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={previewViewport === id}
              onClick={() => onChangePreviewViewport(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                previewViewport === id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={typography.fluidEnabled}
            onChange={(e) => onToggleFluid(e.target.checked)}
            className="rounded border-zinc-300 dark:border-zinc-600"
          />
          <span>Enable fluid CSS clamp() scaling</span>
        </label>
      </div>

      {/* Live Specimen Editor */}
      <div>
        <label
          htmlFor="scale-specimen-input"
          className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
        >
          Preview copy across every scale step
        </label>
        <input
          id="scale-specimen-input"
          type="text"
          value={typography.specimenText}
          onChange={(e) => onChangeSpecimenText(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100"
        />
      </div>

      {/* Type Scale Specimen Sheet */}
      <div
        className="rounded-xl border overflow-hidden divide-y"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        {scale.map((step) => {
          const activePx = interpolateStepPx(step, previewViewport, typography);
          const activeRem = Math.round((activePx / 16) * 1000) / 1000;
          const isCopied = copiedStepKey === step.key;

          return (
            <div
              key={step.key}
              style={{ borderColor: palette.border }}
              className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
            >
              <div className="md:col-span-4 space-y-1">
                <div
                  className="text-xs font-semibold flex items-center justify-between gap-2"
                  style={{ color: palette.text, fontFamily: bodyCss }}
                >
                  <span>{step.label}</span>
                  <span
                    className="font-mono tabular-nums text-[11px]"
                    style={{ color: palette.primary, fontFamily: monoCss }}
                  >
                    {activePx}px ({activeRem}rem)
                  </span>
                </div>
                <div
                  className="text-[11px] tabular-nums space-y-1"
                  style={{ color: palette.muted, fontFamily: monoCss }}
                >
                  <div>
                    {typography.fluidEnabled
                      ? `${step.minPx}px → ${step.px}px`
                      : `${step.px}px fixed`}{' '}
                    · lh {step.lineHeight} · ls {step.letterSpacing}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyClamp(step.key, step.clampCss)}
                    className="inline-flex items-center gap-1.5 text-[10px] hover:opacity-80 text-left break-all"
                    style={{ color: isCopied ? palette.secondary : palette.muted }}
                    aria-label={`Copy CSS font-size for ${step.label}`}
                  >
                    {isCopied ? (
                      <Check className="w-3 h-3 shrink-0" />
                    ) : (
                      <Copy className="w-3 h-3 shrink-0" />
                    )}
                    <span>{isCopied ? 'Copied!' : step.clampCss}</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-8 min-w-0 overflow-hidden">
                <div
                  style={{
                    fontFamily: step.role === 'display' ? displayCss : bodyCss,
                    fontSize: `${activePx}px`,
                    lineHeight: step.lineHeight,
                    letterSpacing: step.letterSpacing,
                    fontWeight: step.weight,
                    color: step.key === 'caption' ? palette.muted : palette.text,
                    textWrap: step.role === 'display' ? 'balance' : undefined,
                  }}
                  className="break-words transition-all duration-150"
                >
                  {typography.specimenText || 'The quick brown fox jumps over the lazy dog.'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reading Measure Check */}
      <section
        className="rounded-xl border p-6 sm:p-10 space-y-4"
        style={{
          backgroundColor: palette.background,
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        <div
          className="text-xs font-medium"
          style={{ color: palette.muted, fontFamily: monoCss }}
        >
          Long-form reading check · 65ch optimal measure · {VIEWPORT_WIDTHS[previewViewport]}px viewport
        </div>
        <h2
          style={{
            fontFamily: displayCss,
            fontSize: `${interpolateStepPx(scale.find((s) => s.key === 'h2')!, previewViewport, typography)}px`,
            lineHeight: typography.headingLineHeight,
            letterSpacing: `${typography.headingTracking}em`,
            fontWeight: typography.displayWeight,
            color: palette.text,
          }}
        >
          How fluid rhythm keeps screens balanced
        </h2>
        <div
          className="max-w-[65ch] space-y-4"
          style={{
            fontFamily: bodyCss,
            fontSize: `${interpolateStepPx(scale.find((s) => s.key === 'body')!, previewViewport, typography)}px`,
            lineHeight: typography.bodyLineHeight,
            color: palette.text,
          }}
        >
          <p>
            Instead of abrupt media-query jumps, CSS clamp() interpolates every heading smoothly from a calm mobile scale to an expressive desktop hierarchy while preserving comfortable body reading widths.
          </p>
          <p style={{ color: palette.muted }}>
            Toggle between Mobile, Tablet, and Desktop above to inspect the exact interpolated pixel size before copying your CSS variables.
          </p>
        </div>
      </section>
    </div>
  );
}
