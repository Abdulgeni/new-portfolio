'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  CYCLE_MS,
  DEFAULT_SETTINGS,
  STORAGE_KEY,
  nextPalette,
  parseSettings,
  resolveMode,
  serializeSettings,
  type Mode,
  type Settings,
} from './engine';
import { PALETTES, type Palette, type PaletteId, type ResolvedMode } from './themes';

interface ThemeContextValue {
  palettes: readonly Palette[];
  /** The palette on screen right now. While automatic change runs, this moves on its own. */
  activePalette: PaletteId;
  /** What the visitor chose and what is saved. */
  settings: Settings;
  resolvedMode: ResolvedMode;
  reducedMotion: boolean;
  paused: boolean;
  /** True when automatic change is switched on and nothing is holding it back. */
  running: boolean;
  mounted: boolean;
  choosePalette: (id: PaletteId) => void;
  setMode: (mode: Mode) => void;
  setAuto: (on: boolean) => void;
  togglePaused: () => void;
  setInteracting: (on: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isTypingTarget(element: Element | null): boolean {
  return (
    element instanceof HTMLElement &&
    element.matches('input, textarea, select, [contenteditable="true"]')
  );
}

function readStoredSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    return parseSettings(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const emptySubscribe = () => () => {};

function useHydrated(): boolean {
  return useSyncExternalStore(emptySubscribe, () => true, () => false);
}

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    [query],
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mounted = useHydrated();
  const systemLight = useMediaQuery('(prefers-color-scheme: light)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  const [settings, setSettings] = useState<Settings>(readStoredSettings);
  const [active, setActive] = useState<PaletteId>(() => readStoredSettings().palette);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  const settingsRef = useRef(settings);

  const resolvedMode = resolveMode(settings.mode, systemLight);

  // Put the current palette and mode on <html>. The CSS does the rest.
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.setAttribute('data-palette', active);
    root.setAttribute('data-mode', resolvedMode);
  }, [mounted, active, resolvedMode]);

  const save = useCallback((next: Settings) => {
    settingsRef.current = next;
    setSettings(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, serializeSettings(next));
    } catch {
      /* storage can be unavailable (private mode); the choice still applies for this visit */
    }
  }, []);

  const choosePalette = useCallback(
    (id: PaletteId) => {
      setActive(id);
      save({ ...settingsRef.current, palette: id, auto: false });
    },
    [save],
  );

  const setMode = useCallback(
    (mode: Mode) => save({ ...settingsRef.current, mode }),
    [save],
  );

  const setAuto = useCallback(
    (on: boolean) => {
      if (on) setPaused(false);
      save({ ...settingsRef.current, auto: on });
    },
    [save],
  );

  const togglePaused = useCallback(() => setPaused((value) => !value), []);

  // Automatic change. It never runs when the device asks for reduced motion, while paused,
  // while the visitor is using the palette control, in a hidden tab, or while they type.
  const running = mounted && settings.auto && !reducedMotion && !paused && !interacting;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      if (isTypingTarget(document.activeElement)) return;
      setActive((current) => nextPalette(current));
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      palettes: PALETTES,
      activePalette: active,
      settings,
      resolvedMode,
      reducedMotion,
      paused,
      running,
      mounted,
      choosePalette,
      setMode,
      setAuto,
      togglePaused,
      setInteracting,
    }),
    [
      active,
      settings,
      resolvedMode,
      reducedMotion,
      paused,
      running,
      mounted,
      choosePalette,
      setMode,
      setAuto,
      togglePaused,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside <ThemeProvider>');
  return context;
}
