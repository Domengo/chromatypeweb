import type {
  ColorBlindMode,
  ColorPalette,
  ContrastEvaluation,
  ContrastGrade,
  HarmonyMode,
  PaletteRole,
} from './types';

export interface RgbColor {
  r: number; // 0..255
  g: number; // 0..255
  b: number; // 0..255
}

export interface HslColor {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function isValidHex(input: string): boolean {
  const cleaned = input.trim().replace(/^#/, '');
  return /^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(cleaned);
}

export function normalizeHex(input: string, fallback = '#000000'): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return fallback.toUpperCase();
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex).slice(1);
  return {
    r: parseInt(norm.slice(0, 2), 16),
    g: parseInt(norm.slice(2, 4), 16),
    b: parseInt(norm.slice(4, 6), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) =>
    Math.round(clamp(n, 0, 255))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hueToRgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hueToRgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hueToRgb(p, q, hn) * 255),
    b: Math.round(hueToRgb(p, q, hn - 1 / 3) * 255),
  };
}

export function hexToHsl(hex: string): HslColor {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * WCAG 2.1 relative luminance for sRGB hex color.
 */
export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * WCAG 2.1 contrast ratio in range [1, 21].
 */
export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateContrast(ratio: number): ContrastEvaluation {
  const aaNormal = ratio >= 4.5;
  const aaaNormal = ratio >= 7.0;
  const aaLarge = ratio >= 3.0;
  const aaaLarge = ratio >= 4.5;

  let grade: ContrastGrade = 'Fail';
  if (aaaNormal) grade = 'AAA';
  else if (aaNormal) grade = 'AA';
  else if (aaLarge) grade = 'AA Large';

  return { ratio, aaNormal, aaaNormal, aaLarge, aaaLarge, grade };
}

/**
 * Chooses the higher-contrast ink (near-black or pure white) for a given fill color.
 */
export function bestInkOn(
  bgHex: string,
  darkInk = '#111315',
  lightInk = '#FFFFFF'
): string {
  const darkRatio = getContrastRatio(darkInk, bgHex);
  const lightRatio = getContrastRatio(lightInk, bgHex);
  return darkRatio >= lightRatio ? normalizeHex(darkInk) : normalizeHex(lightInk);
}

/**
 * Adjusts fgHex lightness while preserving hue and saturation until it meets targetRatio against bgHex.
 * Picks the direction (darker or lighter) that stays closest to original lightness while satisfying the target.
 */
export function autoFixContrast(
  fgHex: string,
  bgHex: string,
  targetRatio = 4.5
): string {
  const currentRatio = getContrastRatio(fgHex, bgHex);
  if (currentRatio >= targetRatio) return normalizeHex(fgHex);

  const fgHsl = hexToHsl(fgHex);
  const bgLum = getRelativeLuminance(bgHex);

  const searchDirection = (goDarker: boolean): { hex: string; delta: number; met: boolean } => {
    let bestHex = goDarker ? '#000000' : '#FFFFFF';
    let found = false;
    const start = Math.round(fgHsl.l);
    const step = goDarker ? -1 : 1;

    for (let l = start; goDarker ? l >= 0 : l <= 100; l += step) {
      const candidate = hslToHex({ h: fgHsl.h, s: fgHsl.s, l });
      if (getContrastRatio(candidate, bgHex) >= targetRatio) {
        bestHex = candidate;
        found = true;
        break;
      }
    }

    // Extreme fallback to pure black/white if saturated extreme still fell short
    if (!found) {
      const extreme = goDarker ? '#000000' : '#FFFFFF';
      if (getContrastRatio(extreme, bgHex) >= targetRatio) {
        bestHex = extreme;
        found = true;
      }
    }

    const delta = Math.abs(hexToHsl(bestHex).l - fgHsl.l);
    return { hex: bestHex, delta, met: found };
  };

  const darker = searchDirection(true);
  const lighter = searchDirection(false);

  if (darker.met && lighter.met) {
    return darker.delta <= lighter.delta ? darker.hex : lighter.hex;
  }
  if (darker.met) return darker.hex;
  if (lighter.met) return lighter.hex;

  return bgLum > 0.5 ? '#000000' : '#FFFFFF';
}

export interface ShadeStep {
  step: number;
  hex: string;
}

const SHADE_STEPS: Array<{ step: number; l: number }> = [
  { step: 50, l: 97 },
  { step: 100, l: 93 },
  { step: 200, l: 86 },
  { step: 300, l: 74 },
  { step: 400, l: 61 },
  { step: 500, l: 49 },
  { step: 600, l: 39 },
  { step: 700, l: 31 },
  { step: 800, l: 23 },
  { step: 900, l: 15 },
];

export function generateShadeScale(hex: string): ShadeStep[] {
  const base = hexToHsl(hex);
  return SHADE_STEPS.map(({ step, l }) => {
    // Slightly ease saturation at the very light and very dark ends for refined ramps
    const sFactor = step <= 100 ? 0.65 : step >= 800 ? 0.85 : 1;
    const adjustedS = clamp(Math.round(base.s * sFactor), 4, 96);
    return {
      step,
      hex: hslToHex({ h: base.h, s: adjustedS, l }),
    };
  });
}

export function generateHarmonyPalette(
  seedHex: string,
  mode: HarmonyMode,
  isDark: boolean,
  lockedRoles: Partial<Record<PaletteRole, boolean>> = {},
  current?: ColorPalette
): ColorPalette {
  const base = hexToHsl(seedHex);
  const h = base.h;
  const s = clamp(base.s, 28, 78);

  let secondaryHue = (h + 180) % 360;
  let accentHue = (h + 36) % 360;

  switch (mode) {
    case 'complementary':
      secondaryHue = (h + 24) % 360;
      accentHue = (h + 180) % 360;
      break;
    case 'analogous':
      secondaryHue = (h + 30) % 360;
      accentHue = (h + 330) % 360;
      break;
    case 'triadic':
      secondaryHue = (h + 120) % 360;
      accentHue = (h + 240) % 360;
      break;
    case 'split':
      secondaryHue = (h + 150) % 360;
      accentHue = (h + 210) % 360;
      break;
    case 'monochromatic':
      secondaryHue = h;
      accentHue = h;
      break;
  }

  const neutralSat = clamp(Math.round(s * 0.1), 4, 9);

  const generated: ColorPalette = isDark
    ? {
        background: hslToHex({ h, s: neutralSat, l: 7 }),
        surface: hslToHex({ h, s: neutralSat, l: 11 }),
        text: hslToHex({ h, s: Math.max(4, neutralSat - 2), l: 95 }),
        muted: hslToHex({ h, s: neutralSat, l: 67 }),
        primary: hslToHex({ h, s: clamp(s, 45, 82), l: 62 }),
        secondary: hslToHex({
          h: secondaryHue,
          s: mode === 'monochromatic' ? clamp(s * 0.35, 10, 28) : clamp(s * 0.65, 25, 65),
          l: mode === 'monochromatic' ? 72 : 58,
        }),
        accent: hslToHex({
          h: accentHue,
          s: mode === 'monochromatic' ? clamp(s, 40, 80) : clamp(s * 0.9, 45, 85),
          l: 64,
        }),
        border: hslToHex({ h, s: neutralSat, l: 21 }),
      }
    : {
        background: hslToHex({ h, s: neutralSat, l: 97 }),
        surface: '#FFFFFF',
        text: hslToHex({ h, s: neutralSat + 4, l: 11 }),
        muted: hslToHex({ h, s: neutralSat, l: 39 }),
        primary: hslToHex({ h, s: clamp(s, 36, 78), l: 38 }),
        secondary: hslToHex({
          h: secondaryHue,
          s: mode === 'monochromatic' ? clamp(s * 0.3, 10, 25) : clamp(s * 0.65, 24, 62),
          l: mode === 'monochromatic' ? 30 : 36,
        }),
        accent: hslToHex({
          h: accentHue,
          s: mode === 'monochromatic' ? clamp(s, 42, 78) : clamp(s * 0.9, 48, 82),
          l: 42,
        }),
        border: hslToHex({ h, s: neutralSat, l: 86 }),
      };

  if (!current) return generated;

  const result: ColorPalette = { ...generated };
  (Object.keys(generated) as PaletteRole[]).forEach((role) => {
    if (lockedRoles[role]) {
      result[role] = current[role];
    }
  });
  return result;
}

/**
 * Generates an accessible dark or light companion variant from any active palette.
 */
export function deriveInvertedVariant(palette: ColorPalette, targetMode: 'light' | 'dark'): ColorPalette {
  const bgHsl = hexToHsl(palette.background);
  const pHsl = hexToHsl(palette.primary);
  const sHsl = hexToHsl(palette.secondary);
  const aHsl = hexToHsl(palette.accent);
  const neutralSat = clamp(Math.round(bgHsl.s), 4, 10);

  if (targetMode === 'dark') {
    return {
      background: hslToHex({ h: pHsl.h, s: neutralSat, l: 7 }),
      surface: hslToHex({ h: pHsl.h, s: neutralSat, l: 12 }),
      text: hslToHex({ h: pHsl.h, s: 6, l: 95 }),
      muted: hslToHex({ h: pHsl.h, s: 7, l: 68 }),
      primary: autoFixContrast(
        hslToHex({ h: pHsl.h, s: clamp(pHsl.s, 35, 84), l: Math.max(58, pHsl.l) }),
        hslToHex({ h: pHsl.h, s: neutralSat, l: 12 }),
        4.5
      ),
      secondary: hslToHex({ h: sHsl.h, s: clamp(sHsl.s, 18, 70), l: Math.max(56, sHsl.l) }),
      accent: hslToHex({ h: aHsl.h, s: clamp(aHsl.s, 35, 85), l: Math.max(58, aHsl.l) }),
      border: hslToHex({ h: pHsl.h, s: neutralSat, l: 23 }),
    };
  }

  return {
    background: hslToHex({ h: pHsl.h, s: Math.min(neutralSat, 6), l: 97 }),
    surface: '#FFFFFF',
    text: hslToHex({ h: pHsl.h, s: Math.min(neutralSat + 4, 12), l: 11 }),
    muted: hslToHex({ h: pHsl.h, s: Math.min(neutralSat, 8), l: 38 }),
    primary: autoFixContrast(
      hslToHex({ h: pHsl.h, s: clamp(pHsl.s, 30, 80), l: Math.min(42, pHsl.l) }),
      '#FFFFFF',
      4.5
    ),
    secondary: hslToHex({ h: sHsl.h, s: clamp(sHsl.s, 20, 68), l: Math.min(38, sHsl.l) }),
    accent: hslToHex({ h: aHsl.h, s: clamp(aHsl.s, 38, 84), l: Math.min(43, aHsl.l) }),
    border: hslToHex({ h: pHsl.h, s: Math.min(neutralSat, 8), l: 86 }),
  };
}

/**
 * Simple sRGB-space color vision deficiency simulation matrices for quick accessibility review.
 */
const CVD_MATRICES: Record<Exclude<ColorBlindMode, 'normal'>, number[][]> = {
  deuteranopia: [
    [0.625, 0.375, 0],
    [0.7, 0.3, 0],
    [0, 0.3, 0.7],
  ],
  protanopia: [
    [0.567, 0.433, 0],
    [0.558, 0.442, 0],
    [0, 0.242, 0.758],
  ],
  tritanopia: [
    [0.95, 0.05, 0],
    [0, 0.433, 0.567],
    [0, 0.475, 0.525],
  ],
};

export function simulateColorBlindness(hex: string, mode: ColorBlindMode): string {
  if (mode === 'normal') return normalizeHex(hex);
  const { r, g, b } = hexToRgb(hex);
  const m = CVD_MATRICES[mode];
  return rgbToHex({
    r: m[0][0] * r + m[0][1] * g + m[0][2] * b,
    g: m[1][0] * r + m[1][1] * g + m[1][2] * b,
    b: m[2][0] * r + m[2][1] * g + m[2][2] * b,
  });
}

export function simulatePalette(palette: ColorPalette, mode: ColorBlindMode): ColorPalette {
  if (mode === 'normal') return palette;
  const out = {} as ColorPalette;
  (Object.keys(palette) as PaletteRole[]).forEach((role) => {
    out[role] = simulateColorBlindness(palette[role], mode);
  });
  return out;
}

export function isLightColor(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.45;
}
