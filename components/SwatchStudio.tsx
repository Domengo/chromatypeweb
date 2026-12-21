'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import StudioHeader from './StudioHeader';
import InspectorSidebar from './InspectorSidebar';
import PreviewStage from './PreviewStage';
import ContrastAuditView from './ContrastAuditView';
import TypeScaleView from './TypeScaleView';
import SavedSystemsView from './SavedSystemsView';
import ExportModal from './ExportModal';
import {
  autoFixContrast,
  deriveInvertedVariant,
  generateHarmonyPalette,
  isLightColor,
  normalizeHex,
} from '@/lib/color';
import { buildAuditPairs, buildCssVariables } from '@/lib/export';
import { INITIAL_SAVED_SYSTEMS, PALETTE_PRESETS } from '@/lib/presets';
import { buildGoogleFontsUrl, DEFAULT_TYPOGRAPHY } from '@/lib/typography';
import type {
  ColorBlindMode,
  ColorPalette,
  ContrastAuditPair,
  FontPairing,
  HarmonyMode,
  PaletteRole,
  SavedSystem,
  StudioView,
  TypographyConfig,
} from '@/lib/types';

const STORAGE_SAVED_KEY = 'swatch_scale_saved_v1';
const STORAGE_ACTIVE_KEY = 'swatch_scale_active_v1';
const MAX_HISTORY = 30;

interface WorkspaceSnapshot {
  palette: ColorPalette;
  typography: TypographyConfig;
  activePresetId: string | null;
  systemName: string;
}

const DEFAULT_SNAPSHOT: WorkspaceSnapshot = {
  palette: { ...PALETTE_PRESETS[0].colors },
  typography: { ...DEFAULT_TYPOGRAPHY },
  activePresetId: PALETTE_PRESETS[0].id,
  systemName: PALETTE_PRESETS[0].name,
};

