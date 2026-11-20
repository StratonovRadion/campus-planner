import { useContext } from 'react';
import { TasksContext, TasksContextType } from '../context/TasksContext';

export function useTasks(): TasksContextType {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks должен использоваться внутри TasksProvider');
  }
  return context;
}
