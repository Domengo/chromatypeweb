import { NextRequest, NextResponse } from 'next/server';
import {
  autoFixContrast,
  getContrastRatio,
  isValidHex,
  normalizeHex,
} from '@/lib/color';
import { createGeminiClient, isAiGeneratorEnabled } from '@/lib/gemini-server';
import {
  AVAILABLE_FONTS,
  DEFAULT_TYPOGRAPHY,
  SCALE_RATIOS,
} from '@/lib/typography';
import type { ColorPalette, DualThemePalette, PaletteRole, TypographyConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

const PALETTE_ROLES: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

const DISPLAY_AND_TEXT_FONTS = AVAILABLE_FONTS.filter((f) => f.category !== 'mono').map(
  (f) => f.family
);
const MONO_FONTS = AVAILABLE_FONTS.filter((f) => f.category === 'mono').map((f) => f.family);
const ALL_FONT_NAMES = new Set(AVAILABLE_FONTS.map((f) => f.family));

const PALETTE_SCHEMA = {
  type: 'object',
  properties: {
    background: { type: 'string', description: '6-digit hex page canvas color' },
    surface: { type: 'string', description: '6-digit hex card/panel surface color' },
    text: { type: 'string', description: '6-digit hex primary text color' },
    muted: { type: 'string', description: '6-digit hex secondary/muted text color' },
    primary: { type: 'string', description: '6-digit hex primary brand/CTA color' },
    secondary: { type: 'string', description: '6-digit hex secondary supporting color' },
    accent: { type: 'string', description: '6-digit hex accent highlight color' },
    border: { type: 'string', description: '6-digit hex hairline border/divider color' },
  },
  required: PALETTE_ROLES,
};

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short 2-4 word design system name' },
    rationale: {
      type: 'string',
      description: 'Concise 1-2 sentence explanation of palette mood and font pairing choice',
    },
    light: PALETTE_SCHEMA,
    dark: PALETTE_SCHEMA,
    typography: {
      type: 'object',
      properties: {
        displayFont: { type: 'string', description: 'Exact font family name from allowed display/body list' },
        bodyFont: { type: 'string', description: 'Exact font family name from allowed display/body list' },
        monoFont: { type: 'string', description: 'Exact font family name from allowed monospace list' },
        baseSize: { type: 'number', description: 'Desktop base body font size in px (14 to 19)' },
        scaleRatio: { type: 'number', description: 'Desktop modular ratio (e.g. 1.2, 1.25, 1.333, 1.414)' },
        minBaseSize: { type: 'number', description: 'Mobile base body font size in px (14 to 17)' },
        minScaleRatio: { type: 'number', description: 'Mobile modular ratio (e.g. 1.125, 1.2, 1.25)' },
        displayWeight: { type: 'number', description: 'Display heading weight: 400, 500, 600, or 700' },
        headingTracking: { type: 'number', description: 'Heading letter-spacing in em (-0.04 to 0.02)' },
        headingLineHeight: { type: 'number', description: 'Heading line-height (1.05 to 1.3)' },
        bodyLineHeight: { type: 'number', description: 'Body line-height (1.45 to 1.75)' },
      },
      required: [
        'displayFont',
        'bodyFont',
        'monoFont',
        'baseSize',
        'scaleRatio',
        'minBaseSize',
        'minScaleRatio',
        'displayWeight',
        'headingTracking',
        'headingLineHeight',
        'bodyLineHeight',
      ],
    },
  },
  required: ['name', 'rationale', 'light', 'dark', 'typography'],
};

