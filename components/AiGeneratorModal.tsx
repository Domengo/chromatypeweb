'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, Check, Loader2, RefreshCw, Wand2, X } from 'lucide-react';
import type { DualThemePalette, PaletteRole, TypographyConfig } from '@/lib/types';

export interface GeneratedDesignSystem {
  name: string;
  rationale: string;
  themes: DualThemePalette;
  typography: TypographyConfig;
}

interface AiGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (generated: GeneratedDesignSystem, preferredMode?: 'light' | 'dark') => void;
}

const STARTER_PROMPTS = [
  'Warm Kyoto matcha tea house with calm editorial serif vibes',
  'Crisp Nordic fintech dashboard with high-trust slate and teal',
  'Sun-drenched Mediterranean ceramics studio, terracotta and linen',
  'Midnight jazz vinyl lounge with brass accents and expressive display type',
];

const PREVIEW_ROLES: PaletteRole[] = [
  'background',
  'surface',
  'text',
  'muted',
  'primary',
  'secondary',
  'accent',
  'border',
];

export default function AiGeneratorModal({
  isOpen,
  onClose,
  onApply,
}: AiGeneratorModalProps) {
  const [prompt, setPrompt] = useState('');
  const [focusMode, setFocusMode] = useState<'balanced' | 'light' | 'dark'>('balanced');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedDesignSystem | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handleKey);
    window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, loading, onClose]);

  const runGeneration = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 3) {
      setError('Describe a brand, mood, or visual style (at least 3 characters).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate-system', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, focusMode }),
      });
      const data = (await res.json()) as Partial<GeneratedDesignSystem> & { error?: string };

      if (!res.ok || !data.themes || !data.typography) {
        setError(data.error || 'Could not generate a design system. Please try again.');
        return;
      }

      setResult({
        name: data.name || 'Generated System',
        rationale: data.rationale || 'Harmonious dual-theme palette and typography scale.',
        themes: data.themes,
        typography: data.typography,
      });
    } catch {
      setError('Network error while contacting the generator. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runGeneration(prompt);
  };

  const handleApply = () => {
    if (!result) return;
    onApply(result, focusMode === 'balanced' ? undefined : focusMode);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
            onClick={() => {
              if (!loading) onClose();
            }}
          />
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2
                  id="ai-modal-title"
                  className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
                >
                  Generate System from Mood
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Describe a brand, mood, or aesthetic to craft matching Light and Dark palettes plus a Google Font scale.
                </p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close AI generator modal"
                className="p-2 rounded-md text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Prompt */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="ai-mood-prompt"
                    className="text-xs font-semibold text-zinc-800 dark:text-zinc-200"
                  >
                    Mood or Brand Description
                  </label>
                  <span className="text-[11px] font-mono tabular-nums text-zinc-400">
                    {prompt.length}/400
                  </span>
                </div>
                <textarea
                  ref={inputRef}
                  id="ai-mood-prompt"
                  rows={3}
                  maxLength={400}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Warm architectural bookstore with deep forest green, cream paper, and sharp editorial serif headings..."
                  className="w-full px-3.5 py-2.5 text-sm leading-relaxed rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-400 resize-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STARTER_PROMPTS.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => setPrompt(example)}
                      className="text-left px-2.5 py-1 text-[11px] rounded-md border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme emphasis */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Theme Emphasis
                </span>
                <div
                  role="tablist"
                  aria-label="Theme emphasis"
                  className="inline-flex items-center gap-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg"
                >
                  {(
                    [
                      { id: 'balanced', label: 'Balanced' },
                      { id: 'light', label: 'Light first' },
                      { id: 'dark', label: 'Dark first' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      role="tab"
                      type="button"
                      aria-selected={focusMode === opt.id}
                      onClick={() => setFocusMode(opt.id)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        focusMode === opt.id
                          ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Preview generated proposal */}
              {result && !loading && (
                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {result.name}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                        {result.rationale}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['light', 'dark'] as const).map((mode) => (
                      <div
                        key={mode}
                        className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 space-y-2"
                      >
                        <div className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                          {mode === 'light' ? 'Light Theme' : 'Dark Theme'}
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {PREVIEW_ROLES.map((role) => (
                            <div
                              key={role}
                              title={`${role}: ${result.themes[mode][role]}`}
                              className="h-7 rounded-sm border border-black/10 dark:border-white/15"
                              style={{ backgroundColor: result.themes[mode][role] }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                          <span>BG {result.themes[mode].background}</span>
                          <span>PRI {result.themes[mode].primary}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <span>
                      Display:{' '}
                      <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {result.typography.displayFont}
                      </strong>
                    </span>
                    <span>
                      Body:{' '}
                      <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {result.typography.bodyFont}
                      </strong>
                    </span>
                    <span>
                      Mono:{' '}
                      <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {result.typography.monoFont}
                      </strong>
                    </span>
                    <span className="font-mono tabular-nums">
                      {result.typography.baseSize}px · {result.typography.scaleRatio}×
                    </span>
                  </div>
                </div>
              )}

              {/* Footer actions inside form so Enter submits */}
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 disabled:opacity-40 transition-colors"
                >
                  Cancel
                </button>

                <div className="flex items-center gap-2.5">
                  {result && (
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900 disabled:opacity-40 transition-colors"
                    >
                      {loading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Regenerate</span>
                    </button>
                  )}

                  {!result ? (
                    <button
                      type="submit"
                      disabled={loading || prompt.trim().length < 3}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating…</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3.5 h-3.5" />
                          <span>Generate system</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleApply}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:opacity-40 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Apply system</span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
