import {
  bestInkOn,
  deriveInvertedVariant,
  evaluateContrast,
  generateShadeScale,
  getContrastRatio,
  isLightColor,
} from './color';
import { computeTypeScale, getFontCssStack } from './typography';
import type { ColorPalette, ContrastAuditPair, TypographyConfig } from './types';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-system';
}

export function buildAuditPairs(palette: ColorPalette): ContrastAuditPair[] {
  const onPrimary = bestInkOn(palette.primary);
  const onSecondary = bestInkOn(palette.secondary);
  const onAccent = bestInkOn(palette.accent);

  const pairs: Array<Omit<ContrastAuditPair, 'evaluation'>> = [
    {
      id: 'text-bg',
      label: 'Body Text / Background',
      usage: 'Normal text (4.5:1 AA · 7:1 AAA)',
      fgRole: 'text',
      bgRole: 'background',
      fgHex: palette.text,
      bgHex: palette.background,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'text',
    },
    {
      id: 'text-surface',
      label: 'Body Text / Surface',
      usage: 'Cards & inputs (4.5:1 AA · 7:1 AAA)',
      fgRole: 'text',
      bgRole: 'surface',
      fgHex: palette.text,
      bgHex: palette.surface,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'text',
    },
    {
      id: 'muted-bg',
      label: 'Muted Text / Background',
      usage: 'Captions & metadata (4.5:1 AA · 7:1 AAA)',
      fgRole: 'muted',
      bgRole: 'background',
      fgHex: palette.muted,
      bgHex: palette.background,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'muted',
    },
    {
      id: 'muted-surface',
      label: 'Muted Text / Surface',
      usage: 'Helper labels on cards (4.5:1 AA · 7:1 AAA)',
      fgRole: 'muted',
      bgRole: 'surface',
      fgHex: palette.muted,
      bgHex: palette.surface,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'muted',
    },
    {
      id: 'primary-bg',
      label: 'Primary Link / Background',
      usage: 'Inline links & headings (4.5:1 AA · 7:1 AAA)',
      fgRole: 'primary',
      bgRole: 'background',
      fgHex: palette.primary,
      bgHex: palette.background,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'primary',
    },
    {
      id: 'primary-surface',
      label: 'Primary Link / Surface',
      usage: 'Links inside cards (4.5:1 AA · 7:1 AAA)',
      fgRole: 'primary',
      bgRole: 'surface',
      fgHex: palette.primary,
      bgHex: palette.surface,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'primary',
    },
    {
      id: 'accent-surface',
      label: 'Accent Text / Surface',
      usage: 'Highlights & inline emphasis (4.5:1 AA)',
      fgRole: 'accent',
      bgRole: 'surface',
      fgHex: palette.accent,
      bgHex: palette.surface,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'accent',
    },
    {
      id: 'on-primary',
      label: 'Button Label / Primary',
      usage: 'Primary action buttons (auto ink)',
      fgRole: 'onPrimary',
      bgRole: 'primary',
      fgHex: onPrimary,
      bgHex: palette.primary,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'primary',
    },
    {
      id: 'on-secondary',
      label: 'Button Label / Secondary',
      usage: 'Secondary filled controls (auto ink)',
      fgRole: 'onSecondary',
      bgRole: 'secondary',
      fgHex: onSecondary,
      bgHex: palette.secondary,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'secondary',
    },
    {
      id: 'on-accent',
      label: 'Badge Label / Accent',
      usage: 'Accent callout fill (auto ink)',
      fgRole: 'onAccent',
      bgRole: 'accent',
      fgHex: onAccent,
      bgHex: palette.accent,
      isLargeOrUi: false,
      requiredAA: 4.5,
      requiredAAA: 7.0,
      fixTarget: 'accent',
    },
    {
      id: 'border-surface',
      label: 'Border / Surface',
      usage: 'Soft divider (3:1 recommended for inputs)',
      fgRole: 'border',
      bgRole: 'surface',
      fgHex: palette.border,
      bgHex: palette.surface,
      isLargeOrUi: true,
      requiredAA: 3.0,
      requiredAAA: 4.5,
      fixTarget: 'border',
    },
  ];

  return pairs.map((pair) => {
    const ratio = getContrastRatio(pair.fgHex, pair.bgHex);
    return {
      ...pair,
      evaluation: evaluateContrast(ratio),
    };
  });
}

