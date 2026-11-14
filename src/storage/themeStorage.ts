import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../types/theme';

export const THEME_STORAGE_KEY = '@campus-planner/theme';

export async function getStoredTheme(): Promise<ThemeMode | null> {
  try {
    const value = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') {
      return value;
    }
    return null;
  } catch (error) {
    console.error('Ошибка при загрузке темы из AsyncStorage:', error);
    return null;
  }
}

export async function setStoredTheme(theme: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.error('Ошибка при сохранении темы в AsyncStorage:', error);
  }
}
