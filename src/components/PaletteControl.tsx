'use client';

import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { useI18n } from '@/i18n/I18nProvider';
import { MODES, type Mode } from '@/theme/engine';
import { useTheme } from '@/theme/ThemeProvider';
import { IconMonitor, IconMoon, IconPalette, IconPause, IconPlay, IconSun } from './icons';

/** True when focus came from the keyboard (:focus-visible), not from a mouse click. */
function hasKeyboardFocus(element: HTMLElement): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return false;
  }
}

function ModeIcon({ mode }: { mode: Mode }) {
  if (mode === 'night') return <IconMoon className="h-4 w-4" />;
  if (mode === 'day') return <IconSun className="h-4 w-4" />;
  return <IconMonitor className="h-4 w-4" />;
}

export function PaletteControl() {
  const { messages } = useI18n();
  const t = messages.palette;
  const paletteText: Record<string, { name: string; tagline: string }> = {
    obsidian: { name: t.obsidianName, tagline: t.obsidianTagline },
    emerald: { name: t.emeraldName, tagline: t.emeraldTagline },
    sapphire: { name: t.sapphireName, tagline: t.sapphireTagline },
    amethyst: { name: t.amethystName, tagline: t.amethystTagline },
    copper: { name: t.copperName, tagline: t.copperTagline },
  };
  const modeLabels: Record<Mode, string> = { night: t.night, day: t.day, system: t.device };
  const {
    palettes,
    activePalette,
    settings,
    resolvedMode,
    reducedMotion,
    paused,
    mounted,
    choosePalette,
    setMode,
    setAuto,
    togglePaused,
    setInteracting,
  } = useTheme();

  const [open, setOpen] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Hold automatic change while the panel is open or a keyboard user is inside this control.
  // Mouse clicks do not hold it, so pressing Resume resumes right away.
  useEffect(() => {
    setInteracting(open || keyboardFocus);
    return () => setInteracting(false);
  }, [open, keyboardFocus, setInteracting]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const autoOn = mounted && settings.auto && !reducedMotion;

  return (
    <div
      ref={rootRef}
      className="relative flex items-center gap-1.5"
      onFocus={(event: FocusEvent<HTMLDivElement>) =>
        setKeyboardFocus(hasKeyboardFocus(event.target as HTMLElement))
      }
      onBlur={() => setKeyboardFocus(false)}
    >
      {autoOn ? (
        <button
          type="button"
          onClick={togglePaused}
          aria-label={paused ? t.resume : t.pause}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-accent/60 hover:text-fg"
        >
          {paused ? <IconPlay className="h-4 w-4" /> : <IconPause className="h-4 w-4" />}
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t.trigger}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-fg transition hover:border-accent/60"
      >
        <IconPalette className="h-[18px] w-[18px]" />
        <span
          aria-hidden="true"
          className="absolute -end-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-bg bg-accent"
        />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={t.dialog}
          className="fixed inset-x-4 top-[4.75rem] z-50 rounded-3xl border border-line bg-surface p-5 shadow-2xl sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-3 sm:w-[21rem]"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{t.palette}</p>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {palettes.map((palette) => {
              const colors = palette[resolvedMode];
              const current = palette.id === activePalette;
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => choosePalette(palette.id)}
                  aria-pressed={current}
                  aria-label={`${paletteText[palette.id]?.name ?? palette.name}: ${paletteText[palette.id]?.tagline ?? palette.tagline}`}
                  title={paletteText[palette.id]?.name ?? palette.name}
                  className={`h-11 rounded-2xl border-2 transition ${
                    current ? 'border-accent' : 'border-line hover:border-accent/60'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${colors.bg} 0 50%, ${colors.accent} 50% 100%)`,
                  }}
                />
              );
            })}
          </div>
          <p className="mt-3 text-sm text-muted">
            {paletteText[activePalette]?.name ?? palettes.find((palette) => palette.id === activePalette)?.name}
          </p>

          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.25em] text-accent">{t.mode}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMode(mode)}
                aria-pressed={settings.mode === mode}
                className={`flex items-center justify-center gap-1.5 rounded-2xl border px-2 py-2 text-xs font-medium transition ${
                  settings.mode === mode
                    ? 'border-accent bg-accent/10 text-fg'
                    : 'border-line text-muted hover:text-fg'
                }`}
              >
                <ModeIcon mode={mode} />
                {modeLabels[mode]}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-4">
            <div>
              <p className="text-sm font-medium">{t.autoTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {reducedMotion ? t.autoReduced : t.autoOn}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.auto}
              aria-label={t.autoTitle}
              disabled={reducedMotion}
              onClick={() => setAuto(!settings.auto)}
              className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition disabled:opacity-40 ${
                settings.auto ? 'border-accent bg-accent' : 'border-line bg-surface-strong'
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${
                  settings.auto ? 'start-6 bg-accent-contrast' : 'start-0.5 bg-muted'
                }`}
              />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
