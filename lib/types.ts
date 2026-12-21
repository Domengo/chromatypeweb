export type PaletteRole =
  | 'background'
  | 'surface'
  | 'text'
  | 'muted'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'border';

export type ColorPalette = Record<PaletteRole, string>;

export interface PalettePreset {
  id: string;
  name: string;
  description: string;
  mode: 'light' | 'dark';
  colors: ColorPalette;
}

export type HarmonyMode =
  | 'complementary'
  | 'analogous'
  | 'triadic'
  | 'split'
  | 'monochromatic';

export type ColorBlindMode = 'normal' | 'deuteranopia' | 'protanopia' | 'tritanopia';

export type StudioView = 'preview' | 'contrast' | 'scale' | 'saved';

export type ExportFormat = 'css' | 'tailwind' | 'json';

export type FontCategory = 'serif' | 'sans' | 'mono';

export interface FontOption {
  family: string;
  category: FontCategory;
  weights: number[];
  fallback: string;
}

export interface FontPairing {
  id: string;
  name: string;
  character: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  displayWeight: number;
  headingTracking: number;
  bodyLineHeight: number;
}

export interface ScaleRatioOption {
  value: number;
  label: string;
  name: string;
}

export interface TypographyConfig {
  pairingId: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  baseSize: number; // px, 14–20
  scaleRatio: number; // e.g. 1.25
  displayWeight: number; // 400..700
  bodyLineHeight: number; // 1.4..1.85
  headingLineHeight: number; // 1.05..1.35
  headingTracking: number; // em, -0.05..0.04
  specimenText: string;
}

export type ScaleStepKey =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body'
  | 'small'
  | 'caption';

export interface TypeScaleStep {
  key: ScaleStepKey;
  label: string;
  exponent: number;
  px: number;
  rem: number;
  lineHeight: number;
  letterSpacing: string;
  weight: number;
  fontFamily: string;
  role: 'display' | 'body';
}

export type ContrastGrade = 'AAA' | 'AA' | 'AA Large' | 'Fail';

export interface ContrastEvaluation {
  ratio: number;
  aaNormal: boolean;
  aaaNormal: boolean;
  aaLarge: boolean;
  aaaLarge: boolean;
  grade: ContrastGrade;
}

export interface ContrastAuditPair {
  id: string;
  label: string;
  usage: string;
  fgRole: PaletteRole | 'onPrimary' | 'onSecondary' | 'onAccent';
  bgRole: PaletteRole;
  fgHex: string;
  bgHex: string;
  isLargeOrUi: boolean;
  requiredAA: number;
  requiredAAA: number;
  evaluation: ContrastEvaluation;
  fixTarget: PaletteRole | null; // which palette token to adjust when clicking auto-fix
}

export interface SavedSystem {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  mode: 'light' | 'dark';
  colors: ColorPalette;
  typography: TypographyConfig;
}

export const PALETTE_ROLE_META: Record<
  PaletteRole,
  { label: string; cssVar: string; hint: string }
> = {
  background: {
    label: 'Background',
    cssVar: '--color-bg',
    hint: 'Page canvas & backdrop',
  },
  surface: {
    label: 'Surface',
    cssVar: '--color-surface',
    hint: 'Cards, panels, inputs',
  },
  text: {
    label: 'Text',
    cssVar: '--color-text',
    hint: 'Headings & body copy',
  },
  muted: {
    label: 'Muted Text',
    cssVar: '--color-muted',
    hint: 'Captions, labels, metadata',
  },
  primary: {
    label: 'Primary',
    cssVar: '--color-primary',
    hint: 'Main CTAs & active states',
  },
  secondary: {
    label: 'Secondary',
    cssVar: '--color-secondary',
    hint: 'Supporting actions & charts',
  },
  accent: {
    label: 'Accent',
    cssVar: '--color-accent',
    hint: 'Highlights & callouts',
  },
  border: {
    label: 'Border',
    cssVar: '--color-border',
    hint: 'Hairlines & dividers',
  },
};
