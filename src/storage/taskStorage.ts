import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskPriority, TaskStatus } from '../types/task';

export const TASKS_STORAGE_KEY = '@campus-planner/tasks';

interface LegacyTask {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  isCompleted?: boolean;
  status?: TaskStatus;
  createdAt?: string;
  updatedAt?: string;
  dueDate?: string | null;
}

export async function getStoredTasks(): Promise<Task[] | null> {
  try {
    const raw = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const migrated: Task[] = parsed.map((item: LegacyTask, index: number) => {
      let status: TaskStatus = 'active';
      if (item.status === 'active' || item.status === 'completed') {
        status = item.status;
      } else if (typeof item.isCompleted === 'boolean') {
        status = item.isCompleted ? 'completed' : 'active';
      }

      const createdAt =
        typeof item.createdAt === 'string' && item.createdAt
          ? item.createdAt
          : new Date(Date.now() - index * 86400000).toISOString();

      const updatedAt =
        typeof item.updatedAt === 'string' && item.updatedAt
          ? item.updatedAt
          : createdAt;

      return {
        id: String(item.id),
        title: String(item.title || ''),
        subject: String(item.subject || ''),
        priority:
          item.priority === 'high' || item.priority === 'low'
            ? item.priority
            : 'medium',
        status,
        createdAt,
        updatedAt,
        dueDate: typeof item.dueDate === 'string' && item.dueDate ? item.dueDate : null,
      };
    });

    return migrated;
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