function sanitizePalette(raw: unknown, fallback: ColorPalette): ColorPalette {
  const rec = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const out: Partial<ColorPalette> = {};
  for (const role of PALETTE_ROLES) {
    const val = rec[role];
    if (typeof val === 'string' && isValidHex(val)) {
      out[role] = normalizeHex(val);
    } else {
      out[role] = fallback[role];
    }
  }
  const palette = out as ColorPalette;

  // Ensure accessible primary text & muted text readability
  if (getContrastRatio(palette.text, palette.background) < 7.0) {
    palette.text = autoFixContrast(palette.text, palette.background, 7.0);
  }
  if (getContrastRatio(palette.text, palette.surface) < 7.0) {
    palette.text = autoFixContrast(palette.text, palette.surface, 7.0);
  }
  if (getContrastRatio(palette.muted, palette.background) < 4.5) {
    palette.muted = autoFixContrast(palette.muted, palette.background, 4.5);
  }
  if (getContrastRatio(palette.muted, palette.surface) < 4.5) {
    palette.muted = autoFixContrast(palette.muted, palette.surface, 4.5);
  }
  return palette;
}

function snapScaleRatio(value: unknown, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  let closest = SCALE_RATIOS[0].value;
  let bestDiff = Math.abs(num - closest);
  for (const opt of SCALE_RATIOS) {
    const diff = Math.abs(num - opt.value);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = opt.value;
    }
  }
  return closest;
}

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function pickValidFont(raw: unknown, allowed: Set<string>, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (allowed.has(trimmed)) return trimmed;
  const ci = Array.from(allowed).find((name) => name.toLowerCase() === trimmed.toLowerCase());
  return ci ?? fallback;
}

function sanitizeTypography(raw: unknown): TypographyConfig {
  const rec = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const displayFont = pickValidFont(rec.displayFont, ALL_FONT_NAMES, DEFAULT_TYPOGRAPHY.displayFont);
  const bodyFont = pickValidFont(rec.bodyFont, ALL_FONT_NAMES, DEFAULT_TYPOGRAPHY.bodyFont);
  const monoFont = pickValidFont(rec.monoFont, new Set(MONO_FONTS), DEFAULT_TYPOGRAPHY.monoFont);

  const fontMeta = AVAILABLE_FONTS.find((f) => f.family === displayFont);
  const allowedWeights = fontMeta ? fontMeta.weights : [400, 500, 600, 700];
  const reqWeight = Math.round(clampNum(rec.displayWeight, 400, 700, 600) / 100) * 100;
  const displayWeight = allowedWeights.reduce((best, curr) =>
    Math.abs(curr - reqWeight) < Math.abs(best - reqWeight) ? curr : best
  );

  const baseSize = Math.round(clampNum(rec.baseSize, 14, 20, 16));
  const scaleRatio = snapScaleRatio(rec.scaleRatio, 1.25);
  const minBaseSize = Math.round(clampNum(rec.minBaseSize, 13, Math.min(18, baseSize), 15));
  const minScaleRatio = Math.min(scaleRatio, snapScaleRatio(rec.minScaleRatio, 1.125));

  return {
    ...DEFAULT_TYPOGRAPHY,
    pairingId: 'custom',
    displayFont,
    bodyFont,
    monoFont,
    baseSize,
    scaleRatio,
    fluidEnabled: true,
    minBaseSize,
    minScaleRatio,
    minViewportPx: 375,
    maxViewportPx: 1440,
    displayWeight,
    headingTracking: Math.round(clampNum(rec.headingTracking, -0.05, 0.04, -0.02) * 1000) / 1000,
    headingLineHeight: Math.round(clampNum(rec.headingLineHeight, 1.05, 1.35, 1.15) * 100) / 100,
    bodyLineHeight: Math.round(clampNum(rec.bodyLineHeight, 1.4, 1.85, 1.6) * 100) / 100,
  };
}

const FALLBACK_LIGHT: ColorPalette = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  text: '#111827',
  muted: '#4B5563',
  primary: '#1D4ED8',
  secondary: '#0F766E',
  accent: '#C2410C',
  border: '#DCE1E8',
};

