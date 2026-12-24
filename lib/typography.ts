import type {
  FontOption,
  FontPairing,
  PreviewViewport,
  ScaleRatioOption,
  TypeScaleStep,
  TypographyConfig,
} from './types';

export const SCALE_RATIOS: ScaleRatioOption[] = [
  { value: 1.067, label: '1.067', name: 'Minor Second' },
  { value: 1.125, label: '1.125', name: 'Major Second' },
  { value: 1.2, label: '1.200', name: 'Minor Third' },
  { value: 1.25, label: '1.250', name: 'Major Third' },
  { value: 1.333, label: '1.333', name: 'Perfect Fourth' },
  { value: 1.414, label: '1.414', name: 'Augmented Fourth' },
  { value: 1.5, label: '1.500', name: 'Perfect Fifth' },
  { value: 1.618, label: '1.618', name: 'Golden Ratio' },
];

export const VIEWPORT_WIDTHS: Record<PreviewViewport, number> = {
  mobile: 375,
  tablet: 768,
  desktop: 1440,
};

export const AVAILABLE_FONTS: FontOption[] = [
  // Serif (11)
  { family: 'Fraunces', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Playfair Display', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Cormorant Garamond', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Source Serif 4', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Lora', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Instrument Serif', category: 'serif', weights: [400], fallback: 'Georgia, serif' },
  { family: 'Newsreader', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'DM Serif Display', category: 'serif', weights: [400], fallback: 'Georgia, serif' },
  { family: 'Libre Baskerville', category: 'serif', weights: [400, 700], fallback: 'Georgia, serif' },
  { family: 'Merriweather', category: 'serif', weights: [400, 700], fallback: 'Georgia, serif' },
  { family: 'Bitter', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  // Sans (18)
  { family: 'Plus Jakarta Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Bricolage Grotesque', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'DM Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Manrope', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Outfit', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Archivo', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Public Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'IBM Plex Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Work Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Instrument Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Sora', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Syne', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Urbanist', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Figtree', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Albert Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Onest', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Rubik', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Nunito Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  // Display (4)
  { family: 'Unbounded', category: 'display', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Oswald', category: 'display', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Bebas Neue', category: 'display', weights: [400], fallback: 'Impact, sans-serif' },
  { family: 'Righteous', category: 'display', weights: [400], fallback: 'system-ui, sans-serif' },
  // Mono (5)
  { family: 'IBM Plex Mono', category: 'mono', weights: [400, 500, 600], fallback: 'ui-monospace, monospace' },
  { family: 'JetBrains Mono', category: 'mono', weights: [400, 500, 600], fallback: 'ui-monospace, monospace' },
  { family: 'Space Mono', category: 'mono', weights: [400, 700], fallback: 'ui-monospace, monospace' },
  { family: 'Fira Code', category: 'mono', weights: [400, 500, 600, 700], fallback: 'ui-monospace, monospace' },
  { family: 'Source Code Pro', category: 'mono', weights: [400, 500, 600, 700], fallback: 'ui-monospace, monospace' },
];

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'editorial-soft',
    name: 'Editorial Soft',
    character: 'Expressive serif with crisp geometric sans',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'IBM Plex Mono',
    displayWeight: 600,
    headingTracking: -0.025,
    bodyLineHeight: 1.6,
  },
  {
    id: 'modern-product',
    name: 'Modern Product',
    character: 'Warm neo-grotesque for SaaS interfaces',
    displayFont: 'Bricolage Grotesque',
    bodyFont: 'DM Sans',
    monoFont: 'JetBrains Mono',
    displayWeight: 600,
    headingTracking: -0.03,
    bodyLineHeight: 1.55,
  },
  {
    id: 'classic-monograph',
    name: 'Classic Monograph',
    character: 'High-contrast display serif with clean reading copy',
    displayFont: 'Playfair Display',
    bodyFont: 'Source Serif 4',
    monoFont: 'IBM Plex Mono',
    displayWeight: 600,
    headingTracking: -0.02,
    bodyLineHeight: 1.68,
  },
  {
    id: 'swiss-utility',
    name: 'Swiss Utility',
    character: 'Structured grotesque built for clarity and density',
    displayFont: 'Archivo',
    bodyFont: 'Public Sans',
    monoFont: 'IBM Plex Mono',
    displayWeight: 600,
    headingTracking: -0.025,
    bodyLineHeight: 1.55,
  },
  {
    id: 'atelier-luxury',
    name: 'Atelier Luxury',
    character: 'Refined literary serif paired with airy sans',
    displayFont: 'Cormorant Garamond',
    bodyFont: 'Manrope',
    monoFont: 'IBM Plex Mono',
    displayWeight: 600,
    headingTracking: -0.015,
    bodyLineHeight: 1.6,
  },
  {
    id: 'studio-clarity',
    name: 'Studio Clarity',
    character: 'Friendly geometric headings and technical body',
    displayFont: 'Outfit',
    bodyFont: 'IBM Plex Sans',
    monoFont: 'JetBrains Mono',
    displayWeight: 600,
    headingTracking: -0.02,
    bodyLineHeight: 1.6,
  },
  {
    id: 'longform-journal',
    name: 'Longform Journal',
    character: 'Balanced humanist serif and steady workhorse sans',
    displayFont: 'Lora',
    bodyFont: 'Work Sans',
    monoFont: 'Space Mono',
    displayWeight: 600,
    headingTracking: -0.015,
    bodyLineHeight: 1.65,
  },
  {
    id: 'precision-ui',
    name: 'Precision UI',
    character: 'Tight, balanced pairing for apps and dashboards',
    displayFont: 'Manrope',
    bodyFont: 'Plus Jakarta Sans',
    monoFont: 'JetBrains Mono',
    displayWeight: 700,
    headingTracking: -0.03,
    bodyLineHeight: 1.55,
  },
  {
    id: 'condensed-editorial',
    name: 'Condensed Editorial',
    character: 'Tall literary display paired with crisp sans body',
    displayFont: 'Instrument Serif',
    bodyFont: 'Instrument Sans',
    monoFont: 'Fira Code',
    displayWeight: 400,
    headingTracking: -0.015,
    bodyLineHeight: 1.58,
  },
  {
    id: 'broadsheet-press',
    name: 'Broadsheet Press',
    character: 'High-readability newsroom serif with warm neutral sans',
    displayFont: 'Newsreader',
    bodyFont: 'Figtree',
    monoFont: 'Source Code Pro',
    displayWeight: 600,
    headingTracking: -0.02,
    bodyLineHeight: 1.65,
  },
  {
    id: 'kinetic-brand',
    name: 'Kinetic Brand',
    character: 'Wide avant-garde display with clean UI grotesk',
    displayFont: 'Syne',
    bodyFont: 'Onest',
    monoFont: 'JetBrains Mono',
    displayWeight: 700,
    headingTracking: -0.03,
    bodyLineHeight: 1.55,
  },
  {
    id: 'fintech-geometric',
    name: 'Fintech Geometric',
    character: 'Modern geometric headings with friendly tabular body',
    displayFont: 'Sora',
    bodyFont: 'Albert Sans',
    monoFont: 'Fira Code',
    displayWeight: 600,
    headingTracking: -0.025,
    bodyLineHeight: 1.55,
  },
];

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  pairingId: 'editorial-soft',
  displayFont: 'Fraunces',
  bodyFont: 'Plus Jakarta Sans',
  monoFont: 'IBM Plex Mono',
  baseSize: 16,
  scaleRatio: 1.25,
  fluidEnabled: true,
  minBaseSize: 15,
  minScaleRatio: 1.15,
  minViewportPx: 375,
  maxViewportPx: 1440,
  displayWeight: 600,
  bodyLineHeight: 1.6,
  headingLineHeight: 1.15,
  headingTracking: -0.025,
  specimenText: 'Thoughtful typography shapes how interfaces feel before a word is read.',
};

