// components/layout/ThemeToggle.tsx
'use client';

import { useEffect, useState } from 'react';
import { getStoredTheme, applyTheme, saveTheme, nextTheme, type Theme } from '@/lib/theme';

const ICONS: Record<Theme, string> = {
  light: '☀',
  dark: '☾',
  system: '◐',
};

const LABELS: Record<Theme, string> = {
  light: 'Light theme',
  dark: 'Dark theme',
  system: 'System theme',
};

export function ThemeToggle() {
  const [theme, setThemeState] = useState<Theme>('system');
  const [mounted, setMounted] = useState(false);

  // Sync with the inline script's applied theme on mount.
  // The inline script sets data-theme before paint, so we read what's there.
  useEffect(() => {
    setThemeState(getStoredTheme());
    setMounted(true);
  }, []);

  function onClick() {
    const next = nextTheme(theme);
    setThemeState(next);
    applyTheme(next);
    saveTheme(next);
  }

  // Avoid hydration mismatch: the inline script already set the attribute,
  // but React renders 'system' on the server. Render nothing until mounted.
  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Theme toggle"
        className="inline-flex h-11 w-11 items-center justify-center rounded-md text-panel-muted"
      >
        <span aria-hidden="true">◐</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${LABELS[theme]} — click to change`}
      title={LABELS[theme]}
      className="inline-flex h-11 w-11 items-center justify-center rounded-md text-panel-muted hover:text-panel-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-panel-num"
    >
      <span aria-hidden="true">{ICONS[theme]}</span>
    </button>
  );
}