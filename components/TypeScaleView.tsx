'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { buildTypeScaleCssOnly } from '@/lib/export';
import { computeTypeScale, getFontCssStack } from '@/lib/typography';
import type { ColorPalette, TypographyConfig } from '@/lib/types';

interface TypeScaleViewProps {
  palette: ColorPalette;
  typography: TypographyConfig;
  onChangeSpecimenText: (text: string) => void;
}

export default function TypeScaleView({
  palette,
  typography,
  onChangeSpecimenText,
}: TypeScaleViewProps) {
  const [copied, setCopied] = useState(false);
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Typography Scale Specimen
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            {typography.displayFont} + {typography.bodyFont} · Base {typography.baseSize}px · Ratio {typography.scaleRatio}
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

      {/* Type Scale Table */}
      <div
        className="rounded-xl border overflow-hidden divide-y"
        style={{
          backgroundColor: palette.surface,
          borderColor: palette.border,
          color: palette.text,
        }}
      >
        {scale.map((step) => (
          <div
            key={step.key}
            style={{ borderColor: palette.border }}
            className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
          >
            <div className="md:col-span-3 space-y-1">
              <div
                className="text-xs font-semibold"
                style={{ color: palette.text, fontFamily: bodyCss }}
              >
                {step.label}
              </div>
              <div
                className="text-[11px] tabular-nums space-y-0.5"
                style={{ color: palette.muted, fontFamily: monoCss }}
              >
                <div>
                  {step.rem}rem · {step.px}px
                </div>
                <div>
                  lh {step.lineHeight} · ls {step.letterSpacing}
                </div>
                <div>
                  {step.fontFamily} {step.weight}
                </div>
              </div>
            </div>

            <div className="md:col-span-9 min-w-0 overflow-hidden">
              <div
                style={{
                  fontFamily: step.role === 'display' ? displayCss : bodyCss,
                  fontSize: `${step.px}px`,
                  lineHeight: step.lineHeight,
                  letterSpacing: step.letterSpacing,
                  fontWeight: step.weight,
                  color: step.key === 'caption' ? palette.muted : palette.text,
                  textWrap: step.role === 'display' ? 'balance' : undefined,
                }}
                className="break-words"
              >
                {typography.specimenText || 'The quick brown fox jumps over the lazy dog.'}
              </div>
            </div>
          </div>
        ))}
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
          Long-form reading check · 65ch optimal measure
        </div>
        <h2
          style={{
            fontFamily: displayCss,
            fontSize: `${scale.find((s) => s.key === 'h2')?.px ?? 25}px`,
            lineHeight: typography.headingLineHeight,
            letterSpacing: `${typography.headingTracking}em`,
            fontWeight: typography.displayWeight,
            color: palette.text,
          }}
        >
          How optical rhythm improves digital reading
        </h2>
        <div
          className="max-w-[65ch] space-y-4"
          style={{
            fontFamily: bodyCss,
            fontSize: `${typography.baseSize}px`,
            lineHeight: typography.bodyLineHeight,
            color: palette.text,
          }}
        >
          <p>
            A well-proportioned typographic scale removes guesswork from interface layout. Rather than picking arbitrary font sizes for each screen, a consistent mathematical ratio creates immediate visual hierarchy between headlines, section titles, body prose, and metadata.
          </p>
          <p style={{ color: palette.muted }}>
            Secondary prose and figure annotations should remain crisp and effortless to scan, staying above a 4.5:1 luminance contrast ratio against their background surface.
          </p>
        </div>
      </section>
    </div>
  );
}
