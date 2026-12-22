import test from 'node:test';
import assert from 'node:assert/strict';
import {
  autoFixContrast,
  bestInkOn,
  evaluateContrast,
  generateHarmonyPalette,
  generateShadeScale,
  getContrastRatio,
  getRelativeLuminance,
  isValidHex,
  normalizeHex,
  simulateColorBlindness,
} from './color';
import {
  buildGoogleFontsUrl,
  computeFluidClamp,
  computeTypeScale,
  DEFAULT_TYPOGRAPHY,
  interpolateStepPx,
} from './typography';
import {
  buildAuditPairs,
  buildCssVariables,
  buildJsonTokens,
  buildTailwindTheme,
} from './export';
import { getPresetDualThemes, PALETTE_PRESETS } from './presets';
import { decodeSystemFromHash, encodeSystemToHash } from './share';
import { parseCssTokens } from './import-css';

test('hex validation and normalization handle 3-digit and 6-digit hex', () => {
  assert.equal(isValidHex('#fff'), true);
  assert.equal(isValidHex('1D4ED8'), true);
  assert.equal(isValidHex('#zzzzzz'), false);
  assert.equal(isValidHex('#12345'), false);
  assert.equal(normalizeHex('abc'), '#AABBCC');
  assert.equal(normalizeHex('#1d4ed8'), '#1D4ED8');
});

