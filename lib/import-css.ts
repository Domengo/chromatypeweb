import { isValidHex, normalizeHex } from './color';
import { AVAILABLE_FONTS } from './typography';
import type {
  ColorPalette,
  ImportFormat,
  PaletteRole,
  TypographyConfig,
} from './types';

export interface ParsedCssTokensResult {
  light: Partial<ColorPalette>;
  dark: Partial<ColorPalette>;
  typography: Partial<TypographyConfig>;
  systemName?: string;
  detectedFormat?: ImportFormat | 'jwt';
  matchedColors: number;
  matchedFonts: number;
  warnings: string[];
}

const ROLE_ALIASES: Array<{ role: PaletteRole; patterns: RegExp[] }> = [
  {
    role: 'background',
    patterns: [
      /^(?:--)?(?:color-)?(?:bg|background|canvas)$/,
      /color-bg\b/,
      /--bg\b/,
      /--background\b/,
      /--canvas\b/,
      /--color-canvas\b/,
    ],
  },
  {
    role: 'surface',
    patterns: [
      /^(?:--)?(?:color-)?(?:surface|card|panel)$/,
      /--color-surface\b/,
      /--surface\b/,
      /--card\b/,
      /--color-card\b/,
      /--panel\b/,
    ],
  },
  {
    role: 'text',
    patterns: [
      /^(?:--)?(?:color-)?(?:text|ink|foreground|fg)$/,
      /--color-text\b/,
      /--text\b/,
      /--ink\b/,
      /--color-ink\b/,
      /--foreground\b/,
      /--color-foreground\b/,
    ],
  },
  {
    role: 'muted',
    patterns: [
      /^(?:--)?(?:color-)?(?:muted|text-muted|subtle|fg-muted|muted-foreground)$/,
      /--color-muted\b/,
      /--muted\b/,
      /--text-muted\b/,
      /--subtle\b/,
      /--fg-muted\b/,
    ],
  },
  {
    role: 'primary',
    patterns: [/^(?:--)?(?:color-)?(?:primary|brand)$/],
  },
  {
    role: 'secondary',
    patterns: [/^(?:--)?(?:color-)?secondary$/],
  },
  {
    role: 'accent',
    patterns: [/^(?:--)?(?:color-)?(?:accent|highlight)$/],
  },
  {
    role: 'border',
    patterns: [
      /^(?:--)?(?:color-)?(?:border|line|divider)$/,
      /--color-border\b/,
      /--border\b/,
      /--line\b/,
      /--color-line\b/,
      /--divider\b/,
    ],
  },
];

function extractDeclarations(blockBody: string): Array<{ prop: string; value: string }> {
  const decls: Array<{ prop: string; value: string }> = [];
  const regex = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;}\n]+)/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(blockBody)) !== null) {
    decls.push({ prop: m[1].trim().toLowerCase(), value: m[2].trim() });
  }
  return decls;
}

function matchColorRole(rawName: string): PaletteRole | null {
  const prop = rawName.trim().toLowerCase();
  // Ignore shade ramps (e.g. primary-500) and -ink variants
  if (/-\d{2,3}$/.test(prop) || /-ink$/.test(prop) || /^text-(?:display|h\d|body|small|caption|xs|sm|base|lg|xl|\d)/.test(prop)) {
    return null;
  }
  for (const entry of ROLE_ALIASES) {
    if (entry.patterns.some((re) => re.test(prop))) {
      return entry.role;
    }
  }
  return null;
}

