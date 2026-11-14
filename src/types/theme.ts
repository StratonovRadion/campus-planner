export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  inputBg: string;
  danger: string;
  success: string;
  emptyBg: string;
  statBg: string;
  filterInactiveBg: string;
}

export const LIGHT_THEME: ThemeColors = {
  background: '#ffffff',
  card: '#ffffff',
  text: '#111111',
  textSecondary: '#666666',
  border: '#dddddd',
  primary: '#1976d2',
  inputBg: '#ffffff',
  danger: '#c62828',
  success: '#2e7d32',
  emptyBg: '#fafafa',
  statBg: '#fafafa',
  filterInactiveBg: '#f5f5f5',
};

export const DARK_THEME: ThemeColors = {
  background: '#121212',
  card: '#1e1e1e',
  text: '#f5f5f5',
  textSecondary: '#aaaaaa',
  border: '#333333',
  primary: '#2196f3',
  inputBg: '#242424',
  danger: '#ef5350',
  success: '#4caf50',
  emptyBg: '#1e1e1e',
  statBg: '#1e1e1e',
  filterInactiveBg: '#2a2a2a',
};
