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
import ImportModal from './ImportModal';
import {
  autoFixContrast,
  deriveInvertedVariant,
  generateHarmonyPalette,
  isLightColor,
  normalizeHex,
} from '@/lib/color';
import { buildAuditPairs, buildCssVariables } from '@/lib/export';
import type { ParsedCssTokensResult } from '@/lib/import-css';
import { getPresetDualThemes, INITIAL_SAVED_SYSTEMS, PALETTE_PRESETS } from '@/lib/presets';
import { decodeSystemFromHash, encodeSystemToHash } from '@/lib/share';
import {
  buildGoogleFontsUrl,
  DEFAULT_TYPOGRAPHY,
  normalizeTypographyConfig,
} from '@/lib/typography';
import type {
  ColorBlindMode,
  ColorPalette,
  ContrastAuditPair,
  DualThemePalette,
  FontPairing,
  HarmonyMode,
  PaletteRole,
  PreviewThemeView,
  PreviewViewport,
  SavedSystem,
  StudioView,
  ThemeMode,
  TypographyConfig,
} from '@/lib/types';

const STORAGE_SAVED_KEY = 'swatch_scale_saved_v1';
const STORAGE_ACTIVE_KEY = 'swatch_scale_active_v2';
const MAX_HISTORY = 30;

interface WorkspaceSnapshot {
  themes: DualThemePalette;
  editingTheme: ThemeMode;
  typography: TypographyConfig;
  activePresetId: string | null;
  systemName: string;
}

const DEFAULT_SNAPSHOT: WorkspaceSnapshot = {
  themes: getPresetDualThemes(PALETTE_PRESETS[0]),
  editingTheme: 'light',
  typography: { ...DEFAULT_TYPOGRAPHY },
  activePresetId: PALETTE_PRESETS[0].id,
  systemName: PALETTE_PRESETS[0].name,
};

function cloneThemes(themes: DualThemePalette): DualThemePalette {
  return {
    light: { ...themes.light },
    dark: { ...themes.dark },
  };
}

