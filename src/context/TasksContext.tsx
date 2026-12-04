import React, { createContext, useState, useCallback, ReactNode } from 'react';
import { TaskFilter } from '../types/task';

/**
 * Контекст хранит исключительно UI-состояние списка задач (фильтр и поисковый запрос).
 * Серверное состояние задач управляется через TanStack Query (src/features/tasks/useTasksQuery.ts).
 */
export interface TasksContextType {
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

export const TasksContext = createContext<TasksContextType | undefined>(undefined);

export const TasksProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const resetFilters = useCallback(() => {
    setFilter('all');
    setSearchQuery('');
  }, []);

  const value: TasksContextType = {
    filter,
    setFilter,
    searchQuery,
    setSearchQuery,
    resetFilters,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};
