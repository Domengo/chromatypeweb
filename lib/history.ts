import { getContrastRatio } from './color';
import { normalizeTypographyConfig } from './typography';
import {
  PALETTE_ROLE_META,
  type DualThemePalette,
  type HistoryEntry,
  type HistorySource,
  type PaletteRole,
  type ThemeMode,
  type TypographyConfig,
} from './types';

export const MAX_HISTORY_ENTRIES = 25;

export const HISTORY_SOURCE_LABELS: Record<HistorySource, string> = {
  ai: 'AI',
  harmony: 'Harmony',
  preset: 'Preset',
  import: 'Import',
  pairing: 'Pairing',
  manual: 'Saved',
};

const ROLE_ORDER: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

function cloneThemes(themes: DualThemePalette): DualThemePalette {
  return {
    light: { ...themes.light },
    dark: { ...themes.dark },
  };
}

/**
 * Deterministic fingerprint used to avoid consecutive duplicate history entries.
 */
export function computeConfigFingerprint(
  themes: DualThemePalette,
  typography: TypographyConfig
): string {
  const light = ROLE_ORDER.map((r) => themes.light[r]).join(',');
  const dark = ROLE_ORDER.map((r) => themes.dark[r]).join(',');
  const type = [
    typography.displayFont,
    typography.bodyFont,
    typography.monoFont,
    typography.baseSize,
    typography.scaleRatio,
    typography.fluidEnabled ? 1 : 0,
    typography.minBaseSize,
    typography.minScaleRatio,
    typography.displayWeight,
    typography.headingTracking,
    typography.headingLineHeight,
    typography.bodyLineHeight,
  ].join(',');
  return `${light}|${dark}|${type}`;
}

/**
 * Inserts a new snapshot at the front of history, deduplicating against the top entry
 * (unless explicitly saved as manual with a fresh note/name), and preserving pinned items
 * when enforcing the max entry cap.
 */