export default function SwatchStudio() {
  const [activeView, setActiveView] = useState<StudioView>('preview');
  const [palette, setPalette] = useState<ColorPalette>(DEFAULT_SNAPSHOT.palette);
  const [typography, setTypography] = useState<TypographyConfig>(DEFAULT_SNAPSHOT.typography);
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_SNAPSHOT.activePresetId);
  const [systemName, setSystemName] = useState<string>(DEFAULT_SNAPSHOT.systemName);
  const [lockedRoles, setLockedRoles] = useState<Partial<Record<PaletteRole, boolean>>>({});
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('analogous');
  const [cvdMode, setCvdMode] = useState<ColorBlindMode>('normal');
  const [savedSystems, setSavedSystems] = useState<SavedSystem[]>(INITIAL_SAVED_SYSTEMS);
  const [exportOpen, setExportOpen] = useState(false);
  const [studioDarkChrome, setStudioDarkChrome] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Undo / Redo stacks
  const [past, setPast] = useState<WorkspaceSnapshot[]>([]);
  const [future, setFuture] = useState<WorkspaceSnapshot[]>([]);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Load saved systems & last workspace from localStorage on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawSaved = window.localStorage.getItem(STORAGE_SAVED_KEY);
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved) as SavedSystem[];
          if (Array.isArray(parsed)) setSavedSystems(parsed);
        }

        const rawActive = window.localStorage.getItem(STORAGE_ACTIVE_KEY);
        if (rawActive) {
          const parsed = JSON.parse(rawActive) as Partial<WorkspaceSnapshot>;
          if (parsed.palette && parsed.typography) {
            setPalette(parsed.palette);
            setTypography(parsed.typography);
            setActivePresetId(parsed.activePresetId ?? null);
            setSystemName(parsed.systemName || 'Custom System');
          }
        }
      } catch {
        // Ignore malformed localStorage gracefully
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Persist saved systems to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedSystems));
    } catch {
      // Storage quota unavailable
    }
  }, [savedSystems, hydrated]);

  // Persist active workspace to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: WorkspaceSnapshot = { palette, typography, activePresetId, systemName };
      window.localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota unavailable
    }
  }, [palette, typography, activePresetId, systemName, hydrated]);

  // Sync studio chrome dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (studioDarkChrome) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [studioDarkChrome]);

  // Dynamically load selected Google Fonts for live typography preview
  useEffect(() => {
    const url = buildGoogleFontsUrl(
      typography.displayFont,
      typography.bodyFont,
      typography.monoFont
    );
    const id = 'swatch-scale-dynamic-fonts';
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== url) {
      link.href = url;
    }
  }, [typography.displayFont, typography.bodyFont, typography.monoFont]);

  const pushHistory = useCallback(() => {
    setPast((prev) => [
      ...prev.slice(-(MAX_HISTORY - 1)),
      { palette, typography, activePresetId, systemName },
    ]);
    setFuture([]);
  }, [palette, typography, activePresetId, systemName]);

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [{ palette, typography, activePresetId, systemName }, ...prev]);
    setPalette(previous.palette);
    setTypography(previous.typography);
    setActivePresetId(previous.activePresetId);
    setSystemName(previous.systemName);
  }, [past, palette, typography, activePresetId, systemName]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [...prev, { palette, typography, activePresetId, systemName }]);
    setPalette(next.palette);
    setTypography(next.typography);
    setActivePresetId(next.activePresetId);
    setSystemName(next.systemName);
  }, [future, palette, typography, activePresetId, systemName]);

  // Keyboard shortcuts: Cmd/Ctrl+Z undo, Cmd/Ctrl+Shift+Z redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const auditPairs = useMemo(() => buildAuditPairs(palette), [palette]);
  const failingCount = useMemo(
    () => auditPairs.filter((p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA).length,
    [auditPairs]
  );

  const handleCopyHex = useCallback(
    async (hex: string, label?: string) => {
      const normalized = normalizeHex(hex);
      try {
        await navigator.clipboard.writeText(normalized);
      } catch {
        // Fallback ignore
      }
      showToast(`Copied ${label ? `${label} ` : ''}${normalized}`);
    },
    [showToast]
  );

  const handleCopyQuickCss = useCallback(async () => {
    const css = buildCssVariables(palette, typography, {
      systemName,
      includeShades: true,
      includeOppositeTheme: false,
    });
    try {
      await navigator.clipboard.writeText(css);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = css;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    showToast('Copied CSS variables to clipboard');
  }, [palette, typography, systemName, showToast]);

  const handleChangeColor = (role: PaletteRole, hex: string) => {
    pushHistory();
    setPalette((prev) => ({ ...prev, [role]: normalizeHex(hex) }));
    setActivePresetId(null);
  };

  const handleToggleLock = (role: PaletteRole) => {
    setLockedRoles((prev) => ({ ...prev, [role]: !prev[role] }));
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = PALETTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    pushHistory();
    setPalette({ ...preset.colors });
    setActivePresetId(preset.id);
    setSystemName(preset.name);
    setLockedRoles({});
  };

  const handleGenerateHarmony = () => {
    pushHistory();
    const isDark = !isLightColor(palette.background);
    // Pick a fresh vibrant hue while respecting locked colors
    const seedHex = lockedRoles.primary
      ? palette.primary
      : `#${Math.floor(Math.random() * 0xffffff)
          .toString(16)
          .padStart(6, '0')}`;
    const generated = generateHarmonyPalette(
      seedHex,
      harmonyMode,
      isDark,
      lockedRoles,
      palette
    );
    setPalette(generated);
    setActivePresetId(null);
    setSystemName(`Custom ${harmonyMode.charAt(0).toUpperCase() + harmonyMode.slice(1)}`);
  };

  const handleInvertPaletteMode = () => {
    pushHistory();
    const targetMode = isLightColor(palette.background) ? 'dark' : 'light';
    setPalette(deriveInvertedVariant(palette, targetMode));
    setActivePresetId(null);
    showToast(`Switched preview palette to ${targetMode} variant`);
  };

  const handleSelectPairing = (pairing: FontPairing) => {
    pushHistory();
    setTypography((prev) => ({
      ...prev,
      pairingId: pairing.id,
      displayFont: pairing.displayFont,
      bodyFont: pairing.bodyFont,
      monoFont: pairing.monoFont,
      displayWeight: pairing.displayWeight,
      headingTracking: pairing.headingTracking,
      bodyLineHeight: pairing.bodyLineHeight,
    }));
  };

  const handleChangeTypography = (patch: Partial<TypographyConfig>) => {
    setTypography((prev) => ({ ...prev, ...patch }));
  };

  const handleAutoFixPair = (pair: ContrastAuditPair, targetRatio: number) => {
    if (!pair.fixTarget) return;
    pushHistory();
    const targetRole = pair.fixTarget;
    // If fixing a fill color against auto-chosen ink (e.g., primary button text)
    if (pair.fgRole === 'onPrimary' || pair.fgRole === 'onSecondary' || pair.fgRole === 'onAccent') {
      const fixedBg = autoFixContrast(pair.bgHex, pair.fgHex, targetRatio);
      setPalette((prev) => ({ ...prev, [targetRole]: fixedBg }));
      showToast(`Adjusted ${targetRole} to ${targetRatio}:1 contrast`);
      return;
    }
    const fixedFg = autoFixContrast(pair.fgHex, pair.bgHex, targetRatio);
    setPalette((prev) => ({ ...prev, [targetRole]: fixedFg }));
    showToast(`Adjusted ${targetRole} to meet ${targetRatio}:1 contrast`);
  };

  const handleFixAllFailing = () => {
    pushHistory();
    let updated = { ...palette };
    const currentAudit = buildAuditPairs(updated);
    let fixes = 0;

    for (const pair of currentAudit) {
      if (pair.isLargeOrUi || pair.evaluation.ratio >= pair.requiredAA || !pair.fixTarget) continue;
      if (pair.fgRole === 'onPrimary' || pair.fgRole === 'onSecondary' || pair.fgRole === 'onAccent') {
        updated[pair.fixTarget] = autoFixContrast(
          updated[pair.bgRole],
          pair.fgHex,
          pair.requiredAA
        );
      } else {
        updated[pair.fixTarget] = autoFixContrast(
          updated[pair.fixTarget],
          updated[pair.bgRole],
          pair.requiredAA
        );
      }
      fixes += 1;
    }

    setPalette(updated);
    setActivePresetId(null);
    showToast(`Fixed ${fixes} failing contrast pair${fixes === 1 ? '' : 's'}`);
  };

  const handleSaveCurrentSystem = (name: string) => {
    const now = new Date().toISOString();
    const entry: SavedSystem = {
      id: `sys-${Date.now()}`,
      name,
      createdAt: now,
      updatedAt: now,
      mode: isLightColor(palette.background) ? 'light' : 'dark',
      colors: { ...palette },
      typography: { ...typography },
    };
    setSavedSystems((prev) => [entry, ...prev]);
    setSystemName(name);
    showToast(`Saved "${name}"`);
  };

  const handleLoadSystem = (sys: SavedSystem) => {
    pushHistory();
    setPalette({ ...sys.colors });
    setTypography({ ...sys.typography });
    setSystemName(sys.name);
    setActivePresetId(null);
    setActiveView('preview');
    showToast(`Loaded "${sys.name}"`);
  };

  const handleRenameSystem = (id: string, name: string) => {
    setSavedSystems((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name, updatedAt: new Date().toISOString() } : s))
    );
    showToast(`Renamed to "${name}"`);
  };

  const handleDuplicateSystem = (id: string) => {
    const target = savedSystems.find((s) => s.id === id);
    if (!target) return;
    const now = new Date().toISOString();
    const copy: SavedSystem = {
      ...target,
      id: `sys-${Date.now()}`,
      name: `${target.name} Copy`,
      createdAt: now,
      updatedAt: now,
      colors: { ...target.colors },
      typography: { ...target.typography },
    };
    setSavedSystems((prev) => [copy, ...prev]);
    showToast(`Duplicated "${target.name}"`);
  };

  const handleDeleteSystem = (id: string) => {
    const target = savedSystems.find((s) => s.id === id);
    setSavedSystems((prev) => prev.filter((s) => s.id !== id));
    if (target) showToast(`Deleted "${target.name}"`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f2] dark:bg-[#0e0f12] text-zinc-900 dark:text-zinc-100">
      <StudioHeader
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenExport={() => setExportOpen(true)}
        failingCount={failingCount}
        savedCount={savedSystems.length}
      />

      {/* Compact Mobile Controls Disclosure (keeps preview cards above the fold on mobile) */}
      <div className="lg:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setMobileInspectorOpen((o) => !o)}
          aria-expanded={mobileInspectorOpen}
          className="w-full flex items-center justify-between gap-3 text-xs font-semibold text-zinc-900 dark:text-zinc-100"
        >
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
            <span>Customize palette &amp; type</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span
                className="w-3.5 h-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: palette.background }}
              />
              <span
                className="w-3.5 h-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: palette.primary }}
              />
              <span
                className="w-3.5 h-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: palette.accent }}
              />
            </span>
            {mobileInspectorOpen ? (
              <ChevronUp className="w-4 h-4 text-zinc-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-500" />
            )}
          </span>
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row min-w-0">
        <div className={mobileInspectorOpen ? 'block lg:block' : 'hidden lg:block'}>
          <InspectorSidebar
            palette={palette}
            activePresetId={activePresetId}
            lockedRoles={lockedRoles}
            harmonyMode={harmonyMode}
            typography={typography}
            studioDarkChrome={studioDarkChrome}
            canUndo={past.length > 0}
            canRedo={future.length > 0}
            onChangeColor={handleChangeColor}
            onToggleLock={handleToggleLock}
            onSelectPreset={handleSelectPreset}
            onChangeHarmonyMode={setHarmonyMode}
            onGenerateHarmony={handleGenerateHarmony}
            onInvertPaletteMode={handleInvertPaletteMode}
            onSelectPairing={handleSelectPairing}
            onChangeTypography={handleChangeTypography}
            onToggleStudioChrome={() => setStudioDarkChrome((d) => !d)}
            onCopyHex={handleCopyHex}
            onUndo={handleUndo}
            onRedo={handleRedo}
          />
        </div>

        <main className="flex-1 min-w-0 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'preview' && (
                <PreviewStage
                  palette={palette}
                  typography={typography}
                  cvdMode={cvdMode}
                  activeSystemName={systemName}
                  onChangeCvdMode={setCvdMode}
                  onJumpToContrast={() => setActiveView('contrast')}
                  onCopyQuickCss={handleCopyQuickCss}
                  onSaveSystemPrompt={() => setActiveView('saved')}
                  onCopyHex={handleCopyHex}
                />
              )}

              {activeView === 'contrast' && (
                <ContrastAuditView
                  palette={palette}
                  cvdMode={cvdMode}
                  onChangeCvdMode={setCvdMode}
                  onAutoFixPair={handleAutoFixPair}
                  onFixAllFailing={handleFixAllFailing}
                />
              )}

              {activeView === 'scale' && (
                <TypeScaleView
                  palette={palette}
                  typography={typography}
                  onChangeSpecimenText={(text) =>
                    handleChangeTypography({ specimenText: text })
                  }
                />
              )}

              {activeView === 'saved' && (
                <SavedSystemsView
                  savedSystems={savedSystems}
                  onLoadSystem={handleLoadSystem}
                  onSaveCurrent={handleSaveCurrentSystem}
                  onRenameSystem={handleRenameSystem}
                  onDuplicateSystem={handleDuplicateSystem}
                  onDeleteSystem={handleDeleteSystem}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        palette={palette}
        typography={typography}
        systemName={systemName}
      />

      {/* Transient Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-xs font-medium shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