const FALLBACK_DARK: ColorPalette = {
  background: '#0D1117',
  surface: '#161B22',
  text: '#F0F6FC',
  muted: '#9CA3AF',
  primary: '#60A5FA',
  secondary: '#2DD4BF',
  accent: '#FB923C',
  border: '#2B333E',
};

export async function POST(req: NextRequest) {
  if (!isAiGeneratorEnabled()) {
    return NextResponse.json(
      {
        error: 'The AI palette generator is disabled in this deployment.',
        disabled: true,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const record = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const rawPrompt = typeof record.prompt === 'string' ? record.prompt.trim() : '';
  const focusMode =
    record.focusMode === 'light' || record.focusMode === 'dark' ? record.focusMode : 'balanced';

  if (rawPrompt.length < 3) {
    return NextResponse.json(
      { error: 'Please describe a mood, brand, or aesthetic (at least 3 characters).' },
      { status: 400 }
    );
  }

  const prompt = rawPrompt.slice(0, 400);

  const systemInstruction = [
    'You are a senior design systems director specializing in harmonious dual-theme color palettes and editorial typography scales.',
    'Generate a cohesive Light theme and Dark theme color system matching the user prompt.',
    'Rules:',
    '- All colors must be valid 6-digit uppercase hex strings (#RRGGBB).',
    '- Light theme uses a calm light background (high luminance) and dark ink text (AAA >= 7:1 contrast).',
    '- Dark theme uses a rich deep neutral background (not pure #000000 unless requested) and crisp light ink text (AAA >= 7:1 contrast).',
    '- Ensure primary, secondary, and accent share deliberate color harmony tailored to the mood.',
    '- Ensure borders are subtle structural hairlines harmonizing with the canvas.',
    '- Choose displayFont and bodyFont strictly from this exact allowed list:',
    DISPLAY_AND_TEXT_FONTS.join(', '),
    '- Choose monoFont strictly from this exact allowed list:',
    MONO_FONTS.join(', '),
    '- Match modular scaleRatio thoughtfully: editorial/luxury tends higher (1.333 or 1.414), dense product UIs tighter (1.2 or 1.25).',
    '- Keep name concise (2-4 words) and rationale crisp (1-2 sentences, plain language, no jargon dumps).',
  ].join('\n');

  const userInput = `Create a dual-theme color palette and matching typography scale for this mood/brand:\n"${prompt}"\nEmphasis: ${focusMode === 'balanced' ? 'Balanced Light & Dark themes' : `Optimize strongly for ${focusMode} mode first, with a harmonious companion theme`}.`;

  try {
    const ai = createGeminiClient();
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userInput,
      system_instruction: systemInstruction,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: 'No design system was returned by the model. Please try rephrasing your prompt.' },
        { status: 502 }
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: 'The model returned malformed JSON. Please try again.' },
        { status: 502 }
      );
    }

    const name =
      typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name.trim().slice(0, 48)
        : 'Generated System';
    const rationale =
      typeof parsed.rationale === 'string' && parsed.rationale.trim()
        ? parsed.rationale.trim().slice(0, 300)
        : 'Harmonious dual-theme palette paired with a matched Google Font modular scale.';

    const themes: DualThemePalette = {
      light: sanitizePalette(parsed.light, FALLBACK_LIGHT),
      dark: sanitizePalette(parsed.dark, FALLBACK_DARK),
    };
    const typography = sanitizeTypography(parsed.typography);

    return NextResponse.json({
      name,
      rationale,
      themes,
      typography,
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 500;
    const message = err instanceof Error ? err.message : 'Failed to generate design system.';

    if (status === 400 || status === 403 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
      return NextResponse.json(
        { error: 'API key error. Please check GEMINI_API_KEY in Settings > Secrets.' },
        { status: status === 403 ? 403 : 400 }
      );
    }
    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      return NextResponse.json(
        { error: 'Rate limit reached. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: 'Unable to generate palette right now. Please try again.' },
      { status: 502 }
    );
  }
}
