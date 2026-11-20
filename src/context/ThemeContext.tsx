import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ThemeMode } from '../types/theme';
import { ThemeColors, lightColors, darkColors } from '../theme/colors';
import { getStoredTheme, setStoredTheme } from '../storage/themeStorage';

export interface ThemeContextType {
  theme: ThemeMode;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => Promise<void>;
  isLoading: boolean;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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

  const colors = theme === 'dark' ? darkColors : lightColors;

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
