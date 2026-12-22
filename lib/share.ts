import { isValidHex, normalizeHex } from './color';
import { AVAILABLE_FONTS, DEFAULT_TYPOGRAPHY } from './typography';
import type {
  ColorPalette,
  DualThemePalette,
  PaletteRole,
  TypographyConfig,
} from './types';

export interface ShareableSystemPayload {
  v: 1;
  n: string;
  l: ColorPalette;
  d: ColorPalette;
  t: {
    df: string;
    bf: string;
    mf: string;
    bs: number;
    sr: number;
    fl: boolean;
    mbs: number;
    msr: number;
    mvp: number;
    xvp: number;
    dw: number;
    blh: number;
    hlh: number;
    ht: number;
  };
}

export interface DecodedShareSystem {
  systemName: string;
  themes: DualThemePalette;
  typography: TypographyConfig;
}

const ROLES: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

function clampNum(value: unknown, fallback: number, min: number, max: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLen);

  if (typeof atob === 'function') {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(base64, 'base64').toString('utf8');
}

function validatePalette(candidate: unknown): ColorPalette | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const record = candidate as Record<string, unknown>;
  const out = {} as ColorPalette;
  for (const role of ROLES) {
    const raw = record[role];
    if (typeof raw !== 'string' || !isValidHex(raw)) return null;
    out[role] = normalizeHex(raw);
  }
  return out;
}

function safeFont(family: unknown, fallback: string): string {
  if (typeof family !== 'string') return fallback;
  const found = AVAILABLE_FONTS.find((f) => f.family === family);
  return found ? found.family : fallback;
}

export function encodeSystemToHash(
  systemName: string,
  themes: DualThemePalette,
  typography: TypographyConfig
): string {
  const payload: ShareableSystemPayload = {
    v: 1,
    n: (systemName || 'Shared System').slice(0, 60),
    l: themes.light,
    d: themes.dark,
    t: {
      df: typography.displayFont,
      bf: typography.bodyFont,
      mf: typography.monoFont,
      bs: typography.baseSize,
      sr: typography.scaleRatio,
      fl: typography.fluidEnabled,
      mbs: typography.minBaseSize,
      msr: typography.minScaleRatio,
      mvp: typography.minViewportPx,
      xvp: typography.maxViewportPx,
      dw: typography.displayWeight,
      blh: typography.bodyLineHeight,
      hlh: typography.headingLineHeight,
      ht: typography.headingTracking,
    },
  };
  return `#s=${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeSystemFromHash(hash: string): DecodedShareSystem | null {
  if (!hash || !hash.includes('s=')) return null;
  const match = hash.match(/#?.*?s=([A-Za-z0-9\-_]+)/);
  if (!match) return null;

  try {
    const json = fromBase64Url(match[1]);
    const parsed = JSON.parse(json) as Partial<ShareableSystemPayload>;
    if (parsed.v !== 1) return null;

    const light = validatePalette(parsed.l);
    const dark = validatePalette(parsed.d);
    if (!light || !dark) return null;

    const t = parsed.t;
    const typography: TypographyConfig = {
      ...DEFAULT_TYPOGRAPHY,
      pairingId: 'custom',
      displayFont: safeFont(t?.df, DEFAULT_TYPOGRAPHY.displayFont),
      bodyFont: safeFont(t?.bf, DEFAULT_TYPOGRAPHY.bodyFont),
      monoFont: safeFont(t?.mf, DEFAULT_TYPOGRAPHY.monoFont),
      baseSize: clampNum(t?.bs, 16, 14, 20),
      scaleRatio: clampNum(t?.sr, 1.25, 1.05, 1.7),
      fluidEnabled: typeof t?.fl === 'boolean' ? t.fl : true,
      minBaseSize: clampNum(t?.mbs, 15, 12, 18),
      minScaleRatio: clampNum(t?.msr, 1.15, 1.05, 1.5),
      minViewportPx: clampNum(t?.mvp, 375, 280, 640),
      maxViewportPx: clampNum(t?.xvp, 1440, 960, 1920),
      displayWeight: clampNum(t?.dw, 600, 400, 700),
      bodyLineHeight: clampNum(t?.blh, 1.6, 1.35, 1.85),
      headingLineHeight: clampNum(t?.hlh, 1.15, 1.0, 1.4),
      headingTracking: clampNum(t?.ht, -0.025, -0.05, 0.04),
    };

    const name =
      typeof parsed.n === 'string' && parsed.n.trim()
        ? parsed.n.trim().slice(0, 60)
        : 'Shared System';

    return {
      systemName: name,
      themes: { light, dark },
      typography,
    };
  } catch {
    return null;
  }
}