export function pushHistoryEntry(
  entries: HistoryEntry[],
  input: {
    name: string;
    source: HistorySource;
    themes: DualThemePalette;
    typography: TypographyConfig;
    note?: string;
    id?: string;
    createdAt?: string;
  }
): HistoryEntry[] {
  const safeThemes = cloneThemes(input.themes);
  const safeTypography = normalizeTypographyConfig(input.typography);
  const nextFp = computeConfigFingerprint(safeThemes, safeTypography);

  if (entries.length > 0 && input.source !== 'manual') {
    const topFp = computeConfigFingerprint(entries[0].themes, entries[0].typography);
    if (topFp === nextFp) {
      return entries;
    }
  }

  const entry: HistoryEntry = {
    id: input.id ?? `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim() || 'Untitled Snapshot',
    source: input.source,
    createdAt: input.createdAt ?? new Date().toISOString(),
    pinned: input.source === 'manual' ? false : undefined,
    note: input.note?.trim() || undefined,
    themes: safeThemes,
    typography: safeTypography,
  };

  const combined = [entry, ...entries];
  if (combined.length <= MAX_HISTORY_ENTRIES) {
    return combined;
  }

  // Keep pinned entries while trimming oldest unpinned snapshots first
  const result: HistoryEntry[] = [];
  let unpinnedKept = 0;
  const pinnedCount = combined.filter((e) => e.pinned).length;
  const maxUnpinned = Math.max(1, MAX_HISTORY_ENTRIES - pinnedCount);

  for (const item of combined) {
    if (item.pinned) {
      result.push(item);
    } else if (unpinnedKept < maxUnpinned) {
      result.push(item);
      unpinnedKept += 1;
    }
  }
  return result;
}

export function togglePinHistoryEntry(entries: HistoryEntry[], id: string): HistoryEntry[] {
  return entries.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e));
}

export function deleteHistoryEntry(entries: HistoryEntry[], id: string): HistoryEntry[] {
  return entries.filter((e) => e.id !== id);
}

export function sanitizeStoredHistory(raw: unknown): HistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const validSources = new Set<HistorySource>([
    'preset',
    'harmony',
    'ai',
    'import',
    'pairing',
    'manual',
  ]);
  const out: HistoryEntry[] = [];

  for (const item of raw) {
    if (typeof item !== 'object' || item === null) continue;
    const rec = item as Partial<HistoryEntry>;
    if (typeof rec.id !== 'string' || typeof rec.name !== 'string') continue;
    if (!rec.themes?.light || !rec.themes?.dark || !rec.typography) continue;
    const source: HistorySource =
      rec.source && validSources.has(rec.source) ? rec.source : 'manual';
    out.push({
      id: rec.id,
      name: rec.name.slice(0, 64),
      source,
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
      pinned: Boolean(rec.pinned),
      note: typeof rec.note === 'string' ? rec.note.slice(0, 200) : undefined,
      themes: cloneThemes(rec.themes),
      typography: normalizeTypographyConfig(rec.typography),
    });
    if (out.length >= MAX_HISTORY_ENTRIES) break;
  }

  return out;
}

export interface ColorDiffRow {
  role: PaletteRole;
  label: string;
  hexA: string;
  hexB: string;
  changed: boolean;
}

export interface TypographyDiffRow {
  key: string;
  label: string;
  valueA: string;
  valueB: string;
  changed: boolean;
}

export interface ConfigComparison {
  colorDiffs: Record<ThemeMode, ColorDiffRow[]>;
  changedColorsCount: Record<ThemeMode, number>;
  textBgRatioA: Record<ThemeMode, number>;
  textBgRatioB: Record<ThemeMode, number>;
  typographyDiffs: TypographyDiffRow[];
  changedTypographyCount: number;
}

export function compareConfigurations(
  a: { themes: DualThemePalette; typography: TypographyConfig },
  b: { themes: DualThemePalette; typography: TypographyConfig }
): ConfigComparison {
  const buildColorDiff = (mode: ThemeMode): ColorDiffRow[] =>
    ROLE_ORDER.map((role) => {
      const hexA = a.themes[mode][role];
      const hexB = b.themes[mode][role];
      return {
        role,
        label: PALETTE_ROLE_META[role].label,
        hexA,
        hexB,
        changed: hexA.toUpperCase() !== hexB.toUpperCase(),
      };
    });

  const lightDiff = buildColorDiff('light');
  const darkDiff = buildColorDiff('dark');

  const typographyDiffs: TypographyDiffRow[] = [
    {
      key: 'displayFont',
      label: 'Display Font',
      valueA: a.typography.displayFont,
      valueB: b.typography.displayFont,
      changed: a.typography.displayFont !== b.typography.displayFont,
    },
    {
      key: 'bodyFont',
      label: 'Body Font',
      valueA: a.typography.bodyFont,
      valueB: b.typography.bodyFont,
      changed: a.typography.bodyFont !== b.typography.bodyFont,
    },
    {
      key: 'monoFont',
      label: 'Mono Font',
      valueA: a.typography.monoFont,
      valueB: b.typography.monoFont,
      changed: a.typography.monoFont !== b.typography.monoFont,
    },
    {
      key: 'scale',
      label: 'Scale',
      valueA: `${a.typography.baseSize}px · ${a.typography.scaleRatio}×`,
      valueB: `${b.typography.baseSize}px · ${b.typography.scaleRatio}×`,
      changed:
        a.typography.baseSize !== b.typography.baseSize ||
        a.typography.scaleRatio !== b.typography.scaleRatio,
    },
    {
      key: 'fluid',
      label: 'Fluid clamp()',
      valueA: a.typography.fluidEnabled
        ? `${a.typography.minBaseSize}px / ${a.typography.minScaleRatio}×`
        : 'Static rem',
      valueB: b.typography.fluidEnabled
        ? `${b.typography.minBaseSize}px / ${b.typography.minScaleRatio}×`
        : 'Static rem',
      changed:
        a.typography.fluidEnabled !== b.typography.fluidEnabled ||
        (a.typography.fluidEnabled &&
          (a.typography.minBaseSize !== b.typography.minBaseSize ||
            a.typography.minScaleRatio !== b.typography.minScaleRatio)),
    },
    {
      key: 'displayWeight',
      label: 'Display Weight',
      valueA: String(a.typography.displayWeight),
      valueB: String(b.typography.displayWeight),
      changed: a.typography.displayWeight !== b.typography.displayWeight,
    },
    {
      key: 'tracking',
      label: 'Tracking',
      valueA: `${a.typography.headingTracking.toFixed(3)}em`,
      valueB: `${b.typography.headingTracking.toFixed(3)}em`,
      changed: a.typography.headingTracking !== b.typography.headingTracking,
    },
  ];

  return {
    colorDiffs: { light: lightDiff, dark: darkDiff },
    changedColorsCount: {
      light: lightDiff.filter((r) => r.changed).length,
      dark: darkDiff.filter((r) => r.changed).length,
    },
    textBgRatioA: {
      light: getContrastRatio(a.themes.light.text, a.themes.light.background),
      dark: getContrastRatio(a.themes.dark.text, a.themes.dark.background),
    },
    textBgRatioB: {
      light: getContrastRatio(b.themes.light.text, b.themes.light.background),
      dark: getContrastRatio(b.themes.dark.text, b.themes.dark.background),
    },
    typographyDiffs,
    changedTypographyCount: typographyDiffs.filter((r) => r.changed).length,
  };
}

export function formatRelativeTime(isoString: string, nowMs = Date.now()): string {
  const then = Date.parse(isoString);
  if (!Number.isFinite(then)) return '';
  const diffSec = Math.max(0, Math.floor((nowMs - then) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(then).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
