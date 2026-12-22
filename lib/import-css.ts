import { isValidHex, normalizeHex } from './color';
import { AVAILABLE_FONTS } from './typography';
import type { ColorPalette, PaletteRole, TypographyConfig } from './types';

export interface ParsedCssTokensResult {
  light: Partial<ColorPalette>;
  dark: Partial<ColorPalette>;
  typography: Partial<TypographyConfig>;
  matchedColors: number;
  matchedFonts: number;
  warnings: string[];
}

const ROLE_ALIASES: Array<{ role: PaletteRole; patterns: RegExp[] }> = [
  {
    role: 'background',
    patterns: [/color-bg\b/, /--bg\b/, /--background\b/, /--canvas\b/, /--color-canvas\b/],
  },
  {
    role: 'surface',
    patterns: [/--color-surface\b/, /--surface\b/, /--card\b/, /--color-card\b/, /--panel\b/],
  },
  {
    role: 'text',
    patterns: [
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
    patterns: [/--color-muted\b/, /--muted\b/, /--text-muted\b/, /--subtle\b/, /--fg-muted\b/],
  },
  {
    role: 'primary',
    patterns: [/^--color-primary$/, /^--primary$/, /^--brand$/, /^--color-brand$/],
  },
  {
    role: 'secondary',
    patterns: [/^--color-secondary$/, /^--secondary$/],
  },
  {
    role: 'accent',
    patterns: [/^--color-accent$/, /^--accent$/, /^--highlight$/],
  },
  {
    role: 'border',
    patterns: [/--color-border\b/, /--border\b/, /--line\b/, /--color-line\b/, /--divider\b/],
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

function matchColorRole(prop: string): PaletteRole | null {
  // Ignore shade ramps and -ink variants
  if (/-\d{2,3}$/.test(prop) || /-ink$/.test(prop)) return null;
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
    return { light, dark, typography, matchedColors: 0, matchedFonts: 0, warnings: ['Paste CSS variables to begin importing.'] };
  }

  // Strip block comments safely
  const cleaned = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');

  const blocks: Array<{ selector: string; body: string }> = [];
  const blockRegex = /([^{}]+)\{([^{}]+)\}/g;
  let bm: RegExpExecArray | null;
  while ((bm = blockRegex.exec(cleaned)) !== null) {
    blocks.push({ selector: bm[1].trim().toLowerCase(), body: bm[2] });
  }

  // If user pasted raw declarations without selectors, treat them as :root light tokens
  if (blocks.length === 0) {
    blocks.push({ selector: ':root', body: cleaned });
  }

  let matchedFonts = 0;

  for (const block of blocks) {
    const isDarkBlock =
      block.selector.includes('dark') &&
      !block.selector.includes('light');
    const target = isDarkBlock ? dark : light;

    for (const { prop, value } of extractDeclarations(block.body)) {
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
          matchedFonts += 1;
        } else {
          warnings.push(`Display font "${value.split(',')[0].trim()}" is not in the built-in catalog.`);
        }
      } else if (/^--font-(body|sans)$/.test(prop)) {
        const matched = matchFontFamily(value);
        if (matched) {
          typography.bodyFont = matched;
          typography.pairingId = 'custom';
          matchedFonts += 1;
        } else {
          warnings.push(`Body font "${value.split(',')[0].trim()}" is not in the built-in catalog.`);
        }
      } else if (/^--font-mono$/.test(prop)) {
        const matched = matchFontFamily(value);
        if (matched) {
          typography.monoFont = matched;
          matchedFonts += 1;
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
    matchedColors,
    matchedFonts,
    warnings,
  };
}
