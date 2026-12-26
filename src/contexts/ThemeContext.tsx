import React, { createContext, useContext, useEffect, useState } from 'react';
import { THEMES } from '../constants/themes';
import type { ThemeId } from '../types';

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const THEME_STORAGE_KEY = 'your2027:theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    return saved && THEMES[saved] ? saved : 'blush-lavender';
  });

  useEffect(() => {
    const palette = THEMES[themeId] ?? THEMES['blush-lavender'];
    const root = document.documentElement;
    Object.entries(palette.vars).forEach(([prop, value]) => {
      root.style.setProperty(prop, value);
    });
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
  }, [themeId]);

  const setThemeId = (id: ThemeId) => {
    if (THEMES[id]) {
      setThemeIdState(id);
    }
  };

  return (
    <ThemeContext.Provider value={{ themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
