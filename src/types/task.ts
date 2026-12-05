export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  subject: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface TaskListParams {
  status?: TaskStatus;
  q?: string;
}

export interface TaskListResponse {
  items: Task[];
}

export interface TaskResponse {
  item: Task;
}

export type TaskFilter = 'all' | TaskStatus;
export type FilterType = TaskFilter;

export type TaskSortOption = 'default' | 'deadlineAsc' | 'deadlineDesc';

export interface TaskFormData {
  title: string;
  subject: string;
  priority: TaskPriority;
  dueDate: string | null;
}
