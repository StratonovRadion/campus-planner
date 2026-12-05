import { Task, TaskPriority, TaskSortOption, TaskStatus } from '../types/task';

export const PRIORITY_WEIGHTS: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  active: 'В процессе',
  completed: 'Выполнена',
};

export const SORT_LABELS: Record<TaskSortOption, string> = {
  default: 'По умолчанию',
  deadlineAsc: 'Дедлайн ↑',
  deadlineDesc: 'Дедлайн ↓',
};

/**
 * Подсчитывает общее количество задач, а также число активных и завершенных.
 */
export function countTasksByStatus(tasks: Task[]): {
  total: number;
  active: number;
  completed: number;
} {
  const total = tasks.length;
  let active = 0;
  let completed = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      active += 1;
    }
  }

  return { total, active, completed };
}

/**
 * Сортирует задачи по приоритету (по умолчанию high -> medium -> low).
 */
export function sortTasksByPriority(
  tasks: Task[],
  order: 'asc' | 'desc' = 'desc'
): Task[] {
  return [...tasks].sort((a, b) => {
    const weightA = PRIORITY_WEIGHTS[a.priority] ?? 0;
    const weightB = PRIORITY_WEIGHTS[b.priority] ?? 0;
    return order === 'desc' ? weightB - weightA : weightA - weightB;
  });
}

/**
 * Фильтрует задачи по статусу: 'all', 'active' или 'completed'.
 */
export function filterTasksByStatus(
  tasks: Task[],
  status: 'all' | TaskStatus
): Task[] {
  if (status === 'all') {
    return tasks;
  }
  return tasks.filter((task) => task.status === status);
}

/**
 * Проверяет, просрочена ли задача по дате выполнения (если указан dueDate).
 * Завершенные задачи не считаются просроченными.
 */
export function isTaskOverdue(
  dueDateOrTask?: string | null | Task,
  explicitStatus?: TaskStatus
): boolean {
  let dueDate: string | null | undefined;
  let status: TaskStatus = 'active';

  if (typeof dueDateOrTask === 'object' && dueDateOrTask !== null) {
    dueDate = dueDateOrTask.dueDate;
    status = dueDateOrTask.status;
  } else {
    dueDate = dueDateOrTask;
    if (explicitStatus) {
      status = explicitStatus;
    }
  }

  if (!dueDate || status === 'completed') {
    return false;
  }

  const due = new Date(dueDate);
  if (isNaN(due.getTime())) {
    return false;
  }

  // Сравниваем с концом дня срока сдачи
  // Если указано только YYYY-MM-DD, устанавливаем конец этого дня
  const dueEndOfDay = new Date(due);
  if (dueDate.length === 10) {
    dueEndOfDay.setHours(23, 59, 59, 999);
  }

  return new Date().getTime() > dueEndOfDay.getTime();
}

export interface FilterTasksOptions {
  query?: string;
  status?: 'all' | TaskStatus;
}

/**
 * Чистая функция для фильтрации и поиска задач по названию или предмету.
 * Поддерживает как вызов filterTasks(tasks, 'поисковый запрос'),
 * так и filterTasks(tasks, { query, status }).
 */
export function filterTasks(
  tasks: Task[],
  optionsOrQuery?: string | FilterTasksOptions
): Task[] {
  const options: FilterTasksOptions =
    typeof optionsOrQuery === 'string'
      ? { query: optionsOrQuery, status: 'all' }
      : (optionsOrQuery ?? { query: '', status: 'all' });

  const query = options.query?.trim().toLowerCase() ?? '';
  const status = options.status ?? 'all';

  return tasks.filter((task) => {
    // Проверка статуса
    if (status !== 'all' && task.status !== status) {
      return false;
    }

    // Проверка поискового запроса по названию или предмету
    if (query) {
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchSubject = task.subject.toLowerCase().includes(query);
      if (!matchTitle && !matchSubject) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Форматирует строковую дату в локализованный читаемый вид (ДД.ММ.ГГГГ).
 */
export function formatDate(dateString?: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}.${month}.${year}`;
}

/**
 * Преобразует строковый срок сдачи в timestamp для корректного сравнения.
 * Возвращает null, если срок отсутствует или некорректен.
 */
function getDeadlineTimestamp(dueDate: string | null): number | null {
  if (!dueDate) return null;
  const parsed = Date.parse(dueDate);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Сортирует задачи по дедлайну (dueDate).
 * Задачи без указанного срока сдачи всегда располагаются в конце списка.
 * При одинаковом сроке сдачи более новые задачи (по createdAt) идут первыми.
 */
export function sortTasksByDeadline(
  tasks: Task[],
  order: 'asc' | 'desc' = 'asc'
): Task[] {
  return [...tasks].sort((a, b) => {
    const timeA = getDeadlineTimestamp(a.dueDate);
    const timeB = getDeadlineTimestamp(b.dueDate);

    if (timeA === null && timeB === null) {
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    }
    if (timeA === null) return 1;
    if (timeB === null) return -1;

    if (timeA !== timeB) {
      return order === 'asc' ? timeA - timeB : timeB - timeA;
    }

    return Date.parse(b.createdAt) - Date.parse(a.createdAt);
  });
}

/**
 * Применяет выбранный режим сортировки к списку задач.
 */
export function applyTaskSort(tasks: Task[], sortBy: TaskSortOption): Task[] {
  if (sortBy === 'deadlineAsc') {
    return sortTasksByDeadline(tasks, 'asc');
  }
  if (sortBy === 'deadlineDesc') {
    return sortTasksByDeadline(tasks, 'desc');
  }
  return tasks;
}

/**
 * Проверяет, есть ли в списке хотя бы одна задача с указанным дедлайном.
 */
export function hasTasksWithDeadline(tasks: Task[]): boolean {
  return tasks.some((task) => Boolean(task.dueDate));
}
