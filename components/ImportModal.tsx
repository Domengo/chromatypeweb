'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, FileUp, Upload, X } from 'lucide-react';
import { parseDesignTokens, type ParsedCssTokensResult } from '@/lib/import-css';
import { PALETTE_ROLE_META, type ImportFormat, type PaletteRole } from '@/lib/types';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (parsed: ParsedCssTokensResult) => void;
}

const SAMPLE_CSS = `:root {
  --color-bg: #F6F7F4;
  --color-surface: #FFFFFF;
  --color-text: #142119;
  --color-muted: #4D5E53;
  --color-primary: #1F5B42;
  --color-secondary: #3E6B59;
  --color-accent: #B45309;
  --color-border: #D6DDD7;
  --font-display: "Instrument Serif", Georgia, serif;
  --font-body: "Instrument Sans", sans-serif;
}

[data-theme="dark"] {
  --color-bg: #0D1410;
  --color-surface: #151F19;
  --color-text: #EDF3EE;
  --color-muted: #98AB9E;
  --color-primary: #52C088;
  --color-accent: #F59E0B;
  --color-border: #28382F;
}`;

const SAMPLE_TAILWIND = `@import "tailwindcss";

@theme {
  --color-bg: #F4F5F8;
  --color-surface: #FFFFFF;
  --color-text: #101828;
  --color-muted: #475467;
  --color-primary: #0F766E;
  --color-secondary: #334155;
  --color-accent: #C2410C;
  --color-border: #D5DCE4;
  --font-display: "Syne", sans-serif;
  --font-sans: "Onest", sans-serif;
  --font-mono: "Fira Code", monospace;
}

.dark {
  --color-bg: #0B1117;
  --color-surface: #141C26;
  --color-text: #F0F5FA;
  --color-muted: #94A3B8;
  --color-primary: #2DD4BF;
  --color-accent: #FB923C;
  --color-border: #263140;
}`;

const SAMPLE_JSON = JSON.stringify(
  {
    name: 'Studio Kyoto',
    themes: {
      light: {
        background: { value: '#F7F4EE' },
        surface: { value: '#FFFDF9' },
        text: { value: '#1E1B16' },
        muted: { value: '#5E574D' },
        primary: { value: '#2F5D46' },
        secondary: { value: '#6E7F6B' },
        accent: { value: '#A8522E' },
        border: { value: '#DDD6C9' },
      },
      dark: {
        background: { value: '#13120F' },
        surface: { value: '#1C1A16' },
        text: { value: '#F2EDE4' },
        muted: { value: '#A69E91' },
        primary: { value: '#64B68A' },
        secondary: { value: '#8DA38A' },
        accent: { value: '#E08258' },
        border: { value: '#302C25' },
      },
    },
    typography: {
      displayFont: 'Newsreader',
      bodyFont: 'Figtree',
      monoFont: 'Source Code Pro',
      baseSize: 16,
      scaleRatio: 1.25,
    },
  },
  null,
  2
);

const FORMAT_TABS: Array<{
  id: ImportFormat;
  label: string;
  placeholder: string;
  sample: string;
  accept: string;
  hint: string;
}> = [
  {
    id: 'css',
    label: 'CSS Variables',
    placeholder: `:root {\n  --color-bg: #F5F6F8;\n  --color-primary: #1D4ED8;\n  --font-display: "Fraunces", serif;\n}`,
    sample: SAMPLE_CSS,
    accept: '.css,.txt',
    hint: 'Supports :root, [data-theme="dark"], and .dark blocks.',
  },
  {
    id: 'tailwind',
    label: 'Tailwind v4',
    placeholder: `@theme {\n  --color-bg: #F5F6F8;\n  --color-primary: #0F766E;\n  --font-sans: "Onest", sans-serif;\n}`,
    sample: SAMPLE_TAILWIND,
    accept: '.css,.txt',
    hint: 'Supports @theme, @theme inline, and .dark overrides.',
  },
  {
    id: 'json',
    label: 'JSON / JWT',
    placeholder: `{\n  "themes": {\n    "light": { "primary": "#1D4ED8" }\n  },\n  "typography": { "displayFont": "Fraunces" }\n}\n\nOr paste a 3-part JWT (header.payload.signature).`,
    sample: SAMPLE_JSON,
    accept: '.json,.jwt,.txt',
    hint: 'Accepts JSON tokens, W3C $value format, or a JWT token payload.',
  },
];