export interface CssExportOptions {
  systemName: string;
  includeShades: boolean;
  includeOppositeTheme: boolean;
}

export function buildCssVariables(
  palette: ColorPalette,
  typography: TypographyConfig,
  options: CssExportOptions
): string {
  const scale = computeTypeScale(typography);
  const shades = generateShadeScale(palette.primary);
  const onPrimary = bestInkOn(palette.primary);
  const onSecondary = bestInkOn(palette.secondary);
  const onAccent = bestInkOn(palette.accent);
  const activeIsLight = isLightColor(palette.background);

  const lines: string[] = [
    `/* ${options.systemName || 'Custom Design System'} */`,
    `:root {`,
    `  /* Surface & ink palette */`,
    `  --color-bg: ${palette.background};`,
    `  --color-surface: ${palette.surface};`,
    `  --color-text: ${palette.text};`,
    `  --color-muted: ${palette.muted};`,
    `  --color-primary: ${palette.primary};`,
    `  --color-primary-ink: ${onPrimary};`,
    `  --color-secondary: ${palette.secondary};`,
    `  --color-secondary-ink: ${onSecondary};`,
    `  --color-accent: ${palette.accent};`,
    `  --color-accent-ink: ${onAccent};`,
    `  --color-border: ${palette.border};`,
  ];

  if (options.includeShades) {
    lines.push('');
    lines.push('  /* Primary tonal ramp */');
    for (const s of shades) {
      lines.push(`  --color-primary-${s.step}: ${s.hex};`);
    }
  }

  lines.push('');
  lines.push('  /* Typography families */');
  lines.push(`  --font-display: ${getFontCssStack(typography.displayFont)};`);
  lines.push(`  --font-body: ${getFontCssStack(typography.bodyFont)};`);
  lines.push(`  --font-mono: ${getFontCssStack(typography.monoFont)};`);

  lines.push('');
  lines.push(`  /* Modular type scale (base ${typography.baseSize}px, ratio ${typography.scaleRatio}) */`);
  for (const step of scale) {
    lines.push(`  --text-${step.key}: ${step.rem}rem; /* ${step.px}px */`);
    lines.push(`  --leading-${step.key}: ${step.lineHeight};`);
  }
  lines.push(`  --tracking-heading: ${typography.headingTracking}em;`);
  lines.push(`  --weight-display: ${typography.displayWeight};`);
  lines.push(`}`);

  if (options.includeOppositeTheme) {
    const targetMode = activeIsLight ? 'dark' : 'light';
    const opposite = deriveInvertedVariant(palette, targetMode);
    lines.push('');
    lines.push(`/* Derived ${targetMode} mode variant */`);
    lines.push(`[data-theme="${targetMode}"] {`);
    lines.push(`  --color-bg: ${opposite.background};`);
    lines.push(`  --color-surface: ${opposite.surface};`);
    lines.push(`  --color-text: ${opposite.text};`);
    lines.push(`  --color-muted: ${opposite.muted};`);
    lines.push(`  --color-primary: ${opposite.primary};`);
    lines.push(`  --color-primary-ink: ${bestInkOn(opposite.primary)};`);
    lines.push(`  --color-secondary: ${opposite.secondary};`);
    lines.push(`  --color-secondary-ink: ${bestInkOn(opposite.secondary)};`);
    lines.push(`  --color-accent: ${opposite.accent};`);
    lines.push(`  --color-accent-ink: ${bestInkOn(opposite.accent)};`);
    lines.push(`  --color-border: ${opposite.border};`);
    lines.push(`}`);
  }

  return lines.join('\n');
}