function matchFontFamily(value: string): string | null {
  const firstToken = value.split(',')[0]?.trim().replace(/^["']|["']$/g, '');
  if (!firstToken) return null;
  const found = AVAILABLE_FONTS.find(
    (f) => f.family.toLowerCase() === firstToken.toLowerCase()
  );
  return found ? found.family : null;
}

function extractHexFromValue(value: string): string | null {
  const hexMatch = value.match(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/);
  if (!hexMatch) return null;
  return isValidHex(hexMatch[0]) ? normalizeHex(hexMatch[0]) : null;
}

function applyCssDeclarations(
  decls: Array<{ prop: string; value: string }>,
  target: Partial<ColorPalette>,
  typography: Partial<TypographyConfig>,
  warnings: string[],
  seenFontProps: Set<string>
): number {
  let matchedFonts = 0;

  for (const { prop, value } of decls) {
    const role = matchColorRole(prop);
    if (role) {
      const hex = extractHexFromValue(value);
      if (hex) {
        target[role] = hex;
      }
      continue;
    }

    if (/^--font-(display|heading)$/.test(prop)) {
      const matched = matchFontFamily(value);
      if (matched) {
        typography.displayFont = matched;
        typography.pairingId = 'custom';
        if (!seenFontProps.has('display')) {
          seenFontProps.add('display');
          matchedFonts += 1;
        }
      } else {
        warnings.push(`Display font "${value.split(',')[0].trim()}" is not in the built-in catalog.`);
      }
    } else if (/^--font-(body|sans)$/.test(prop)) {
      const matched = matchFontFamily(value);
      if (matched) {
        typography.bodyFont = matched;
        typography.pairingId = 'custom';
        if (!seenFontProps.has('body')) {
          seenFontProps.add('body');
          matchedFonts += 1;
        }
      } else {
        warnings.push(`Body font "${value.split(',')[0].trim()}" is not in the built-in catalog.`);
      }
    } else if (/^--font-mono$/.test(prop)) {
      const matched = matchFontFamily(value);
      if (matched) {
        typography.monoFont = matched;
        if (!seenFontProps.has('mono')) {
          seenFontProps.add('mono');
          matchedFonts += 1;
        }
      }
    } else if (/^--tracking-heading$/.test(prop)) {
      const num = parseFloat(value);
      if (Number.isFinite(num) && num >= -0.05 && num <= 0.04) {
        typography.headingTracking = num;
      }
    } else if (/^--weight-display$/.test(prop)) {
      const num = parseInt(value, 10);
      if ([400, 500, 600, 700].includes(num)) {
        typography.displayWeight = num;
      }
    }
  }

  return matchedFonts;
}

/**
 * Parses pasted CSS custom properties (:root, @theme, [data-theme="dark"], .dark)
 * into light/dark palette patches and recognized typography settings.
 */
export function parseCssTokens(rawCss: string): ParsedCssTokensResult {
  const light: Partial<ColorPalette> = {};
  const dark: Partial<ColorPalette> = {};
  const typography: Partial<TypographyConfig> = {};
  const warnings: string[] = [];

  if (!rawCss.trim()) {
    return {
      light,
      dark,
      typography,
      detectedFormat: 'css',
      matchedColors: 0,
      matchedFonts: 0,
      warnings: ['Paste CSS variables to begin importing.'],
    };
  }

  const cleaned = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');

  const blocks: Array<{ selector: string; body: string }> = [];
  const blockRegex = /([^{}]+)\{([^{}]+)\}/g;
  let bm: RegExpExecArray | null;
  while ((bm = blockRegex.exec(cleaned)) !== null) {
    blocks.push({ selector: bm[1].trim().toLowerCase(), body: bm[2] });
  }

  if (blocks.length === 0) {
    blocks.push({ selector: ':root', body: cleaned });
  }

  const seenFontProps = new Set<string>();
  let matchedFonts = 0;

  for (const block of blocks) {
    const isDarkBlock =
      block.selector.includes('dark') && !block.selector.includes('light');
    const target = isDarkBlock ? dark : light;
    matchedFonts += applyCssDeclarations(
      extractDeclarations(block.body),
      target,
      typography,
      warnings,
      seenFontProps
    );
  }

  const matchedColors = Object.keys(light).length + Object.keys(dark).length;
  if (matchedColors === 0 && matchedFonts === 0) {
    warnings.push(
      'No supported hex CSS variables found. Try names like --color-bg, --color-primary, or --font-display.'
    );
  }

  return {
    light,
    dark,
    typography,
    detectedFormat: 'css',
    matchedColors,
    matchedFonts,
    warnings,
  };
}

/**
 * Parses Tailwind v4 @theme / @theme inline CSS definitions along with optional .dark overrides.
 */
export function parseTailwindV4Tokens(rawTailwind: string): ParsedCssTokensResult {
  const light: Partial<ColorPalette> = {};
  const dark: Partial<ColorPalette> = {};
  const typography: Partial<TypographyConfig> = {};
  const warnings: string[] = [];

  if (!rawTailwind.trim()) {
    return {
      light,
      dark,
      typography,
      detectedFormat: 'tailwind',
      matchedColors: 0,
      matchedFonts: 0,
      warnings: ['Paste a Tailwind v4 @theme block to begin importing.'],
    };
  }

  const cleaned = rawTailwind.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks: Array<{ selector: string; body: string }> = [];
  const blockRegex = /([^{}]+)\{([^{}]+)\}/g;
  let bm: RegExpExecArray | null;
  while ((bm = blockRegex.exec(cleaned)) !== null) {
    blocks.push({ selector: bm[1].trim().toLowerCase(), body: bm[2] });
  }

  const hasThemeDirective = blocks.some((b) => b.selector.includes('@theme'));
  if (!hasThemeDirective && blocks.length > 0) {
    warnings.push('No @theme directive detected — parsed standard custom properties instead.');
  }

  if (blocks.length === 0) {
    blocks.push({ selector: '@theme', body: cleaned });
  }

  const seenFontProps = new Set<string>();
  let matchedFonts = 0;

  for (const block of blocks) {
    const isDarkBlock =
      block.selector.includes('dark') && !block.selector.includes('light');
    const target = isDarkBlock ? dark : light;
    const decls = extractDeclarations(block.body);
    matchedFonts += applyCssDeclarations(decls, target, typography, warnings, seenFontProps);

    // Check Tailwind v4 font size / base hint (--text-base or --text-body)
    for (const { prop, value } of decls) {
      if (prop === '--text-base' || prop === '--text-body') {
        const remMatch = value.match(/^([\d.]+)rem$/);
        const pxMatch = value.match(/^([\d.]+)px$/);
        const px = remMatch ? parseFloat(remMatch[1]) * 16 : pxMatch ? parseFloat(pxMatch[1]) : NaN;
        if (Number.isFinite(px) && px >= 14 && px <= 20) {
          typography.baseSize = Math.round(px);
        }
      }
    }
  }

  const matchedColors = Object.keys(light).length + Object.keys(dark).length;
  if (matchedColors === 0 && matchedFonts === 0) {
    warnings.push(
      'No Tailwind v4 color or font tokens found. Example: @theme { --color-primary: #1D4ED8; --font-sans: "DM Sans", sans-serif; }'
    );
  }

  return {
    light,
    dark,
    typography,
    detectedFormat: 'tailwind',
    matchedColors,
    matchedFonts,
    warnings,
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeBase64UrlSegment(segment: string): string {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (padded.length % 4)) % 4;
  const base64 = padded + '='.repeat(padLength);
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(base64, 'base64').toString('utf8');
  }
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function unwrapTokenValue(entry: unknown): string | null {
  if (typeof entry === 'string') return entry;
  if (isPlainRecord(entry)) {
    if (typeof entry.value === 'string') return entry.value;
    if (typeof entry.$value === 'string') return entry.$value;
    if (typeof entry.hex === 'string') return entry.hex;
  }
  return null;
}

function extractPaletteFromObject(
  obj: Record<string, unknown>,
  target: Partial<ColorPalette>
): void {
  for (const [key, val] of Object.entries(obj)) {
    const role = matchColorRole(key);
    if (!role) continue;
    const rawStr = unwrapTokenValue(val);
    if (!rawStr) continue;
    const hex = extractHexFromValue(rawStr);
    if (hex) target[role] = hex;
  }
}

function extractTypographyFromObject(
  obj: Record<string, unknown>,
  typography: Partial<TypographyConfig>,
  warnings: string[],
  seenFontProps: Set<string>
): number {
  let matchedFonts = 0;

  const tryFont = (
    raw: unknown,
    field: 'displayFont' | 'bodyFont' | 'monoFont',
    label: string
  ) => {
    const str = unwrapTokenValue(raw);
    if (!str) return;
    const matched = matchFontFamily(str);
    if (matched) {
      typography[field] = matched;
      if (field !== 'monoFont') typography.pairingId = 'custom';
      if (!seenFontProps.has(field)) {
        seenFontProps.add(field);
        matchedFonts += 1;
      }
    } else {
      warnings.push(`${label} font "${str.split(',')[0].trim()}" is not in the built-in catalog.`);
    }
  };

  if ('displayFont' in obj) tryFont(obj.displayFont, 'displayFont', 'Display');
  if ('headingFont' in obj) tryFont(obj.headingFont, 'displayFont', 'Display');
  if ('display' in obj) tryFont(obj.display, 'displayFont', 'Display');
  if ('bodyFont' in obj) tryFont(obj.bodyFont, 'bodyFont', 'Body');
  if ('sans' in obj) tryFont(obj.sans, 'bodyFont', 'Body');
  if ('body' in obj) tryFont(obj.body, 'bodyFont', 'Body');
  if ('monoFont' in obj) tryFont(obj.monoFont, 'monoFont', 'Mono');
  if ('mono' in obj) tryFont(obj.mono, 'monoFont', 'Mono');

  if (isPlainRecord(obj.fontFamily)) {
    tryFont(obj.fontFamily.display ?? obj.fontFamily.heading, 'displayFont', 'Display');
    tryFont(obj.fontFamily.body ?? obj.fontFamily.sans, 'bodyFont', 'Body');
    tryFont(obj.fontFamily.mono, 'monoFont', 'Mono');
  }

  const baseNum = Number(obj.baseSize);
  if (Number.isFinite(baseNum) && baseNum >= 14 && baseNum <= 20) {
    typography.baseSize = Math.round(baseNum);
  }
  const ratioNum = Number(obj.scaleRatio);
  if (Number.isFinite(ratioNum) && ratioNum >= 1.05 && ratioNum <= 1.7) {
    typography.scaleRatio = ratioNum;
  }
  const minBaseNum = Number(obj.minBaseSize);
  if (Number.isFinite(minBaseNum) && minBaseNum >= 13 && minBaseNum <= 18) {
    typography.minBaseSize = Math.round(minBaseNum);
  }
  const minRatioNum = Number(obj.minScaleRatio);
  if (Number.isFinite(minRatioNum) && minRatioNum >= 1.05 && minRatioNum <= 1.65) {
    typography.minScaleRatio = minRatioNum;
  }
  if (typeof obj.fluidEnabled === 'boolean') {
    typography.fluidEnabled = obj.fluidEnabled;
  }
  const weightNum = Number(obj.displayWeight);
  if ([400, 500, 600, 700].includes(weightNum)) {
    typography.displayWeight = weightNum;
  }
  const trackingNum = Number(obj.headingTracking);
  if (Number.isFinite(trackingNum) && trackingNum >= -0.05 && trackingNum <= 0.04) {
    typography.headingTracking = trackingNum;
  }
  const bodyLhNum = Number(obj.bodyLineHeight);
  if (Number.isFinite(bodyLhNum) && bodyLhNum >= 1.35 && bodyLhNum <= 1.85) {
    typography.bodyLineHeight = bodyLhNum;
  }

  return matchedFonts;
}

/**
 * Parses JSON design tokens (Swatch & Scale format, W3C DTCG $value format, flat hex maps)
 * or decodes a JSON Web Token (JWT) payload containing color & typography claims locally.
 */
export function parseJsonOrJwtTokens(rawInput: string): ParsedCssTokensResult {
  const light: Partial<ColorPalette> = {};
  const dark: Partial<ColorPalette> = {};
  const typography: Partial<TypographyConfig> = {};
  const warnings: string[] = [];

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      light,
      dark,
      typography,
      detectedFormat: 'json',
      matchedColors: 0,
      matchedFonts: 0,
      warnings: ['Paste JSON design tokens or a JWT payload to begin importing.'],
    };
  }

  let parsedUnknown: unknown;
  let isJwt = false;

  const jwtParts = trimmed.split('.');
  const looksLikeJwt =
    jwtParts.length === 3 &&
    jwtParts.every((p) => /^[A-Za-z0-9_-]+$/.test(p)) &&
    jwtParts[0].length >= 8 &&
    jwtParts[1].length >= 8;

  if (looksLikeJwt) {
    try {
      const payloadJson = decodeBase64UrlSegment(jwtParts[1]);
      parsedUnknown = JSON.parse(payloadJson);
      isJwt = true;
      warnings.push('Decoded JWT payload locally without signature verification.');
    } catch {
      return {
        light,
        dark,
        typography,
        detectedFormat: 'jwt',
        matchedColors: 0,
        matchedFonts: 0,
        warnings: ['Could not decode the JWT payload segment as valid JSON.'],
      };
    }
  } else {
    try {
      parsedUnknown = JSON.parse(trimmed);
    } catch {
      return {
        light,
        dark,
        typography,
        detectedFormat: 'json',
        matchedColors: 0,
        matchedFonts: 0,
        warnings: ['Invalid JSON syntax. Paste valid JSON tokens or a 3-part JWT token.'],
      };
    }
  }

  if (!isPlainRecord(parsedUnknown)) {
    return {
      light,
      dark,
      typography,
      detectedFormat: isJwt ? 'jwt' : 'json',
      matchedColors: 0,
      matchedFonts: 0,
      warnings: ['Expected a JSON object containing color or typography tokens.'],
    };
  }

  const root = parsedUnknown;
  const systemName =
    typeof root.name === 'string' && root.name.trim()
      ? root.name.trim().slice(0, 48)
      : typeof root.systemName === 'string' && root.systemName.trim()
      ? root.systemName.trim().slice(0, 48)
      : undefined;

  // Dual themes wrapper ({ themes: { light, dark } })
  if (isPlainRecord(root.themes)) {
    if (isPlainRecord(root.themes.light)) {
      extractPaletteFromObject(root.themes.light, light);
    }
    if (isPlainRecord(root.themes.dark)) {
      extractPaletteFromObject(root.themes.dark, dark);
    }
  }

  // Direct light/dark blocks
  if (isPlainRecord(root.light)) extractPaletteFromObject(root.light, light);
  if (isPlainRecord(root.dark)) extractPaletteFromObject(root.dark, dark);

  // Nested color / colors / palette block (W3C DTCG or flat)
  for (const key of ['colors', 'color', 'palette']) {
    const candidate = root[key];
    if (!isPlainRecord(candidate)) continue;
    if (isPlainRecord(candidate.light)) extractPaletteFromObject(candidate.light, light);
    if (isPlainRecord(candidate.dark)) extractPaletteFromObject(candidate.dark, dark);
    extractPaletteFromObject(candidate, light);
  }

  // Direct top-level palette keys
  extractPaletteFromObject(root, light);

  const seenFontProps = new Set<string>();
  let matchedFonts = 0;

  if (isPlainRecord(root.typography)) {
    matchedFonts += extractTypographyFromObject(root.typography, typography, warnings, seenFontProps);
  }
  if (isPlainRecord(root.fonts)) {
    matchedFonts += extractTypographyFromObject(root.fonts, typography, warnings, seenFontProps);
  }
  matchedFonts += extractTypographyFromObject(root, typography, warnings, seenFontProps);

  const matchedColors = Object.keys(light).length + Object.keys(dark).length;
  if (matchedColors === 0 && matchedFonts === 0) {
    warnings.push(
      'No supported color or typography tokens found in the JSON payload. Include keys like primary, background, text, or displayFont.'
    );
  }

  return {
    light,
    dark,
    typography,
    systemName,
    detectedFormat: isJwt ? 'jwt' : 'json',
    matchedColors,
    matchedFonts,
    warnings,
  };
}

export function parseDesignTokens(
  raw: string,
  format: ImportFormat
): ParsedCssTokensResult {
  if (format === 'tailwind') return parseTailwindV4Tokens(raw);
  if (format === 'json') return parseJsonOrJwtTokens(raw);
  return parseCssTokens(raw);
}