test('WCAG luminance and contrast ratio match known reference values', () => {
  assert.equal(getRelativeLuminance('#FFFFFF'), 1);
  assert.equal(getRelativeLuminance('#000000'), 0);
  assert.equal(getContrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(getContrastRatio('#FFFFFF', '#FFFFFF'), 1);

  const grayRatio = getContrastRatio('#767676', '#FFFFFF');
  assert.ok(grayRatio >= 4.5 && grayRatio <= 4.6, `Expected ~4.54, got ${grayRatio}`);
});

test('evaluateContrast maps thresholds to AAA, AA, AA Large, and Fail accurately', () => {
  assert.equal(evaluateContrast(7.0).grade, 'AAA');
  assert.equal(evaluateContrast(4.5).grade, 'AA');
  assert.equal(evaluateContrast(4.49).grade, 'AA Large');
  assert.equal(evaluateContrast(3.0).grade, 'AA Large');
  assert.equal(evaluateContrast(2.99).grade, 'Fail');
});

test('bestInkOn chooses higher contrast ink for dark and light surfaces', () => {
  assert.equal(bestInkOn('#1D4ED8'), '#FFFFFF');
  assert.equal(bestInkOn('#FDE047'), '#111315');
});

test('autoFixContrast pushes failing foreground color to meet AA and AAA targets', () => {
  const fixedAA = autoFixContrast('#A3A3A3', '#FFFFFF', 4.5);
  assert.ok(getContrastRatio(fixedAA, '#FFFFFF') >= 4.5);

  const fixedAAA = autoFixContrast('#6B7280', '#FFFFFF', 7.0);
  assert.ok(getContrastRatio(fixedAAA, '#FFFFFF') >= 7.0);

  const fixedOnDark = autoFixContrast('#334155', '#0E1116', 4.5);
  assert.ok(getContrastRatio(fixedOnDark, '#0E1116') >= 4.5);
});

test('generateShadeScale produces 10 ordered tonal steps from 50 to 900', () => {
  const shades = generateShadeScale('#1D4ED8');
  assert.equal(shades.length, 10);
  assert.equal(shades[0].step, 50);
  assert.equal(shades[9].step, 900);
  assert.ok(getRelativeLuminance(shades[0].hex) > getRelativeLuminance(shades[9].hex));
});

test('generateHarmonyPalette respects locked roles', () => {
  const base = PALETTE_PRESETS[0].colors;
  const generated = generateHarmonyPalette('#0B4F6C', 'triadic', false, { primary: true }, base);
  assert.equal(generated.primary, base.primary);
  assert.equal(isValidHex(generated.secondary), true);
  assert.equal(isValidHex(generated.accent), true);
});

test('colorblindness simulation keeps valid hex and leaves normal unchanged', () => {
  assert.equal(simulateColorBlindness('#1D4ED8', 'normal'), '#1D4ED8');
  assert.equal(isValidHex(simulateColorBlindness('#1D4ED8', 'deuteranopia')), true);
  assert.equal(isValidHex(simulateColorBlindness('#B91C1C', 'protanopia')), true);
  assert.equal(isValidHex(simulateColorBlindness('#1E4D36', 'tritanopia')), true);
});

test('computeTypeScale follows modular ratio and emits valid fluid clamp() expressions', () => {
  const scale = computeTypeScale({
    ...DEFAULT_TYPOGRAPHY,
    baseSize: 16,
    scaleRatio: 1.25,
    fluidEnabled: true,
    minBaseSize: 15,
    minScaleRatio: 1.15,
    minViewportPx: 375,
    maxViewportPx: 1440,
  });
  const body = scale.find((s) => s.key === 'body')!;
  const display = scale.find((s) => s.key === 'display')!;

  assert.equal(body.px, 16);
  assert.equal(body.rem, 1);
  assert.match(display.clampCss, /^clamp\([\d.]+rem, -?[\d.]+rem \+ [\d.]+vw, [\d.]+rem\)$/);

  const mobilePx = interpolateStepPx(display, 'mobile', DEFAULT_TYPOGRAPHY);
  const tabletPx = interpolateStepPx(display, 'tablet', DEFAULT_TYPOGRAPHY);
  const desktopPx = interpolateStepPx(display, 'desktop', DEFAULT_TYPOGRAPHY);
  assert.ok(mobilePx < tabletPx && tabletPx < desktopPx);

  assert.equal(computeFluidClamp(16, 16, 375, 1440), '1rem');
});

test('buildGoogleFontsUrl encodes multi-word fonts without duplicates', () => {
  const url = buildGoogleFontsUrl('Plus Jakarta Sans', 'Plus Jakarta Sans', 'IBM Plex Mono');
  assert.match(url, /family=Plus\+Jakarta\+Sans/);
  assert.match(url, /family=IBM\+Plex\+Mono/);
  assert.equal((url.match(/Plus\+Jakarta\+Sans/g) || []).length, 1);
});

test('all curated presets pass text/bg AAA contrast in both light and dark dual themes', () => {
  for (const preset of PALETTE_PRESETS) {
    const dual = getPresetDualThemes(preset);
    const lightRatio = getContrastRatio(dual.light.text, dual.light.background);
    const darkRatio = getContrastRatio(dual.dark.text, dual.dark.background);
    assert.ok(lightRatio >= 7.0, `${preset.name} light text/bg >= 7.0, got ${lightRatio}`);
    assert.ok(darkRatio >= 7.0, `${preset.name} dark text/bg >= 7.0, got ${darkRatio}`);
    assert.equal(buildAuditPairs(dual.light).length, 11);
    assert.equal(buildAuditPairs(dual.dark).length, 11);
  }
});

test('exporters emit valid dual-theme CSS variables, fluid clamp(), Tailwind v4 @theme, and JSON', () => {
  const dual = getPresetDualThemes(PALETTE_PRESETS[0]);
  const css = buildCssVariables(dual.light, DEFAULT_TYPOGRAPHY, {
    systemName: 'Alpine Blueprint',
    includeShades: true,
    includeOppositeTheme: true,
    themes: dual,
  });
  assert.match(css, /:root \{/);
  assert.match(css, /--color-primary: #1D4ED8;/);
  assert.match(css, /--text-display: clamp\(/);
  assert.match(css, /\[data-theme="dark"\]/);
  assert.match(css, /--color-primary: #60A5FA;/);

  const tw = buildTailwindTheme(dual.light, DEFAULT_TYPOGRAPHY, true);
  assert.match(tw, /@theme \{/);
  assert.match(tw, /--text-display: clamp\(/);

  const json = buildJsonTokens(dual.light, DEFAULT_TYPOGRAPHY, 'Alpine Blueprint', dual);
  const parsed = JSON.parse(json);
  assert.equal(parsed.themes.light.primary.value, '#1D4ED8');
  assert.equal(parsed.themes.dark.primary.value, '#60A5FA');
});

test('shareable URL hash encodes and decodes dual-theme systems safely', () => {
  const dual = getPresetDualThemes(PALETTE_PRESETS[1]);
  const hash = encodeSystemToHash('Botanical Custom', dual, DEFAULT_TYPOGRAPHY);
  assert.ok(hash.startsWith('#s='));

  const decoded = decodeSystemFromHash(hash);
  assert.ok(decoded !== null);
  assert.equal(decoded.systemName, 'Botanical Custom');
  assert.equal(decoded.themes.light.primary, dual.light.primary);
  assert.equal(decoded.themes.dark.primary, dual.dark.primary);
  assert.equal(decoded.typography.fluidEnabled, DEFAULT_TYPOGRAPHY.fluidEnabled);

  assert.equal(decodeSystemFromHash('#s=invalid!!!'), null);
  assert.equal(decodeSystemFromHash(''), null);
});

test('parseCssTokens extracts :root light, [data-theme="dark"], and fonts accurately', () => {
  const css = `
    :root {
      --color-bg: #F8FAFC;
      --color-surface: #FFFFFF;
      --color-primary: #0F766E;
      --color-primary-500: #14B8A6;
      --font-display: "Fraunces", Georgia, serif;
      --font-body: "DM Sans", sans-serif;
    }
    [data-theme="dark"] {
      --color-bg: #0B1120;
      --color-primary: #2DD4BF;
    }
  `;
  const parsed = parseCssTokens(css);
  assert.equal(parsed.light.background, '#F8FAFC');
  assert.equal(parsed.light.primary, '#0F766E'); // ignores -500 shade
  assert.equal(parsed.dark.background, '#0B1120');
  assert.equal(parsed.dark.primary, '#2DD4BF');
  assert.equal(parsed.typography.displayFont, 'Fraunces');
  assert.equal(parsed.typography.bodyFont, 'DM Sans');
  assert.equal(parsed.matchedColors, 5);
  assert.equal(parsed.matchedFonts, 2);

  const empty = parseCssTokens('');
  assert.equal(empty.matchedColors, 0);
  assert.ok(empty.warnings.length > 0);
});
