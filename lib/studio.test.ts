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
import { buildGoogleFontsUrl, computeTypeScale, DEFAULT_TYPOGRAPHY } from './typography';
import {
  buildAuditPairs,
  buildCssVariables,
  buildJsonTokens,
  buildTailwindTheme,
} from './export';
import { PALETTE_PRESETS } from './presets';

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

  // Known classic mid-gray ratio check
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
  assert.ok(
    getContrastRatio(fixedAA, '#FFFFFF') >= 4.5,
    `Fixed AA ratio should be >= 4.5, got ${getContrastRatio(fixedAA, '#FFFFFF')}`
  );

  const fixedAAA = autoFixContrast('#6B7280', '#FFFFFF', 7.0);
  assert.ok(
    getContrastRatio(fixedAAA, '#FFFFFF') >= 7.0,
    `Fixed AAA ratio should be >= 7.0, got ${getContrastRatio(fixedAAA, '#FFFFFF')}`
  );

  const fixedOnDark = autoFixContrast('#334155', '#0E1116', 4.5);
  assert.ok(
    getContrastRatio(fixedOnDark, '#0E1116') >= 4.5,
    `Fixed dark-mode ratio should be >= 4.5, got ${getContrastRatio(fixedOnDark, '#0E1116')}`
  );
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

test('computeTypeScale follows modular ratio accurately', () => {
  const scale = computeTypeScale({
    ...DEFAULT_TYPOGRAPHY,
    baseSize: 16,
    scaleRatio: 1.25,
  });
  const body = scale.find((s) => s.key === 'body');
  const h3 = scale.find((s) => s.key === 'h3');
  const h2 = scale.find((s) => s.key === 'h2');

  assert.equal(body?.px, 16);
  assert.equal(body?.rem, 1);
  assert.equal(h3?.px, 20);
  assert.equal(h2?.px, 25);
});

test('buildGoogleFontsUrl encodes multi-word fonts without duplicates', () => {
  const url = buildGoogleFontsUrl('Plus Jakarta Sans', 'Plus Jakarta Sans', 'IBM Plex Mono');
  assert.match(url, /family=Plus\+Jakarta\+Sans/);
  assert.match(url, /family=IBM\+Plex\+Mono/);
  assert.equal((url.match(/Plus\+Jakarta\+Sans/g) || []).length, 1);
});

test('all curated presets pass body text / background AA contrast', () => {
  for (const preset of PALETTE_PRESETS) {
    const ratio = getContrastRatio(preset.colors.text, preset.colors.background);
    assert.ok(ratio >= 7.0, `${preset.name} text/bg should be >= 7.0, got ${ratio}`);
    const pairs = buildAuditPairs(preset.colors);
    assert.equal(pairs.length, 11);
  }
});

test('exporters emit valid CSS variables, Tailwind v4 @theme, and parseable JSON', () => {
  const palette = PALETTE_PRESETS[0].colors;
  const css = buildCssVariables(palette, DEFAULT_TYPOGRAPHY, {
    systemName: 'Alpine Blueprint',
    includeShades: true,
    includeOppositeTheme: true,
  });
  assert.match(css, /:root \{/);
  assert.match(css, /--color-primary: #1D4ED8;/);
  assert.match(css, /--color-primary-500:/);
  assert.match(css, /--text-h1:/);
  assert.match(css, /\[data-theme="dark"\]/);

  const tw = buildTailwindTheme(palette, DEFAULT_TYPOGRAPHY, true);
  assert.match(tw, /@theme \{/);
  assert.match(tw, /--font-display:/);

  const json = buildJsonTokens(palette, DEFAULT_TYPOGRAPHY, 'Alpine Blueprint');
  const parsed = JSON.parse(json);
  assert.equal(parsed.color.primary.value, '#1D4ED8');
  assert.equal(parsed.typography.scale.body.pixelSize, 16);
});
