import { deriveInvertedVariant } from './color';
import type { DualThemePalette, PalettePreset, SavedSystem } from './types';
import { DEFAULT_TYPOGRAPHY, FONT_PAIRINGS } from './typography';

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: 'alpine-blueprint',
    name: 'Alpine Blueprint',
    description: 'Clean drafting neutrals with crisp cobalt and deep teal',
    mode: 'light',
    colors: {
      background: '#F5F6F8',
      surface: '#FFFFFF',
      text: '#14181F',
      muted: '#525B6A',
      primary: '#1D4ED8',
      secondary: '#0F766E',
      accent: '#B45309',
      border: '#DCE1E8',
    },
    darkColors: {
      background: '#0D1117',
      surface: '#161B23',
      text: '#F0F4F8',
      muted: '#9AA4B2',
      primary: '#60A5FA',
      secondary: '#2DD4BF',
      accent: '#F59E0B',
      border: '#2B3340',
    },
  },
  {
    id: 'botanical-press',
    name: 'Botanical Press',
    description: 'Soft paper canvas with deep spruce and earthy sienna',
    mode: 'light',
    colors: {
      background: '#F4F6F3',
      surface: '#FFFFFF',
      text: '#15201A',
      muted: '#4B5B51',
      primary: '#1E4D36',
      secondary: '#3F6251',
      accent: '#9A3F23',
      border: '#D8DFD5',
    },
    darkColors: {
      background: '#0E1411',
      surface: '#161F1A',
      text: '#EEF3EF',
      muted: '#9EB0A3',
      primary: '#52C088',
      secondary: '#86B89A',
      accent: '#F29A74',
      border: '#2B3931',
    },
  },
  {
    id: 'gallery-monograph',
    name: 'Gallery Monograph',
    description: 'Achromatic stone neutrals punctuated by vermilion red',
    mode: 'light',
    colors: {
      background: '#F4F4F2',
      surface: '#FFFFFF',
      text: '#18181B',
      muted: '#52525B',
      primary: '#27272A',
      secondary: '#4B5563',
      accent: '#B91C1C',
      border: '#E0E0DC',
    },
    darkColors: {
      background: '#111112',
      surface: '#1A1A1D',
      text: '#F4F4F5',
      muted: '#A1A1AA',
      primary: '#E4E4E7',
      secondary: '#A1A1AA',
      accent: '#F87171',
      border: '#2E2E33',
    },
  },
  {
    id: 'nordic-harbor',
    name: 'Nordic Harbor',
    description: 'Cool slate mist paired with maritime fjord blue',
    mode: 'light',
    colors: {
      background: '#F2F5F7',
      surface: '#FFFFFF',
      text: '#0F1E2B',
      muted: '#445869',
      primary: '#0B4F6C',
      secondary: '#35607A',
      accent: '#C2410C',
      border: '#D3DCE3',
    },
    darkColors: {
      background: '#0C1319',
      surface: '#141E27',
      text: '#EDF3F7',
      muted: '#96AAB9',
      primary: '#58B4DC',
      secondary: '#7FA8C2',
      accent: '#FB923C',
      border: '#273542',
    },
  },
  {
    id: 'nocturne-studio',
    name: 'Nocturne Studio',
    description: 'Deep slate dark mode with legible sky and muted gold',
    mode: 'dark',
    colors: {
      background: '#0E1116',
      surface: '#161B22',
      text: '#F0F4F8',
      muted: '#9AA5B4',
      primary: '#60A5FA',
      secondary: '#7DD3C0',
      accent: '#EAB308',
      border: '#2B3442',
    },
    lightColors: {
      background: '#F4F6F9',
      surface: '#FFFFFF',
      text: '#111827',
      muted: '#4B5563',
      primary: '#1D4ED8',
      secondary: '#0F766E',
      accent: '#A16207',
      border: '#D8DEE6',
    },
  },
  {
    id: 'obsidian-editorial',
    name: 'Obsidian Editorial',
    description: 'Low-glare charcoal surface with crisp emerald and coral',
    mode: 'dark',
    colors: {
      background: '#111214',
      surface: '#1A1C20',
      text: '#F4F4F5',
      muted: '#A1A1AA',
      primary: '#34D399',
      secondary: '#94A3B8',
      accent: '#FB7185',
      border: '#2D3138',
    },
    lightColors: {
      background: '#F5F6F7',
      surface: '#FFFFFF',
      text: '#141518',
      muted: '#52525B',
      primary: '#047857',
      secondary: '#475569',
      accent: '#BE123C',
      border: '#DCE0E5',
    },
  },
];

export function getPresetDualThemes(preset: PalettePreset): DualThemePalette {
  if (preset.mode === 'light') {
    return {
      light: { ...preset.colors },
      dark: preset.darkColors
        ? { ...preset.darkColors }
        : deriveInvertedVariant(preset.colors, 'dark'),
    };
  }
  return {
    light: preset.lightColors
      ? { ...preset.lightColors }
      : deriveInvertedVariant(preset.colors, 'light'),
    dark: { ...preset.colors },
  };
}

export const INITIAL_SAVED_SYSTEMS: SavedSystem[] = [
  {
    id: 'saved-alpine-editorial',
    name: 'Architectural Magazine',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    mode: 'light',
    colors: { ...PALETTE_PRESETS[0].colors },
    themes: getPresetDualThemes(PALETTE_PRESETS[0]),
    typography: { ...DEFAULT_TYPOGRAPHY },
  },
  {
    id: 'saved-nocturne-docs',
    name: 'Developer Docs Dark',
    createdAt: '2026-12-14T15:30:00.000Z',
    updatedAt: '2026-12-14T15:30:00.000Z',
    mode: 'dark',
    colors: { ...PALETTE_PRESETS[4].colors },
    themes: getPresetDualThemes(PALETTE_PRESETS[4]),
    typography: {
      ...DEFAULT_TYPOGRAPHY,
      pairingId: FONT_PAIRINGS[1].id,
      displayFont: FONT_PAIRINGS[1].displayFont,
      bodyFont: FONT_PAIRINGS[1].bodyFont,
      monoFont: FONT_PAIRINGS[1].monoFont,
      displayWeight: FONT_PAIRINGS[1].displayWeight,
      headingTracking: FONT_PAIRINGS[1].headingTracking,
      bodyLineHeight: FONT_PAIRINGS[1].bodyLineHeight,
      scaleRatio: 1.2,
    },
  },
];
