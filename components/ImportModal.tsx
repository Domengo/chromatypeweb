'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Upload, X } from 'lucide-react';
import { parseCssTokens, type ParsedCssTokensResult } from '@/lib/import-css';
import { PALETTE_ROLE_META, type PaletteRole } from '@/lib/types';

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
  --font-display: "Playfair Display", Georgia, serif;
  --font-body: "DM Sans", sans-serif;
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

export default function ImportModal({ isOpen, onClose, onApply }: ImportModalProps) {
  const [cssText, setCssText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    window.setTimeout(() => textareaRef.current?.focus(), 60);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const parsed = useMemo(() => parseCssTokens(cssText), [cssText]);
  const hasMatches = parsed.matchedColors > 0 || parsed.matchedFonts > 0;
  const lightKeys = Object.keys(parsed.light) as PaletteRole[];
  const darkKeys = Object.keys(parsed.dark) as PaletteRole[];

  const handleApply = () => {
    if (!hasMatches) return;
    onApply(parsed);
    setCssText('');
    onClose();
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
                  Import Existing CSS Variables
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Paste <code className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">:root</code>, Tailwind v4{' '}
                  <code className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">@theme</code>, or{' '}
                  <code className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">[data-theme=&quot;dark&quot;]</code>{' '}
                  tokens to audit and edit.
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

            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="import-css-textarea"
                  className="text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                >
                  CSS Source
                </label>
                <button
                  type="button"
                  onClick={() => setCssText(SAMPLE_CSS)}
                  className="text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2"
                >
                  Load example CSS
                </button>
              </div>

              <textarea
                ref={textareaRef}
                id="import-css-textarea"
                rows={9}
                value={cssText}
                onChange={(e) => setCssText(e.target.value)}
                placeholder={`:root {\n  --color-bg: #F5F6F8;\n  --color-primary: #1D4ED8;\n  --font-display: "Fraunces", serif;\n}`}
                spellCheck={false}
                className="w-full px-3.5 py-3 text-xs font-mono leading-relaxed rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 resize-y"
              />

              {/* Live Match Summary */}
              {cssText.trim() && (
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
                        Light (:root)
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
                        Dark ([data-theme=&quot;dark&quot;])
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
