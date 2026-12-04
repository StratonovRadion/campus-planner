import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskFormData, TaskPriority } from '../types/task';

export const DRAFT_STORAGE_KEY = '@campus-planner/task-draft';

export async function getTaskDraft(): Promise<TaskFormData | null> {
  try {
    const raw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const priority: TaskPriority =
        parsed.priority === 'low' || parsed.priority === 'high'
          ? parsed.priority
          : 'medium';

      return {
        title: typeof parsed.title === 'string' ? parsed.title : '',
        subject: typeof parsed.subject === 'string' ? parsed.subject : '',
        priority,
        dueDate: typeof parsed.dueDate === 'string' && parsed.dueDate ? parsed.dueDate : null,
      };
    }
    return null;
  } catch (error) {
    console.error('Ошибка при чтении черновика задачи:', error);
    return null;
  }
}

export async function saveTaskDraft(draft: TaskFormData): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    console.error('Ошибка при сохранении черновика задачи:', error);
  }
}

export async function clearTaskDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    console.error('Ошибка при удалении черновика задачи:', error);
  }
}