export function normalizeTypographyConfig(
  input?: Partial<TypographyConfig> | null
): TypographyConfig {
  return {
    ...DEFAULT_TYPOGRAPHY,
    ...(input ?? {}),
    fluidEnabled: input?.fluidEnabled ?? DEFAULT_TYPOGRAPHY.fluidEnabled,
    minBaseSize: input?.minBaseSize ?? DEFAULT_TYPOGRAPHY.minBaseSize,
    minScaleRatio: input?.minScaleRatio ?? DEFAULT_TYPOGRAPHY.minScaleRatio,
    minViewportPx: input?.minViewportPx ?? DEFAULT_TYPOGRAPHY.minViewportPx,
    maxViewportPx: input?.maxViewportPx ?? DEFAULT_TYPOGRAPHY.maxViewportPx,
  };
}

const STEP_DEFS: Array<{
  key: TypeScaleStep['key'];
  label: string;
  exponent: number;
  role: 'display' | 'body';
}> = [
  { key: 'display', label: 'Display', exponent: 4, role: 'display' },
  { key: 'h1', label: 'Heading 1', exponent: 3, role: 'display' },
  { key: 'h2', label: 'Heading 2', exponent: 2, role: 'display' },
  { key: 'h3', label: 'Heading 3', exponent: 1, role: 'display' },
  { key: 'h4', label: 'Heading 4', exponent: 0.5, role: 'display' },
  { key: 'body', label: 'Body', exponent: 0, role: 'body' },
  { key: 'small', label: 'Small', exponent: -0.75, role: 'body' },
  { key: 'caption', label: 'Caption', exponent: -1.4, role: 'body' },
];

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

/**
 * Generates a linear CSS clamp() fluid typography expression scaling between minViewportPx and maxViewportPx.
 */
