import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { TaskFilter, TaskSortOption } from '../types/task';

/**
 * Контекст хранит исключительно UI-состояние списка задач (фильтр, сортировка и поисковый запрос).
 * Серверное состояние задач управляется через TanStack Query (src/features/tasks/useTasksQuery.ts).
 */
export interface TasksContextType {
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  sortBy: TaskSortOption;
  setSortBy: (sort: TaskSortOption) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

export const TasksContext = createContext<TasksContextType | undefined>(undefined);

export const TasksProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sortBy, setSortBy] = useState<TaskSortOption>('default');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const resetFilters = useCallback(() => {
    setFilter('all');
    setSortBy('default');
    setSearchQuery('');
  }, []);

  const value: TasksContextType = {
    filter,
    setFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    resetFilters,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};
