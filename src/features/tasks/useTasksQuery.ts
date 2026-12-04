import { useEffect } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ApiError } from '../../api/client';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import {
  CreateTaskInput,
  TaskFilter,
  UpdateTaskInput,
} from '../../types/task';

export const taskKeys = {
  all: (userId: string) => ['tasks', userId] as const,
  list: (userId: string, status: TaskFilter) =>
    ['tasks', userId, { status }] as const,
  detail: (userId: string, taskId: string) =>
    ['tasks', userId, taskId] as const,
};

function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

/**
 * Получает список задач текущего пользователя с учётом серверной фильтрации по статусу.
 */
export function useTasksQuery(statusFilter: TaskFilter = 'all') {
  const { user, accessToken, signOut } = useAuth();
  const userId = user?.id ?? '';

  const query = useQuery({
    queryKey: taskKeys.list(userId, statusFilter),
    queryFn: () =>
      getTasks(
        accessToken!,
        statusFilter === 'all' ? undefined : { status: statusFilter }
      ),
    enabled: Boolean(accessToken && user),
  });

  useEffect(() => {
    if (isUnauthorizedError(query.error)) {
      signOut();
    }
  }, [query.error, signOut]);

  return query;
}

/**
 * Получает одну задачу по её идентификатору.
 */
export function useTaskDetailQuery(id?: string) {
  const { user, accessToken, signOut } = useAuth();
  const userId = user?.id ?? '';
  const taskId = id ?? '';

  const query = useQuery({
    queryKey: taskKeys.detail(userId, taskId),
    queryFn: () => getTaskById(taskId, accessToken!),
    enabled: Boolean(accessToken && user && taskId),
  });

  useEffect(() => {
    if (isUnauthorizedError(query.error)) {
      signOut();
    }
  }, [query.error, signOut]);

  return query;
}

/**
 * Мутация создания задачи. После успеха инвалидирует кэш задач пользователя.
 */
export function useCreateTaskMutation() {
  const { user, accessToken, signOut } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateTaskInput) => {
      if (!accessToken) {
        return Promise.reject(new ApiError('Требуется авторизация.', 401));
      }
      return createTask(input, accessToken);
    },
    onSuccess: async () => {
      if (user) {
        await queryClient.invalidateQueries({
          queryKey: taskKeys.all(user.id),
        });
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        signOut();
      }
    },
  });
}

/**
 * Мутация обновления задачи (полей или статуса).
 * Инвалидирует как общий список задач пользователя, так и кэш деталей этой задачи.
 */
export function useUpdateTaskMutation() {
  const { user, accessToken, signOut } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => {
      if (!accessToken) {
        return Promise.reject(new ApiError('Требуется авторизация.', 401));
      }
      return updateTask(id, input, accessToken);
    },
    onSuccess: async (_updatedTask, variables) => {
      if (user) {
        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: taskKeys.all(user.id),
          }),
          queryClient.invalidateQueries({
            queryKey: taskKeys.detail(user.id, variables.id),
          }),
        ]);
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        signOut();
      }
    },
  });
}

/**
 * Мутация удаления задачи.
 * Инвалидирует список задач пользователя и удаляет устаревшую запись деталей из кэша.
 */
export function useDeleteTaskMutation() {
  const { user, accessToken, signOut } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => {
      if (!accessToken) {
        return Promise.reject(new ApiError('Требуется авторизация.', 401));
      }
      return deleteTask(id, accessToken);
    },
    onSuccess: async (_data, deletedId) => {
      if (user) {
        queryClient.removeQueries({
          queryKey: taskKeys.detail(user.id, deletedId),
        });
        await queryClient.invalidateQueries({
          queryKey: taskKeys.all(user.id),
        });
      }
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        signOut();
      }
    },
  });
}
