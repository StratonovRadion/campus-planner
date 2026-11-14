import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeMode, ThemeColors, LIGHT_THEME, DARK_THEME } from '../types/theme';
import { getStoredTheme, setStoredTheme } from '../storage/themeStorage';

interface ThemeContextType {
  theme: ThemeMode;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => Promise<void>;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await getStoredTheme();
        if (savedTheme) {
          setThemeState(savedTheme);
        }
      } catch (err) {
        console.error('Не удалось загрузить тему:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadTheme();
  }, []);

  const handleSetTheme = async (mode: ThemeMode) => {
    setThemeState(mode);
    await setStoredTheme(mode);
  };

  const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors,
        setTheme: handleSetTheme,
        isLoading,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme должен использоваться внутри ThemeProvider');
  }
  return context;
}