export function buildTailwindTheme(
  palette: ColorPalette,
  typography: TypographyConfig,
  includeShades = true
): string {
  const scale = computeTypeScale(typography);
  const shades = generateShadeScale(palette.primary);

  const lines: string[] = [
    `/* Tailwind CSS v4 theme block */`,
    `@theme {`,
    `  --color-canvas: ${palette.background};`,
    `  --color-surface: ${palette.surface};`,
    `  --color-ink: ${palette.text};`,
    `  --color-muted: ${palette.muted};`,
    `  --color-primary: ${palette.primary};`,
    `  --color-secondary: ${palette.secondary};`,
    `  --color-accent: ${palette.accent};`,
    `  --color-line: ${palette.border};`,
  ];

  if (includeShades) {
    lines.push('');
    for (const s of shades) {
      lines.push(`  --color-primary-${s.step}: ${s.hex};`);
    }
  }

  lines.push('');
  lines.push(`  --font-display: ${getFontCssStack(typography.displayFont)};`);
  lines.push(`  --font-sans: ${getFontCssStack(typography.bodyFont)};`);
  lines.push(`  --font-mono: ${getFontCssStack(typography.monoFont)};`);

  lines.push('');
  for (const step of scale) {
    lines.push(`  --text-${step.key}: ${step.rem}rem;`);
    lines.push(`  --text-${step.key}--line-height: ${step.lineHeight};`);
  }

  lines.push(`}`);
  return lines.join('\n');
}

export function buildJsonTokens(
  palette: ColorPalette,
  typography: TypographyConfig,
  systemName = 'Custom System'
): string {
  const scale = computeTypeScale(typography);
  const shades = generateShadeScale(palette.primary);

  const tokenObj = {
    $metadata: {
      name: systemName,
      slug: slugify(systemName),
      baseFontSizePx: typography.baseSize,
      modularScaleRatio: typography.scaleRatio,
    },
    color: {
      background: { value: palette.background, type: 'color' },
      surface: { value: palette.surface, type: 'color' },
      text: { value: palette.text, type: 'color' },
      muted: { value: palette.muted, type: 'color' },
      primary: {
        value: palette.primary,
        ink: bestInkOn(palette.primary),
        type: 'color',
        shades: Object.fromEntries(shades.map((s) => [String(s.step), { value: s.hex }])),
      },
      secondary: {
        value: palette.secondary,
        ink: bestInkOn(palette.secondary),
        type: 'color',
      },
      accent: {
        value: palette.accent,
        ink: bestInkOn(palette.accent),
        type: 'color',
      },
      border: { value: palette.border, type: 'color' },
    },
    typography: {
      fontFamily: {
        display: { value: typography.displayFont, type: 'fontFamily' },
        body: { value: typography.bodyFont, type: 'fontFamily' },
        mono: { value: typography.monoFont, type: 'fontFamily' },
      },
      scale: Object.fromEntries(
        scale.map((s) => [
          s.key,
          {
            fontSize: `${s.rem}rem`,
            pixelSize: s.px,
            lineHeight: s.lineHeight,
            letterSpacing: s.letterSpacing,
            fontWeight: s.weight,
            fontFamily: s.fontFamily,
          },
        ])
      ),
    },
  };

  return JSON.stringify(tokenObj, null, 2);
}

export function buildTypeScaleCssOnly(typography: TypographyConfig): string {
  const scale = computeTypeScale(typography);
  const lines = [
    `/* Modular Type Scale — Base ${typography.baseSize}px · Ratio ${typography.scaleRatio} */`,
    `:root {`,
    `  --font-display: ${getFontCssStack(typography.displayFont)};`,
    `  --font-body: ${getFontCssStack(typography.bodyFont)};`,
    `  --font-mono: ${getFontCssStack(typography.monoFont)};`,
    ...scale.map(
      (s) =>
        `  --text-${s.key}: ${s.rem}rem; /* ${s.px}px · leading ${s.lineHeight} · tracking ${s.letterSpacing} */`
    ),
    `}`,
  ];
  return lines.join('\n');
}
