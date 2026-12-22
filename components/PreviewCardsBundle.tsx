'use client';

import { useMemo, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Search,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react';
import { bestInkOn, simulatePalette } from '@/lib/color';
import {
  computeTypeScale,
  getFontCssStack,
  interpolateStepPx,
} from '@/lib/typography';
import type {
  ColorBlindMode,
  ColorPalette,
  PaletteRole,
  PreviewViewport,
  TypographyConfig,
} from '@/lib/types';

interface PreviewCardsBundleProps {
  rawPalette: ColorPalette;
  typography: TypographyConfig;
  cvdMode: ColorBlindMode;
  viewport: PreviewViewport;
  compact?: boolean;
  label?: string;
  onCopyHex: (hex: string, label?: string) => void;
}

const CHART_MONTHS = [
  { label: 'Jul', value: 28, primary: true },
  { label: 'Aug', value: 34, primary: true },
  { label: 'Sep', value: 31, primary: false },
  { label: 'Oct', value: 42, primary: true },
  { label: 'Nov', value: 39, primary: false },
  { label: 'Dec', value: 48, primary: true },
];

const FINISH_OPTIONS = [
  { id: 'raw-aluminum', label: 'Brushed Silver' },
  { id: 'slate-wool', label: 'Slate Wool' },
  { id: 'warm-stone', label: 'Warm Stone' },
];

interface LedgerRow {
  id: string;
  client: string;
  scope: string;
  status: 'Active' | 'Review' | 'Pending';
  amount: number;
  updated: string;
}

const LEDGER_ROWS: LedgerRow[] = [
  { id: 'inv-1', client: 'Helvetia Press', scope: 'Brand typography system', status: 'Active', amount: 14200, updated: '2h ago' },
  { id: 'inv-2', client: 'Nordic Mobility', scope: 'Dual-theme UI tokens', status: 'Review', amount: 9800, updated: 'Yesterday' },
  { id: 'inv-3', client: 'Koto Ceramics', scope: 'Storefront redesign', status: 'Active', amount: 18500, updated: 'Dec 18' },
  { id: 'inv-4', client: 'Meridian Labs', scope: 'Accessibility audit', status: 'Pending', amount: 6400, updated: 'Dec 14' },
];

const SWATCH_ROLES: Array<{ role: PaletteRole; label: string }> = [
  { role: 'background', label: 'Background' },
  { role: 'surface', label: 'Surface' },
  { role: 'text', label: 'Text' },
  { role: 'muted', label: 'Muted' },
  { role: 'primary', label: 'Primary' },
  { role: 'secondary', label: 'Secondary' },
  { role: 'accent', label: 'Accent' },
  { role: 'border', label: 'Border' },
];

export default function PreviewCardsBundle({
  rawPalette,
  typography,
  cvdMode,
  viewport,
  compact = false,
  label,
  onCopyHex,
}: PreviewCardsBundleProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const [bagCount, setBagCount] = useState(0);
  const [selectedFinish, setSelectedFinish] = useState('raw-aluminum');
  const [activeMonth, setActiveMonth] = useState(5);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [tableQuery, setTableQuery] = useState('');
  const [sortBy, setSortBy] = useState<'client' | 'amount'>('amount');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [heroImgError, setHeroImgError] = useState(false);
  const [prodImgError, setProdImgError] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);

  const p = simulatePalette(rawPalette, cvdMode);
  const onPrimary = bestInkOn(p.primary);
  const onSecondary = bestInkOn(p.secondary);
  const onAccent = bestInkOn(p.accent);

  const scale = computeTypeScale(typography);
  const getStep = (key: string) => scale.find((s) => s.key === key)!;
  const displayStep = getStep('display');
  const h1Step = getStep('h1');
  const h2Step = getStep('h2');
  const h3Step = getStep('h3');
  const bodyStep = getStep('body');
  const smallStep = getStep('small');
  const captionStep = getStep('caption');

  const sizePx = (step: ReturnType<typeof getStep>) =>
    interpolateStepPx(step, compact ? 'tablet' : viewport, typography);

  const displayFontCss = getFontCssStack(typography.displayFont);
  const bodyFontCss = getFontCssStack(typography.bodyFont);
  const monoFontCss = getFontCssStack(typography.monoFont);

  const isMobilePreview = !compact && viewport === 'mobile';
  const isTabletPreview = !compact && viewport === 'tablet';

  const previewVars = {
    '--p-bg': p.background,
    '--p-surface': p.surface,
    '--p-text': p.text,
    '--p-muted': p.muted,
    '--p-primary': p.primary,
    '--p-primary-ink': onPrimary,
    '--p-secondary': p.secondary,
    '--p-secondary-ink': onSecondary,
    '--p-accent': p.accent,
    '--p-accent-ink': onAccent,
    '--p-border': p.border,
  } as CSSProperties;

  const filteredRows = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    return LEDGER_ROWS.filter(
      (r) =>
        !q ||
        r.client.toLowerCase().includes(q) ||
        r.scope.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    ).sort((a, b) => {
      const cmp =
        sortBy === 'amount'
          ? a.amount - b.amount
          : a.client.localeCompare(b.client);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [tableQuery, sortBy, sortDir]);

  const toggleSort = (col: 'client' | 'amount') => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir(col === 'amount' ? 'desc' : 'asc');
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Enter a valid email address.');
      setSubscribed(false);
      return;
    }
    setEmailError('');
    setSubscribed(true);
  };

  const activeBar = CHART_MONTHS[activeMonth];

  return (
    <div
      style={{
        ...previewVars,
        backgroundColor: p.background,
        color: p.text,
        borderColor: p.border,
        fontFamily: bodyFontCss,
      }}
      className={`rounded-xl border transition-colors duration-200 ${
        compact ? 'p-4 space-y-4' : isMobilePreview ? 'p-4 space-y-4' : 'p-5 sm:p-7 space-y-6'
      }`}
    >
      {label && (
        <div
          style={{ borderColor: p.border, color: p.muted, fontFamily: monoFontCss }}
          className="pb-2.5 border-b flex items-center justify-between text-[11px] font-medium"
        >
          <span>{label}</span>
          <span className="tabular-nums">
            {rawPalette.background} · {rawPalette.primary}
          </span>
        </div>
      )}

      {/* 1. Marketing Hero Card (showcases fluid clamp() scale dramatically) */}
      <section
        style={{ backgroundColor: p.surface, borderColor: p.border }}
        className={`rounded-lg border ${compact || isMobilePreview ? 'p-5' : 'p-7 sm:p-9'}`}
      >
        <div className="max-w-2xl">
          <div
            style={{
              color: p.primary,
              fontSize: `${Math.max(11, sizePx(captionStep))}px`,
              lineHeight: captionStep.lineHeight,
            }}
            className="font-semibold mb-2.5"
          >
            Design Systems Platform · 2026 Release
          </div>
          <h2
            style={{
              fontFamily: displayFontCss,
              fontSize: `${Math.min(compact ? 30 : 48, sizePx(displayStep))}px`,
              lineHeight: displayStep.lineHeight,
              letterSpacing: displayStep.letterSpacing,
              fontWeight: displayStep.weight,
              color: p.text,
              textWrap: 'balance',
            }}
          >
            Craft interfaces that read effortlessly on every screen
          </h2>
          <p
            style={{
              color: p.muted,
              fontSize: `${sizePx(bodyStep)}px`,
              lineHeight: bodyStep.lineHeight,
            }}
            className="mt-3 max-w-[58ch]"
          >
            Ship calibrated light and dark palettes, responsive fluid type scales, and verified contrast pairs straight to production CSS.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              style={{
                backgroundColor: p.primary,
                color: onPrimary,
                fontSize: `${Math.max(12, sizePx(smallStep))}px`,
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              <span>Start free workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              style={{
                borderColor: p.border,
                color: p.text,
                fontSize: `${Math.max(12, sizePx(smallStep))}px`,
              }}
              className="px-5 py-2.5 rounded-md border font-medium transition-opacity hover:opacity-80 whitespace-nowrap"
            >
              Read documentation
            </button>
          </div>
        </div>

        <div
          style={{ borderColor: p.border }}
          className={`mt-6 pt-5 border-t grid gap-4 ${
            isMobilePreview ? 'grid-cols-2' : 'grid-cols-3'
          }`}
        >
          {[
            { value: '4.8×', label: 'Faster design QA' },
            { value: '99.4%', label: 'AA compliance rate' },
            { value: '2.4k', label: 'Product teams' },
          ].map((stat) => (
            <div key={stat.label}>
              <div
                style={{
                  fontFamily: displayFontCss,
                  fontSize: `${Math.min(compact ? 22 : 28, sizePx(h2Step))}px`,
                  fontWeight: h2Step.weight,
                  color: p.text,
                }}
                className="tabular-nums leading-tight"
              >
                {stat.value}
              </div>
              <div
                style={{
                  color: p.muted,
                  fontSize: `${Math.max(11, sizePx(captionStep))}px`,
                }}
                className="mt-0.5"
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Editorial + Analytics Row */}
      <div
        className={`grid gap-5 items-stretch ${
          compact || isMobilePreview || isTabletPreview
            ? 'grid-cols-1'
            : 'grid-cols-1 xl:grid-cols-12'
        }`}
      >
        <article
          style={{ backgroundColor: p.surface, borderColor: p.border }}
          className={`${
            compact || isMobilePreview || isTabletPreview ? '' : 'xl:col-span-7'
          } rounded-lg border overflow-hidden flex flex-col justify-between`}
        >
          <div className={`relative w-full overflow-hidden ${compact ? 'h-40' : 'h-52 sm:h-60'}`}>
            {!heroImgError ? (
              <Image
                src="/images/editorial-ceramic.jpg"
                alt="Minimalist matte stoneware vessels beside folded linen on a concrete plinth"
                fill
                sizes="(max-width: 1280px) 100vw, 600px"
                className="object-cover"
                referrerPolicy="no-referrer"
                priority={!compact}
                onError={() => setHeroImgError(true)}
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-sm"
                style={{ backgroundColor: p.background, color: p.muted }}
              >
                Editorial studio photograph
              </div>
            )}
          </div>

          <div className={`${compact ? 'p-4' : 'p-6'} flex-1 flex flex-col justify-between gap-4`}>
            <div>
              <div
                style={{
                  color: p.accent,
                  fontSize: `${Math.max(11, sizePx(captionStep))}px`,
                }}
                className="font-semibold mb-1.5"
              >
                Architecture · Issue 14 · 6 min read
              </div>
              <h3
                style={{
                  fontFamily: displayFontCss,
                  fontSize: `${Math.min(compact ? 22 : 34, sizePx(h1Step))}px`,
                  lineHeight: h1Step.lineHeight,
                  letterSpacing: h1Step.letterSpacing,
                  fontWeight: h1Step.weight,
                  color: p.text,
                  textWrap: 'balance',
                }}
              >
                Quiet materials and the discipline of daylight
              </h3>
              <p
                style={{
                  color: p.muted,
                  fontSize: `${sizePx(bodyStep)}px`,
                  lineHeight: bodyStep.lineHeight,
                }}
                className="mt-2 max-w-[60ch]"
              >
                How contemporary studios pair raw plaster, unbleached linen, and measured proportions to build spaces that age with calm precision.
              </p>
            </div>

            <div
              style={{ borderColor: p.border }}
              className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0">
                  {!avatarImgError ? (
                    <Image
                      src="/images/avatar-designer.jpg"
                      alt="Hannah Keller portrait"
                      fill
                      sizes="32px"
                      className="object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarImgError(true)}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-xs font-semibold"
                      style={{ backgroundColor: p.secondary, color: onSecondary }}
                    >
                      HK
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div
                    style={{ color: p.text, fontSize: `${Math.max(12, sizePx(smallStep))}px` }}
                    className="font-semibold truncate"
                  >
                    Hannah Keller
                  </div>
                  <div
                    style={{ color: p.muted, fontSize: `${Math.max(11, sizePx(captionStep))}px` }}
                    className="truncate"
                  >
                    Editorial Director · Zurich
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setBookmarked((b) => !b)}
                  aria-pressed={bookmarked}
                  aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark article'}
                  style={{
                    borderColor: p.border,
                    color: bookmarked ? p.primary : p.muted,
                  }}
                  className="p-2 rounded-md border transition-opacity hover:opacity-80"
                >
                  <Bookmark className="w-4 h-4" fill={bookmarked ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={() => setBookmarked(true)}
                  style={{
                    backgroundColor: p.primary,
                    color: onPrimary,
                    fontSize: `${Math.max(12, sizePx(smallStep))}px`,
                  }}
                  className="px-4 py-2 rounded-md font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  Read essay
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* SaaS Revenue Chart Card */}
        <section
          style={{ backgroundColor: p.surface, borderColor: p.border }}
          className={`${
            compact || isMobilePreview || isTabletPreview ? '' : 'xl:col-span-5'
          } rounded-lg border ${compact ? 'p-4' : 'p-6'} flex flex-col justify-between gap-4`}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div style={{ color: p.muted, fontSize: `${Math.max(12, sizePx(smallStep))}px` }}>
                  Monthly recurring revenue
                </div>
                <div
                  style={{
                    fontFamily: displayFontCss,
                    fontSize: `${Math.min(compact ? 26 : 36, sizePx(h1Step))}px`,
                    lineHeight: 1.1,
                    fontWeight: h1Step.weight,
                    color: p.text,
                  }}
                  className="mt-1 tabular-nums"
                >
                  ${activeBar.value},290
                </div>
              </div>
              <span
                style={{ color: p.secondary, fontFamily: monoFontCss, fontSize: `${Math.max(11, sizePx(captionStep))}px` }}
                className="font-semibold tabular-nums whitespace-nowrap"
              >
                +14.2% MoM
              </span>
            </div>
          </div>

          <div className={`grid grid-cols-6 gap-2 items-end ${compact ? 'h-28' : 'h-36'}`}>
            {CHART_MONTHS.map((m, idx) => {
              const isSelected = idx === activeMonth;
              const barHeight = Math.round((m.value / 52) * 100);
              return (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setActiveMonth(idx)}
                  aria-label={`Inspect ${m.label}: $${m.value},290`}
                  className="flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{
                        height: `${barHeight}%`,
                        backgroundColor: isSelected
                          ? p.primary
                          : m.primary
                          ? p.secondary
                          : p.border,
                      }}
                      className="w-full rounded-t transition-all duration-200 group-hover:opacity-85"
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: monoFontCss,
                      fontSize: '10px',
                      color: isSelected ? p.text : p.muted,
                      fontWeight: isSelected ? 600 : 400,
                    }}
                  >
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ borderColor: p.border }} className="border-t pt-3 space-y-2">
            {[
              { label: 'Active workspaces', value: '1,482', delta: '+8.4%' },
              { label: 'Net retention', value: '118%', delta: '+2.1%' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-2"
                style={{ fontSize: `${Math.max(12, sizePx(smallStep))}px` }}
              >
                <span style={{ color: p.muted }}>{row.label}</span>
                <div className="flex items-center gap-2.5 tabular-nums" style={{ fontFamily: monoFontCss }}>
                  <span className="font-semibold" style={{ color: p.text }}>
                    {row.value}
                  </span>
                  <span style={{ color: p.secondary }} className="text-[11px] font-medium">
                    {row.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Realistic Data Table Card */}
      <section
        style={{ backgroundColor: p.surface, borderColor: p.border }}
        className="rounded-lg border overflow-hidden"
      >
        <div
          style={{ borderColor: p.border }}
          className={`${compact ? 'p-4' : 'px-6 py-4'} border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <div>
            <h3
              style={{
                fontFamily: displayFontCss,
                fontSize: `${Math.min(compact ? 17 : 21, sizePx(h3Step))}px`,
                fontWeight: h3Step.weight,
                color: p.text,
              }}
            >
              Active client engagements
            </h3>
            <p style={{ color: p.muted, fontSize: `${Math.max(11, sizePx(captionStep))}px` }} className="mt-0.5">
              Sortable ledger testing hairline rules, status legibility, and tabular alignment.
            </p>
          </div>
          <div className="relative w-full sm:w-52 shrink-0">
            <Search
              className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: p.muted }}
            />
            <input
              type="text"
              value={tableQuery}
              onChange={(e) => setTableQuery(e.target.value)}
              placeholder="Filter rows..."
              aria-label="Filter client ledger"
              style={{
                backgroundColor: p.background,
                borderColor: p.border,
                color: p.text,
                fontSize: `${Math.max(12, sizePx(smallStep))}px`,
              }}
              className="w-full pl-8 pr-2.5 py-1.5 rounded-md border focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                style={{
                  borderColor: p.border,
                  color: p.muted,
                  backgroundColor: p.background,
                  fontSize: `${Math.max(11, sizePx(captionStep))}px`,
                }}
                className="border-b"
              >
                <th className="py-2.5 px-4 sm:px-6 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('client')}
                    className="inline-flex items-center gap-1 hover:opacity-80"
                  >
                    <span>Client</span>
                    {sortBy === 'client' &&
                      (sortDir === 'asc' ? (
                        <ArrowUp className="w-3 h-3" />
                      ) : (
                        <ArrowDown className="w-3 h-3" />
                      ))}
                  </button>
                </th>
                {!compact && !isMobilePreview && (
                  <th className="py-2.5 px-4 font-medium">Deliverable</th>
                )}
                <th className="py-2.5 px-4 font-medium">Status</th>
                <th className="py-2.5 px-4 sm:px-6 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('amount')}
                    className="inline-flex items-center gap-1 hover:opacity-80 ml-auto"
                  >
                    <span>Amount</span>
                    {sortBy === 'amount' &&
                      (sortDir === 'asc' ? (
                        <ArrowUp className="w-3 h-3" />
                      ) : (
                        <ArrowDown className="w-3 h-3" />
                      ))}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody style={{ fontSize: `${Math.max(12, sizePx(smallStep))}px` }}>
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center"
                    style={{ color: p.muted }}
                  >
                    No engagements match &ldquo;{tableQuery}&rdquo;.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const StatusIcon =
                    row.status === 'Active'
                      ? CheckCircle2
                      : row.status === 'Review'
                      ? AlertTriangle
                      : Clock;
                  const statusColor =
                    row.status === 'Active'
                      ? p.secondary
                      : row.status === 'Review'
                      ? p.accent
                      : p.muted;

                  return (
                    <tr
                      key={row.id}
                      style={{ borderColor: p.border }}
                      className="border-b last:border-b-0 transition-opacity hover:opacity-90"
                    >
                      <td className="py-3 px-4 sm:px-6">
                        <div className="font-semibold" style={{ color: p.text }}>
                          {row.client}
                        </div>
                        {(compact || isMobilePreview) && (
                          <div style={{ color: p.muted, fontSize: '11px' }}>
                            {row.scope}
                          </div>
                        )}
                      </td>
                      {!compact && !isMobilePreview && (
                        <td className="py-3 px-4" style={{ color: p.muted }}>
                          {row.scope}
                        </td>
                      )}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 font-medium"
                          style={{ color: statusColor }}
                        >
                          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td
                        className="py-3 px-4 sm:px-6 text-right font-semibold tabular-nums whitespace-nowrap"
                        style={{ color: p.text, fontFamily: monoFontCss }}
                      >
                        ${row.amount.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Secondary Cards Row (Pricing, Product, Newsletter) — hidden in ultra-compact side-by-side to keep vertical rhythm crisp */}
      {!compact && (
        <div
          className={`grid gap-6 items-stretch ${
            isMobilePreview
              ? 'grid-cols-1'
              : isTabletPreview
              ? 'grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-12'
          }`}
        >
          {/* Pricing Card */}
          <section
            style={{ backgroundColor: p.surface, borderColor: p.border }}
            className={`${isTabletPreview || isMobilePreview ? '' : 'xl:col-span-4'} rounded-lg border p-6 flex flex-col justify-between gap-5`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3
                  style={{
                    fontFamily: displayFontCss,
                    fontSize: `${Math.min(24, sizePx(h3Step))}px`,
                    fontWeight: h3Step.weight,
                    color: p.text,
                  }}
                >
                  Studio Pro
                </h3>
                <div
                  style={{ borderColor: p.border, backgroundColor: p.background }}
                  className="inline-flex rounded-md border p-0.5 text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => setBilling('monthly')}
                    style={{
                      backgroundColor: billing === 'monthly' ? p.surface : 'transparent',
                      color: billing === 'monthly' ? p.text : p.muted,
                    }}
                    className="px-2 py-1 rounded font-medium"
                  >
                    Mo
                  </button>
                  <button
                    type="button"
                    onClick={() => setBilling('annual')}
                    style={{
                      backgroundColor: billing === 'annual' ? p.surface : 'transparent',
                      color: billing === 'annual' ? p.text : p.muted,
                    }}
                    className="px-2 py-1 rounded font-medium"
                  >
                    Yr
                  </button>
                </div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span
                  style={{ fontFamily: displayFontCss, fontSize: '32px', fontWeight: h2Step.weight, color: p.text }}
                  className="tabular-nums"
                >
                  ${billing === 'monthly' ? 29 : 24}
                </span>
                <span style={{ color: p.muted, fontSize: `${Math.max(12, sizePx(smallStep))}px` }}>
                  / member / month
                </span>
              </div>
              <ul
                style={{ borderColor: p.border, fontSize: `${Math.max(12, sizePx(smallStep))}px` }}
                className="mt-5 pt-4 border-t space-y-2.5"
              >
                {[
                  'Dual light & dark token editing',
                  'Fluid CSS clamp() type scales',
                  'Automated WCAG AA & AAA reports',
                  'Shareable URLs & CSS import',
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: p.secondary }} />
                    <span style={{ color: p.text }}>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setBilling((b) => (b === 'monthly' ? 'annual' : 'monthly'))}
              style={{
                backgroundColor: p.primary,
                color: onPrimary,
                fontSize: `${Math.max(12, sizePx(smallStep))}px`,
              }}
              className="w-full py-2.5 rounded-md font-semibold hover:opacity-90"
            >
              Start 14-day trial
            </button>
          </section>

          {/* Product Card */}
          <article
            style={{ backgroundColor: p.surface, borderColor: p.border }}
            className={`${isTabletPreview || isMobilePreview ? '' : 'xl:col-span-4'} rounded-lg border overflow-hidden flex flex-col justify-between`}
          >
            <div className="relative h-44 w-full overflow-hidden">
              {!prodImgError ? (
                <Image
                  src="/images/product-speaker.jpg"
                  alt="Field One cylindrical brushed aluminum wireless desk speaker"
                  fill
                  sizes="(max-width: 1280px) 100vw, 380px"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setProdImgError(true)}
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-sm"
                  style={{ backgroundColor: p.background, color: p.muted }}
                >
                  Product photograph
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    style={{
                      fontFamily: displayFontCss,
                      fontSize: `${Math.min(24, sizePx(h3Step))}px`,
                      fontWeight: h3Step.weight,
                      color: p.text,
                    }}
                  >
                    Field One
                  </h3>
                  <span style={{ fontFamily: monoFontCss, color: p.text }} className="font-semibold tabular-nums">
                    $240
                  </span>
                </div>
                <div style={{ color: p.muted, fontSize: `${Math.max(12, sizePx(smallStep))}px` }} className="mt-1">
                  Acoustic wool · 14h battery · AirPlay 2
                </div>
                <div className="mt-4">
                  <div style={{ color: p.muted, fontSize: '11px' }} className="mb-1.5">
                    Finish: {FINISH_OPTIONS.find((f) => f.id === selectedFinish)?.label}
                  </div>
                  <div className="flex items-center gap-2">
                    {[
                      { id: 'raw-aluminum', hex: p.border },
                      { id: 'slate-wool', hex: p.secondary },
                      { id: 'warm-stone', hex: p.accent },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-label={`Select ${opt.id} finish`}
                        aria-pressed={selectedFinish === opt.id}
                        onClick={() => setSelectedFinish(opt.id)}
                        style={{
                          backgroundColor: opt.hex,
                          outline:
                            selectedFinish === opt.id
                              ? `2px solid ${p.text}`
                              : `1px solid ${p.border}`,
                          outlineOffset: '2px',
                        }}
                        className="w-6 h-6 rounded-full"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBagCount((c) => c + 1)}
                style={{
                  backgroundColor: p.secondary,
                  color: onSecondary,
                  fontSize: `${Math.max(12, sizePx(smallStep))}px`,
                }}
                className="w-full py-2.5 rounded-md font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{bagCount > 0 ? `Add another (${bagCount} in bag)` : 'Add to bag'}</span>
              </button>
            </div>
          </article>

          {/* Form Card */}
          <section
            style={{ backgroundColor: p.surface, borderColor: p.border }}
            className={`${isTabletPreview || isMobilePreview ? 'col-span-full xl:col-span-4' : 'xl:col-span-4'} rounded-lg border p-6 flex flex-col justify-between gap-5`}
          >
            <div>
              <h3
                style={{
                  fontFamily: displayFontCss,
                  fontSize: `${Math.min(24, sizePx(h3Step))}px`,
                  fontWeight: h3Step.weight,
                  color: p.text,
                }}
              >
                Weekly design notes
              </h3>
              <p
                style={{
                  color: p.muted,
                  fontSize: `${Math.max(12, sizePx(smallStep))}px`,
                  lineHeight: bodyStep.lineHeight,
                }}
                className="mt-2"
              >
                Concise breakdowns of typography pairings, dual-theme tokens, and accessible interface patterns.
              </p>
              <form onSubmit={handleSubscribe} noValidate className="mt-5 space-y-3">
                <div>
                  <label
                    htmlFor="preview-email-input"
                    style={{ color: p.text, fontSize: `${Math.max(12, sizePx(smallStep))}px` }}
                    className="block font-medium mb-1.5"
                  >
                    Work email
                  </label>
                  <input
                    id="preview-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="you@studio.com"
                    style={{
                      backgroundColor: p.background,
                      borderColor: emailError ? p.accent : p.border,
                      color: p.text,
                    }}
                    className="w-full px-3 py-2 text-sm rounded-md border focus:outline-none"
                  />
                  {emailError && (
                    <p role="alert" style={{ color: p.accent, fontSize: '11px' }} className="mt-1.5 font-medium">
                      {emailError}
                    </p>
                  )}
                </div>
                <button
                  type="submit"
                  style={{
                    backgroundColor: p.accent,
                    color: onAccent,
                    fontSize: `${Math.max(12, sizePx(smallStep))}px`,
                  }}
                  className="w-full py-2.5 rounded-md font-semibold hover:opacity-90"
                >
                  Subscribe
                </button>
              </form>
              {subscribed && (
                <div
                  role="status"
                  style={{ borderColor: p.border, backgroundColor: p.background, color: p.text }}
                  className="mt-3 p-3 rounded-md border text-xs flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: p.secondary }} />
                  <span>Subscribed. Check your inbox on Tuesday.</span>
                </div>
              )}
            </div>
            <div style={{ borderColor: p.border, color: p.muted, fontSize: '11px' }} className="pt-4 border-t">
              No spam · Unsubscribe anytime · 14,200 readers
            </div>
          </section>
        </div>
      )}

      {/* 5. Active Swatch Strip */}
      <section style={{ borderColor: p.border }} className="pt-4 border-t">
        <div
          className={`grid gap-2 ${
            compact || isMobilePreview ? 'grid-cols-4' : 'grid-cols-4 lg:grid-cols-8'
          }`}
        >
          {SWATCH_ROLES.map(({ role, label: rLabel }) => (
            <button
              key={role}
              type="button"
              onClick={() => onCopyHex(rawPalette[role], rLabel)}
              className="text-left group"
              aria-label={`Copy ${rLabel} (${rawPalette[role]})`}
            >
              <div
                className={`${compact ? 'h-8' : 'h-10'} rounded-md border transition-transform group-hover:-translate-y-0.5`}
                style={{ backgroundColor: p[role], borderColor: 'rgba(128,128,128,0.28)' }}
              />
              <div style={{ color: p.text, fontSize: '11px' }} className="mt-1 font-medium truncate">
                {rLabel}
              </div>
              <div style={{ color: p.muted, fontFamily: monoFontCss, fontSize: '10px' }} className="tabular-nums">
                {rawPalette[role]}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