export default function ImportModal({ isOpen, onClose, onApply }: ImportModalProps) {
  const [format, setFormat] = useState<ImportFormat>('css');
  const [sourceText, setSourceText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeTab = FORMAT_TABS.find((t) => t.id === format) ?? FORMAT_TABS[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    window.setTimeout(() => textareaRef.current?.focus(), 60);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const parsed = useMemo(() => parseDesignTokens(sourceText, format), [sourceText, format]);
  const hasMatches = parsed.matchedColors > 0 || parsed.matchedFonts > 0;
  const lightKeys = Object.keys(parsed.light) as PaletteRole[];
  const darkKeys = Object.keys(parsed.dark) as PaletteRole[];

  const handleApply = () => {
    if (!hasMatches) return;
    onApply(parsed);
    setSourceText('');
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSwitchFormat = (next: ImportFormat) => {
    setFormat(next);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="import-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2
                  id="import-modal-title"
                  className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Import Design Tokens
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Import from CSS Variables, Tailwind v4, JSON tokens, or a JWT payload.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close import modal"
                className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Format Tabs */}
            <div className="px-6 py-3 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Import format"
                className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg"
              >
                {FORMAT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={format === tab.id}
                    onClick={() => handleSwitchFormat(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      format === tab.id
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={activeTab.accept}
                  onChange={handleFileUpload}
                  className="sr-only"
                  aria-label={`Upload ${activeTab.label} file`}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Upload file</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSourceText(activeTab.sample)}
                  className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
                >
                  Load example
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="import-source-textarea"
                  className="text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  {activeTab.label} Source
                </label>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {activeTab.hint}
                </span>
              </div>

              <textarea
                ref={textareaRef}
                id="import-source-textarea"
                rows={9}
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder={activeTab.placeholder}
                spellCheck={false}
                className="w-full px-3.5 py-3 text-xs font-mono leading-relaxed rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 resize-y"
              />

              {/* Live Match Summary */}
              {sourceText.trim() && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 text-xs">
                    {hasMatches ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          Matched {parsed.matchedColors} color token{parsed.matchedColors === 1 ? '' : 's'}
                          {parsed.matchedFonts > 0
                            ? ` and ${parsed.matchedFonts} font famil${parsed.matchedFonts === 1 ? 'y' : 'ies'}`
                            : ''}
                          {parsed.detectedFormat === 'jwt' ? ' (JWT payload)' : ''}
                          {parsed.systemName ? ` · ${parsed.systemName}` : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="text-zinc-700 dark:text-zinc-300">
                          No matching tokens detected yet.
                        </span>
                      </>
                    )}
                  </div>

                  {lightKeys.length > 0 && (
                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                        Light Palette
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {lightKeys.map((role) => (
                          <div
                            key={`l-${role}`}
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-700 dark:text-zinc-300"
                          >
                            <span
                              className="w-4 h-4 rounded-sm border border-black/15 dark:border-white/20 shrink-0"
                              style={{ backgroundColor: parsed.light[role] }}
                            />
                            <span>{PALETTE_ROLE_META[role].label}</span>
                            <span className="text-zinc-400">{parsed.light[role]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {darkKeys.length > 0 && (
                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                        Dark Palette
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {darkKeys.map((role) => (
                          <div
                            key={`d-${role}`}
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-700 dark:text-zinc-300"
                          >
                            <span
                              className="w-4 h-4 rounded-sm border border-black/15 dark:border-white/20 shrink-0"
                              style={{ backgroundColor: parsed.dark[role] }}
                            />
                            <span>{PALETTE_ROLE_META[role].label}</span>
                            <span className="text-zinc-400">{parsed.dark[role]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {parsed.matchedFonts > 0 && (
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">
                      Fonts:{' '}
                      {[
                        parsed.typography.displayFont,
                        parsed.typography.bodyFont,
                        parsed.typography.monoFont,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}

                  {parsed.warnings.length > 0 && (
                    <div className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
                      {parsed.warnings.map((w) => (
                        <div key={w}>{w}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2.5 bg-white dark:bg-zinc-950">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!hasMatches}
                onClick={handleApply}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Apply tokens</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