export default function SwatchStudio() {
  const [activeView, setActiveView] = useState<StudioView>('preview');
  const [themes, setThemes] = useState<DualThemePalette>(DEFAULT_SNAPSHOT.themes);
  const [editingTheme, setEditingTheme] = useState<ThemeMode>(DEFAULT_SNAPSHOT.editingTheme);
  const [previewThemeView, setPreviewThemeView] = useState<PreviewThemeView>('light');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [typography, setTypography] = useState<TypographyConfig>(DEFAULT_SNAPSHOT.typography);
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_SNAPSHOT.activePresetId);
  const [systemName, setSystemName] = useState<string>(DEFAULT_SNAPSHOT.systemName);
  const [lockedRoles, setLockedRoles] = useState<Partial<Record<PaletteRole, boolean>>>({});
  const [harmonyMode, setHarmonyMode] = useState<HarmonyMode>('analogous');
  const [cvdMode, setCvdMode] = useState<ColorBlindMode>('normal');
  const [savedSystems, setSavedSystems] = useState<SavedSystem[]>(INITIAL_SAVED_SYSTEMS);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [studioDarkChrome, setStudioDarkChrome] = useState(false);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [past, setPast] = useState<WorkspaceSnapshot[]>([]);
  const [future, setFuture] = useState<WorkspaceSnapshot[]>([]);
  const toastTimer = useRef<number | null>(null);

  const activePalette = themes[editingTheme];

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Hydrate from URL share hash (priority) or localStorage
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawSaved = window.localStorage.getItem(STORAGE_SAVED_KEY);
        if (rawSaved) {
          const parsed = JSON.parse(rawSaved) as SavedSystem[];
          if (Array.isArray(parsed)) setSavedSystems(parsed);
        }

        const shared = decodeSystemFromHash(window.location.hash);
        if (shared) {
          setThemes(shared.themes);
          setTypography(shared.typography);
          setSystemName(shared.systemName);
          setActivePresetId(null);
          showToast(`Loaded shared system "${shared.systemName}"`);
          setHydrated(true);
          return;
        }

        const rawActive = window.localStorage.getItem(STORAGE_ACTIVE_KEY);
        if (rawActive) {
          const parsed = JSON.parse(rawActive) as Partial<WorkspaceSnapshot>;
          if (parsed.themes?.light && parsed.themes?.dark && parsed.typography) {
            setThemes(parsed.themes);
            setEditingTheme(parsed.editingTheme === 'dark' ? 'dark' : 'light');
            setTypography(normalizeTypographyConfig(parsed.typography));
            setActivePresetId(parsed.activePresetId ?? null);
            setSystemName(parsed.systemName || 'Custom System');
          }
        }
      } catch {
        // Ignore malformed URL hash or storage
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [showToast]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedSystems));
    } catch {
      // ignore storage quota
    }
  }, [savedSystems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: WorkspaceSnapshot = {
        themes,
        editingTheme,
        typography,
        activePresetId,
        systemName,
      };
      window.localStorage.setItem(STORAGE_ACTIVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
  }, [themes, editingTheme, typography, activePresetId, systemName, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    if (studioDarkChrome) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [studioDarkChrome]);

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
      { themes: cloneThemes(themes), editingTheme, typography: { ...typography }, activePresetId, systemName },
    ]);
    setFuture([]);
  }, [themes, editingTheme, typography, activePresetId, systemName]);

  const handleUndo = useCallback(() => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((prev) => prev.slice(0, -1));
    setFuture((prev) => [
      { themes: cloneThemes(themes), editingTheme, typography: { ...typography }, activePresetId, systemName },
      ...prev,
    ]);
    setThemes(previous.themes);
    setEditingTheme(previous.editingTheme);
    setTypography(previous.typography);
    setActivePresetId(previous.activePresetId);
    setSystemName(previous.systemName);
  }, [past, themes, editingTheme, typography, activePresetId, systemName]);

  const handleRedo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setPast((prev) => [
      ...prev,
      { themes: cloneThemes(themes), editingTheme, typography: { ...typography }, activePresetId, systemName },
    ]);
    setThemes(next.themes);
    setEditingTheme(next.editingTheme);
    setTypography(next.typography);
    setActivePresetId(next.activePresetId);
    setSystemName(next.systemName);
  }, [future, themes, editingTheme, typography, activePresetId, systemName]);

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

  const totalFailingCount = useMemo(() => {
    const lightFail = buildAuditPairs(themes.light).filter(
      (p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA
    ).length;
    const darkFail = buildAuditPairs(themes.dark).filter(
      (p) => !p.isLargeOrUi && p.evaluation.ratio < p.requiredAA
    ).length;
    return lightFail + darkFail;
  }, [themes]);

  const handleCopyHex = useCallback(
    async (hex: string, label?: string) => {
      const normalized = normalizeHex(hex);
      try {
        await navigator.clipboard.writeText(normalized);
      } catch {
        // ignore fallback
      }
      showToast(`Copied ${label ? `${label} ` : ''}${normalized}`);
    },
    [showToast]
  );

  const handleCopyQuickCss = useCallback(async () => {
    const css = buildCssVariables(themes.light, typography, {
      systemName,
      includeShades: true,
      includeOppositeTheme: true,
      themes,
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
    showToast('Copied dual-theme CSS variables');
  }, [themes, typography, systemName, showToast]);

  const handleShareLink = useCallback(async () => {
    const hash = encodeSystemToHash(systemName, themes, typography);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, '', hash);
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    showToast('Copied shareable system link');
  }, [systemName, themes, typography, showToast]);

  const handleApplyImport = (parsed: ParsedCssTokensResult) => {
    pushHistory();
    setThemes((prev) => {
      const nextLight: ColorPalette = { ...prev.light, ...parsed.light };
      const hasDark = Object.keys(parsed.dark).length > 0;
      const nextDark: ColorPalette = hasDark
        ? { ...prev.dark, ...parsed.dark }
        : Object.keys(parsed.light).length > 0
        ? deriveInvertedVariant(nextLight, 'dark')
        : prev.dark;
      return { light: nextLight, dark: nextDark };
    });
    if (Object.keys(parsed.typography).length > 0) {
      setTypography((prev) => ({ ...prev, ...parsed.typography }));
    }
    setActivePresetId(null);
    setSystemName('Imported CSS System');
    showToast(
      `Imported ${parsed.matchedColors} color${parsed.matchedColors === 1 ? '' : 's'}${
        parsed.matchedFonts > 0 ? ` and ${parsed.matchedFonts} font(s)` : ''
      }`
    );
  };

  const handleChangeEditingTheme = (mode: ThemeMode) => {
    setEditingTheme(mode);
    if (previewThemeView !== 'split') {
      setPreviewThemeView(mode);
    }
  };

  const handleChangePreviewThemeView = (view: PreviewThemeView) => {
    setPreviewThemeView(view);
    if (view === 'light' || view === 'dark') {
      setEditingTheme(view);
    }
  };

  const handleChangeColor = (role: PaletteRole, hex: string) => {
    pushHistory();
    setThemes((prev) => ({
      ...prev,
      [editingTheme]: { ...prev[editingTheme], [role]: normalizeHex(hex) },
    }));
    setActivePresetId(null);
  };

  const handleToggleLock = (role: PaletteRole) => {
    setLockedRoles((prev) => ({ ...prev, [role]: !prev[role] }));
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = PALETTE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    pushHistory();
    setThemes(getPresetDualThemes(preset));
    setEditingTheme(preset.mode);
    if (previewThemeView !== 'split') {
      setPreviewThemeView(preset.mode);
    }
    setActivePresetId(preset.id);
    setSystemName(preset.name);
    setLockedRoles({});
  };

  const handleGenerateHarmony = () => {
    pushHistory();
    const isDark = editingTheme === 'dark';
    const seedHex = lockedRoles.primary
      ? activePalette.primary
      : `#${Math.floor(Math.random() * 0xffffff)
          .toString(16)
          .padStart(6, '0')}`;
    const generated = generateHarmonyPalette(
      seedHex,
      harmonyMode,
      isDark,
      lockedRoles,
      activePalette
    );
    const companionMode: ThemeMode = isDark ? 'light' : 'dark';
    const companion = deriveInvertedVariant(generated, companionMode);
    setThemes(
      isDark
        ? { light: companion, dark: generated }
        : { light: generated, dark: companion }
    );
    setActivePresetId(null);
    setSystemName(`Custom ${harmonyMode.charAt(0).toUpperCase() + harmonyMode.slice(1)}`);
  };

  const handleSyncOppositeTheme = () => {
    pushHistory();
    const targetMode: ThemeMode = editingTheme === 'light' ? 'dark' : 'light';
    setThemes((prev) => ({
      ...prev,
      [targetMode]: deriveInvertedVariant(prev[editingTheme], targetMode),
    }));
    showToast(`Derived ${targetMode} theme from ${editingTheme}`);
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
    if (pair.fgRole === 'onPrimary' || pair.fgRole === 'onSecondary' || pair.fgRole === 'onAccent') {
      const fixedBg = autoFixContrast(pair.bgHex, pair.fgHex, targetRatio);
      setThemes((prev) => ({
        ...prev,
        [editingTheme]: { ...prev[editingTheme], [targetRole]: fixedBg },
      }));
    } else {
      const fixedFg = autoFixContrast(pair.fgHex, pair.bgHex, targetRatio);
      setThemes((prev) => ({
        ...prev,
        [editingTheme]: { ...prev[editingTheme], [targetRole]: fixedFg },
      }));
    }
    showToast(`Adjusted ${editingTheme} ${targetRole} to ${targetRatio}:1 contrast`);
  };

  const handleFixAllFailing = () => {
    pushHistory();
    const updated = { ...themes[editingTheme] };
    const currentAudit = buildAuditPairs(updated);
    let fixes = 0;

    for (const pair of currentAudit) {
      if (pair.isLargeOrUi || pair.evaluation.ratio >= pair.requiredAA || !pair.fixTarget) continue;
      if (pair.fgRole === 'onPrimary' || pair.fgRole === 'onSecondary' || pair.fgRole === 'onAccent') {
        updated[pair.fixTarget] = autoFixContrast(updated[pair.bgRole], pair.fgHex, pair.requiredAA);
      } else {
        updated[pair.fixTarget] = autoFixContrast(updated[pair.fixTarget], updated[pair.bgRole], pair.requiredAA);
      }
      fixes += 1;
    }

    setThemes((prev) => ({ ...prev, [editingTheme]: updated }));
    setActivePresetId(null);
    showToast(`Fixed ${fixes} failing ${editingTheme} contrast pair${fixes === 1 ? '' : 's'}`);
  };

  const handleSaveCurrentSystem = (name: string) => {
    const now = new Date().toISOString();
    const entry: SavedSystem = {
      id: `sys-${Date.now()}`,
      name,
      createdAt: now,
      updatedAt: now,
      mode: editingTheme,
      colors: { ...themes[editingTheme] },
      themes: cloneThemes(themes),
      typography: { ...typography },
    };
    setSavedSystems((prev) => [entry, ...prev]);
    setSystemName(name);
    showToast(`Saved "${name}"`);
  };

  const handleLoadSystem = (sys: SavedSystem) => {
    pushHistory();
    const loadedThemes: DualThemePalette = sys.themes
      ? cloneThemes(sys.themes)
      : isLightColor(sys.colors.background)
      ? { light: { ...sys.colors }, dark: deriveInvertedVariant(sys.colors, 'dark') }
      : { light: deriveInvertedVariant(sys.colors, 'light'), dark: { ...sys.colors } };
    setThemes(loadedThemes);
    setEditingTheme(sys.mode);
    if (previewThemeView !== 'split') {
      setPreviewThemeView(sys.mode);
    }
    setTypography(normalizeTypographyConfig(sys.typography));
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
      themes: target.themes ? cloneThemes(target.themes) : undefined,
      typography: normalizeTypographyConfig(target.typography),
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
        failingCount={totalFailingCount}
        savedCount={savedSystems.length}
      />

      {/* Mobile Controls Disclosure */}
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
                style={{ backgroundColor: activePalette.background }}
              />
              <span
                className="w-3.5 h-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: activePalette.primary }}
              />
              <span
                className="w-3.5 h-3.5 rounded-sm border border-black/15"
                style={{ backgroundColor: activePalette.accent }}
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
            palette={activePalette}
            editingTheme={editingTheme}
            activePresetId={activePresetId}
            lockedRoles={lockedRoles}
            harmonyMode={harmonyMode}
            typography={typography}
            studioDarkChrome={studioDarkChrome}
            canUndo={past.length > 0}
            canRedo={future.length > 0}
            onChangeEditingTheme={handleChangeEditingTheme}
            onChangeColor={handleChangeColor}
            onToggleLock={handleToggleLock}
            onSelectPreset={handleSelectPreset}
            onChangeHarmonyMode={setHarmonyMode}
            onGenerateHarmony={handleGenerateHarmony}
            onSyncOppositeTheme={handleSyncOppositeTheme}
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
                  themes={themes}
                  editingTheme={editingTheme}
                  previewThemeView={previewThemeView}
                  previewViewport={previewViewport}
                  typography={typography}
                  cvdMode={cvdMode}
                  activeSystemName={systemName}
                  onChangePreviewThemeView={handleChangePreviewThemeView}
                  onChangePreviewViewport={setPreviewViewport}
                  onChangeCvdMode={setCvdMode}
                  onJumpToContrast={() => setActiveView('contrast')}
                  onCopyQuickCss={handleCopyQuickCss}
                  onOpenImport={() => setImportOpen(true)}
                  onShareLink={handleShareLink}
                  onSaveSystemPrompt={() => setActiveView('saved')}
                  onCopyHex={handleCopyHex}
                />
              )}

              {activeView === 'contrast' && (
                <ContrastAuditView
                  themes={themes}
                  editingTheme={editingTheme}
                  cvdMode={cvdMode}
                  onChangeEditingTheme={handleChangeEditingTheme}
                  onChangeCvdMode={setCvdMode}
                  onAutoFixPair={handleAutoFixPair}
                  onFixAllFailing={handleFixAllFailing}
                />
              )}

              {activeView === 'scale' && (
                <TypeScaleView
                  palette={activePalette}
                  typography={typography}
                  previewViewport={previewViewport}
                  onChangePreviewViewport={setPreviewViewport}
                  onChangeSpecimenText={(text) => handleChangeTypography({ specimenText: text })}
                  onToggleFluid={(enabled) => handleChangeTypography({ fluidEnabled: enabled })}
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
        themes={themes}
        typography={typography}
        systemName={systemName}
      />

      <ImportModal
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onApply={handleApplyImport}
      />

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
