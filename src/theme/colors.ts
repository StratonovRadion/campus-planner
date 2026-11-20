export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryText: string;
  secondary: string;
  secondaryText: string;
  inputBg: string;
  danger: string;
  dangerText: string;
  success: string;
  successText: string;
  warning: string;
  warningText: string;
  emptyBg: string;
  statBg: string;
  filterInactiveBg: string;
  badgeBg: string;
  disabledBg: string;
  disabledText: string;
}

export const lightColors: ThemeColors = {
  background: '#f8f9fa',
  card: '#ffffff',
  text: '#111827',
  textSecondary: '#6b7280',
  border: '#e5e7eb',
  primary: '#2563eb',
  primaryText: '#ffffff',
  secondary: '#f3f4f6',
  secondaryText: '#374151',
  inputBg: '#ffffff',
  danger: '#dc2626',
  dangerText: '#ffffff',
  success: '#16a34a',
  successText: '#ffffff',
  warning: '#d97706',
  warningText: '#ffffff',
  emptyBg: '#ffffff',
  statBg: '#ffffff',
  filterInactiveBg: '#f3f4f6',
  badgeBg: '#eff6ff',
  disabledBg: '#e5e7eb',
  disabledText: '#9ca3af',
};

export const darkColors: ThemeColors = {
  background: '#111827',
  card: '#1f2937',
  text: '#f9fafb',
  textSecondary: '#9ca3af',
  border: '#374151',
  primary: '#3b82f6',
  primaryText: '#ffffff',
  secondary: '#2d3748',
  secondaryText: '#e5e7eb',
  inputBg: '#1f2937',
  danger: '#ef4444',
  dangerText: '#ffffff',
  success: '#22c55e',
  successText: '#ffffff',
  warning: '#f59e0b',
  warningText: '#ffffff',
  emptyBg: '#1f2937',
  statBg: '#1f2937',
  filterInactiveBg: '#374151',
  badgeBg: '#1e293b',
  disabledBg: '#374151',
  disabledText: '#6b7280',
};

// Aliases for backward compatibility
export const LIGHT_THEME = lightColors;
export const DARK_THEME = darkColors;
