import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';

export const TASKS_STORAGE_KEY = '@campus-planner/tasks';

export async function getStoredTasks(): Promise<Task[] | null> {
  try {
    const raw = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return null;
  } catch (error) {
    console.error('Ошибка при чтении задач из AsyncStorage:', error);
    return null;
  }
}

export async function setStoredTasks(tasks: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Ошибка при сохранении задач в AsyncStorage:', error);
  }
}
