import type {
  FontOption,
  FontPairing,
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

export const AVAILABLE_FONTS: FontOption[] = [
  // Display / Serif
  { family: 'Fraunces', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Playfair Display', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Cormorant Garamond', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Source Serif 4', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  { family: 'Lora', category: 'serif', weights: [400, 500, 600, 700], fallback: 'Georgia, serif' },
  // Sans
  { family: 'Plus Jakarta Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Bricolage Grotesque', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'DM Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Manrope', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Outfit', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Archivo', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Public Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'IBM Plex Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  { family: 'Work Sans', category: 'sans', weights: [400, 500, 600, 700], fallback: 'system-ui, sans-serif' },
  // Mono
  { family: 'IBM Plex Mono', category: 'mono', weights: [400, 500, 600], fallback: 'ui-monospace, monospace' },
  { family: 'JetBrains Mono', category: 'mono', weights: [400, 500, 600], fallback: 'ui-monospace, monospace' },
  { family: 'Space Mono', category: 'mono', weights: [400, 700], fallback: 'ui-monospace, monospace' },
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
];

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  pairingId: 'editorial-soft',
  displayFont: 'Fraunces',
  bodyFont: 'Plus Jakarta Sans',
  monoFont: 'IBM Plex Mono',
  baseSize: 16,
  scaleRatio: 1.25,
  displayWeight: 600,
  bodyLineHeight: 1.6,
  headingLineHeight: 1.15,
  headingTracking: -0.025,
  specimenText: 'Thoughtful typography shapes how interfaces feel before a word is read.',
};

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

export function computeTypeScale(config: TypographyConfig): TypeScaleStep[] {
  const { baseSize, scaleRatio, displayFont, bodyFont, displayWeight, bodyLineHeight, headingLineHeight, headingTracking } = config;

  return STEP_DEFS.map((def) => {
    const rawPx = baseSize * Math.pow(scaleRatio, def.exponent);
    const px = Math.round(rawPx * 10) / 10;
    const rem = Math.round((rawPx / 16) * 1000) / 1000;

    let lineHeight = bodyLineHeight;
    let letterSpacing = '0em';
    let weight = 400;

    if (def.role === 'display') {
      // Slightly tighter leading as headings scale larger
      if (def.exponent >= 3) {
        lineHeight = Math.max(1.02, Math.round((headingLineHeight - 0.05) * 100) / 100);
      } else if (def.exponent >= 2) {
        lineHeight = Math.round(headingLineHeight * 100) / 100;
      } else {
        lineHeight = Math.min(1.4, Math.round((headingLineHeight + 0.12) * 100) / 100);
      }
      const trackingScale = def.exponent >= 3 ? 1 : def.exponent >= 2 ? 0.8 : 0.45;
      letterSpacing = `${Math.round(headingTracking * trackingScale * 1000) / 1000}em`;
      weight = displayWeight;
    } else {
      lineHeight = def.exponent < 0 ? Math.max(1.35, Math.round((bodyLineHeight - 0.12) * 100) / 100) : bodyLineHeight;
      letterSpacing = def.key === 'caption' ? '0.01em' : '0em';
      weight = def.key === 'body' ? 400 : 400;
    }

    return {
      key: def.key,
      label: def.label,
      exponent: def.exponent,
      px,
      rem,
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
