import {
  CreateTaskInput,
  Task,
  TaskListParams,
  TaskListResponse,
  TaskResponse,
  UpdateTaskInput,
} from '../types/task';
import { authorizedRequest } from './client';

export async function getTasks(
  token: string,
  params?: TaskListParams
): Promise<Task[]> {
  const searchParams = new URLSearchParams();

  if (params?.status) {
    searchParams.set('status', params.status);
  }

  const trimmedQuery = params?.q?.trim();
  if (trimmedQuery) {
    searchParams.set('q', trimmedQuery);
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/tasks?${queryString}` : '/tasks';

  const data = await authorizedRequest<TaskListResponse>(
    path,
    token,
    { method: 'GET' },
    'Не удалось загрузить список задач.'
  );

  return Array.isArray(data.items) ? data.items : [];
}

export async function getTaskById(id: string, token: string): Promise<Task> {
  const data = await authorizedRequest<TaskResponse>(
    `/tasks/${encodeURIComponent(id)}`,
    token,
    { method: 'GET' },
    'Не удалось загрузить данные задачи.'
  );

  return data.item;
}

export async function createTask(
  input: CreateTaskInput,
  token: string
): Promise<Task> {
  const payload: CreateTaskInput = {
    title: input.title.trim(),
    subject: input.subject.trim(),
    priority: input.priority,
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
  };

  const data = await authorizedRequest<TaskResponse>(
    '/tasks',
    token,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    'Не удалось создать задачу.'
  );

  return data.item;
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput,
  token: string
): Promise<Task> {
  const payload: UpdateTaskInput = {};

  if (input.title !== undefined) payload.title = input.title.trim();
  if (input.subject !== undefined) payload.subject = input.subject.trim();
  if (input.priority !== undefined) payload.priority = input.priority;
  if (input.status !== undefined) payload.status = input.status;
  if (input.dueDate !== undefined) payload.dueDate = input.dueDate;

  const data = await authorizedRequest<TaskResponse>(
    `/tasks/${encodeURIComponent(id)}`,
    token,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    'Не удалось обновить задачу.'
  );

  return data.item;
}

export async function deleteTask(id: string, token: string): Promise<void> {
  await authorizedRequest<void>(
    `/tasks/${encodeURIComponent(id)}`,
    token,
    { method: 'DELETE' },
    'Не удалось удалить задачу.'
  );
}
