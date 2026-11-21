import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Task, CreateTaskInput, UpdateTaskInput } from '../types/task';
import { getStoredTasks, setStoredTasks } from '../storage/taskStorage';

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Подготовить доклад по машинному обучению',
    subject: 'Искусственный интеллект',
    priority: 'high',
    status: 'active',
    createdAt: '2026-11-15T10:00:00.000Z',
    dueDate: '2026-11-25',
  },
  {
    id: '2',
    title: 'Выполнить лабораторную работу №1',
    subject: 'Мобильная разработка',
    priority: 'high',
    status: 'completed',
    createdAt: '2026-11-10T09:00:00.000Z',
    dueDate: '2026-11-18',
  },
  {
    id: '3',
    title: 'Решить типовой расчёт №2 по интегралам',
    subject: 'Высшая математика',
    priority: 'medium',
    status: 'active',
    createdAt: '2026-11-12T14:30:00.000Z',
    dueDate: '2026-11-22',
  },
  {
    id: '4',
    title: 'Прочитать главу 3 по нормализации БД',
    subject: 'Базы данных',
    priority: 'low',
    status: 'completed',
    createdAt: '2026-11-05T11:00:00.000Z',
    dueDate: '2026-11-15',
  },
  {
    id: '5',
    title: 'Подготовить конспект по философии',
    subject: 'Философия',
    priority: 'low',
    status: 'active',
    createdAt: '2026-11-18T16:00:00.000Z',
    dueDate: '2026-11-28',
  },
];

export interface TasksContextType {
  tasks: Task[];
  isLoaded: boolean;
  createTask: (input: CreateTaskInput) => string;
  updateTask: (id: string, input: UpdateTaskInput) => void;
  removeTask: (id: string) => void;
  restoreTask: (task: Task, index?: number) => void;
  toggleTaskStatus: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
  // Совместимость с предыдущими вызовами
  addTask: (input: CreateTaskInput) => string;
  deleteTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
}

export const TasksContext = createContext<TasksContextType | undefined>(undefined);

export const TasksProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadTasks() {
      try {
        const stored = await getStoredTasks();
        if (stored && stored.length > 0) {
          setTasks(stored);
        }
      } catch (err) {
        console.error('Ошибка при загрузке задач из хранилища:', err);
      } finally {
        setIsLoaded(true);
      }
    }

    loadTasks();
  }, []);

  const saveAndSetTasks = (updater: (prev: Task[]) => Task[]) => {
    setTasks((prev) => {
      const next = updater(prev);
      setStoredTasks(next);
      return next;
    });
  };

  const createTask = (input: CreateTaskInput): string => {
    const id = String(Date.now());
    const newTask: Task = {
      id,
      title: input.title.trim(),
      subject: input.subject.trim(),
      priority: input.priority,
      status: 'active',
      createdAt: new Date().toISOString(),
      dueDate: input.dueDate?.trim() || undefined,
    };

    saveAndSetTasks((prev) => [newTask, ...prev]);
    return id;
  };

  const updateTask = (id: string, input: UpdateTaskInput) => {
    saveAndSetTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;

        return {
          ...task,
          title: input.title !== undefined ? input.title.trim() : task.title,
          subject: input.subject !== undefined ? input.subject.trim() : task.subject,
          priority: input.priority !== undefined ? input.priority : task.priority,
          status: input.status !== undefined ? input.status : task.status,
          dueDate: input.dueDate !== undefined ? input.dueDate?.trim() || undefined : task.dueDate,
        };
      })
    );
  };

  const removeTask = (id: string) => {
    saveAndSetTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const restoreTask = (task: Task, index?: number) => {
    saveAndSetTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      if (typeof index === 'number' && index >= 0 && index <= prev.length) {
        const next = [...prev];
        next.splice(index, 0, task);
        return next;
      }
      return [task, ...prev];
    });
  };

  const toggleTaskStatus = (id: string) => {
    saveAndSetTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, status: task.status === 'completed' ? 'active' : 'completed' }
          : task
      )
    );
  };

  const getTaskById = (id: string): Task | undefined => {
    return tasks.find((task) => task.id === id);
  };

  const value: TasksContextType = {
    tasks,
    isLoaded,
    createTask,
    updateTask,
    removeTask,
    restoreTask,
    toggleTaskStatus,
    getTaskById,
    // Алиасы обратной совместимости
    addTask: createTask,
    deleteTask: removeTask,
    getTask: getTaskById,
  };

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};
