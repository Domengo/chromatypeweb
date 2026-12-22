'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Download, X } from 'lucide-react';
import {
  buildCssVariables,
  buildJsonTokens,
  buildTailwindTheme,
} from '@/lib/export';
import type {
  DualThemePalette,
  ExportFormat,
  TypographyConfig,
} from '@/lib/types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  themes: DualThemePalette;
  typography: TypographyConfig;
  systemName: string;
}

export default function ExportModal({
  isOpen,
  onClose,
  themes,
  typography,
  systemName,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('css');
  const [includeShades, setIncludeShades] = useState(true);
  const [includeOppositeTheme, setIncludeOppositeTheme] = useState(true);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    closeRef.current?.focus();
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const code =
    format === 'css'
      ? buildCssVariables(themes.light, typography, {
          systemName,
          includeShades,
          includeOppositeTheme,
          themes,
        })
      : format === 'tailwind'
      ? buildTailwindTheme(themes.light, typography, includeShades)
      : buildJsonTokens(themes.light, typography, systemName, themes);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : 'css';
    const mime = format === 'json' ? 'application/json' : 'text/css';
    const fileName = `swatch-scale-${format}.${ext}`;
    const blob = new Blob([code], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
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
                  id="export-modal-title"
                  className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Export Design Tokens
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Includes your edited Light and Dark palettes and {typography.fluidEnabled ? 'fluid clamp()' : 'static rem'} type scale.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close export modal"
                className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Export format"
                className="flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg"
              >
                {(
                  [
                    { id: 'css', label: 'CSS Variables' },
                    { id: 'tailwind', label: 'Tailwind v4' },
                    { id: 'json', label: 'JSON Tokens' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={format === item.id}
                    onClick={() => setFormat(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      format === item.id
                        ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-700 dark:text-zinc-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeShades}
                    onChange={(e) => setIncludeShades(e.target.checked)}
                    className="rounded border-zinc-300 dark:border-zinc-600"
                  />
                  <span>50–900 ramp</span>
                </label>
                {format === 'css' && (
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeOppositeTheme}
                      onChange={(e) => setIncludeOppositeTheme(e.target.checked)}
                      className="rounded border-zinc-300 dark:border-zinc-600"
                    />
                    <span>Include dark theme</span>
                  </label>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-zinc-950 text-zinc-100 p-5">
              <pre className="text-xs font-mono leading-relaxed whitespace-pre overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>

            <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-white dark:bg-zinc-950">
              <span className="text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                {code.split('\n').length} lines
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy code</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
