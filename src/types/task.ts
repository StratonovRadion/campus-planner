export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  dueDate?: string;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'status'>;

export type UpdateTaskInput = Partial<CreateTaskInput> & {
  status?: TaskStatus;
};

export type TaskFilter = 'all' | TaskStatus;
export type FilterType = TaskFilter; // Backwards compatibility alias

export interface TaskFormData {
  title: string;
  subject: string;
  priority: TaskPriority;
  dueDate?: string;
}
