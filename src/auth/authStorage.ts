import * as SecureStore from 'expo-secure-store';

export const ACCESS_TOKEN_STORAGE_KEY = 'campus-planner.access-tokenRAD';

export async function saveToken(token: string): Promise<void> {
  try {
    const isAvailable = await SecureStore.isAvailableAsync();
    if (!isAvailable) return;
    await SecureStore.setItemAsync(ACCESS_TOKEN_STORAGE_KEY, token);
  } catch (error) {
    console.error('Ошибка при сохранении токена в SecureStore:', error);
  }
}

export async function readToken(): Promise<string | null> {
  try {
    const isAvailable = await SecureStore.isAvailableAsync();
    if (!isAvailable) return null;
    return await SecureStore.getItemAsync(ACCESS_TOKEN_STORAGE_KEY);
  } catch (error) {
    console.error('Ошибка при чтении токена из SecureStore:', error);
    return null;
  }
}

export async function removeToken(): Promise<void> {
  try {
    const isAvailable = await SecureStore.isAvailableAsync();
    if (!isAvailable) return;
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_STORAGE_KEY);
  } catch (error) {
    console.error('Ошибка при удалении токена из SecureStore:', error);
  }
}