export function computeFluidClamp(
  minPx: number,
  maxPx: number,
  minViewportPx = 375,
  maxViewportPx = 1440
): string {
  const lowPx = Math.min(minPx, maxPx);
  const highPx = Math.max(minPx, maxPx);
  const lowRem = roundTo(lowPx / 16, 3);
  const highRem = roundTo(highPx / 16, 3);

  const safeMinVp = Math.max(240, minViewportPx);
  const safeMaxVp = Math.max(safeMinVp + 100, maxViewportPx);

  if (Math.abs(highPx - lowPx) < 0.2) {
    return `${highRem}rem`;
  }

  // Linear slope using original direction so min<=max always holds cleanly
  const slopePxPerPx = (highPx - lowPx) / (safeMaxVp - safeMinVp);
  const slopeVw = roundTo(slopePxPerPx * 100, 3);
  const interceptPx = lowPx - slopePxPerPx * safeMinVp;
  const interceptRem = roundTo(interceptPx / 16, 3);

  const sign = interceptRem < 0 ? '-' : '+';
  const absIntercept = Math.abs(interceptRem);
  const preferred =
    absIntercept === 0 ? `${slopeVw}vw` : `${absIntercept}rem ${sign === '-' ? '-' : '+'} ${slopeVw}vw`;

  // Preserve clean standard CSS order: intercept + slopeVw
  const orderedPreferred =
    interceptRem === 0
      ? `${slopeVw}vw`
      : `${interceptRem}rem + ${slopeVw}vw`;

  void preferred;
  return `clamp(${lowRem}rem, ${orderedPreferred}, ${highRem}rem)`;
}

/**
 * Returns the exact interpolated pixel size for a type scale step at a specific viewport width.
 */
export function interpolateStepPx(
  step: TypeScaleStep,
  viewport: PreviewViewport,
  config: TypographyConfig
): number {
  if (!config.fluidEnabled) return step.px;
  const width = VIEWPORT_WIDTHS[viewport];
  const minVp = Math.max(240, config.minViewportPx);
  const maxVp = Math.max(minVp + 100, config.maxViewportPx);

  if (width <= minVp) return step.minPx;
  if (width >= maxVp) return step.px;
  const t = (width - minVp) / (maxVp - minVp);
  return roundTo(step.minPx + (step.px - step.minPx) * t, 1);
}

export function computeTypeScale(config: TypographyConfig): TypeScaleStep[] {
  const {
    baseSize,
    scaleRatio,
    fluidEnabled,
    minBaseSize,
    minScaleRatio,
    minViewportPx,
    maxViewportPx,
    displayFont,
    bodyFont,
    displayWeight,
    bodyLineHeight,
    headingLineHeight,
    headingTracking,
  } = config;

  const effectiveMinBase = fluidEnabled ? Math.min(minBaseSize, baseSize) : baseSize;
  const effectiveMinRatio = fluidEnabled ? Math.min(minScaleRatio, scaleRatio) : scaleRatio;

  return STEP_DEFS.map((def) => {
    const rawMaxPx = baseSize * Math.pow(scaleRatio, def.exponent);
    const rawMinPx = effectiveMinBase * Math.pow(effectiveMinRatio, def.exponent);
    const px = roundTo(rawMaxPx, 1);
    const rem = roundTo(rawMaxPx / 16, 3);
    const minPx = roundTo(Math.min(rawMinPx, rawMaxPx), 1);
    const minRem = roundTo(minPx / 16, 3);

    const clampCss = fluidEnabled
      ? computeFluidClamp(minPx, px, minViewportPx, maxViewportPx)
      : `${rem}rem`;

    let lineHeight = bodyLineHeight;
    let letterSpacing = '0em';
    let weight = 400;

    if (def.role === 'display') {
      if (def.exponent >= 3) {
        lineHeight = Math.max(1.02, roundTo(headingLineHeight - 0.05, 2));
      } else if (def.exponent >= 2) {
        lineHeight = roundTo(headingLineHeight, 2);
      } else {
        lineHeight = Math.min(1.4, roundTo(headingLineHeight + 0.12, 2));
      }
      const trackingScale = def.exponent >= 3 ? 1 : def.exponent >= 2 ? 0.8 : 0.45;
      letterSpacing = `${roundTo(headingTracking * trackingScale, 3)}em`;
      weight = displayWeight;
    } else {
      lineHeight = def.exponent < 0 ? Math.max(1.35, roundTo(bodyLineHeight - 0.12, 2)) : bodyLineHeight;
      letterSpacing = def.key === 'caption' ? '0.01em' : '0em';
      weight = 400;
    }

    return {
      key: def.key,
      label: def.label,
      exponent: def.exponent,
      px,
      rem,
      minPx,
      minRem,
      clampCss,
      lineHeight,
      letterSpacing,
      weight,
      fontFamily: def.role === 'display' ? displayFont : bodyFont,
      role: def.role,
    };
  });
}

export function getFontCssStack(family: string): string {
  const option = AVAILABLE_FONTS.find((f) => f.family === family);
  const fallback = option ? option.fallback : 'system-ui, sans-serif';
  return `"${family}", ${fallback}`;
}

export function buildGoogleFontsUrl(
  displayFont: string,
  bodyFont: string,
  monoFont: string
): string {
  const unique = Array.from(new Set([displayFont, bodyFont, monoFont]));
  const families = unique.map((name) => {
    const opt = AVAILABLE_FONTS.find((f) => f.family === name);
    const weights = opt ? opt.weights : [400, 500, 600, 700];
    const encoded = name.trim().replace(/\s+/g, '+');
    return `family=${encoded}:wght@${weights.join(';')}`;
  });
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
}
