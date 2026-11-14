import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, TaskPriority, TaskFormData } from '../types/task';
import { getStoredTasks, setStoredTasks } from '../storage/taskStorage';

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Подготовить доклад по машинному обучению',
    subject: 'Искусственный интеллект',
    priority: 'high',
    isCompleted: false,
  },
  {
    id: '2',
    title: 'Выполнить лабораторную работу №1',
    subject: 'Мобильная разработка',
    priority: 'high',
    isCompleted: true,
  },
  {
    id: '3',
    title: 'Решить типовой расчёт №2 по интегралам',
    subject: 'Высшая математика',
    priority: 'medium',
    isCompleted: false,
  },
  {
    id: '4',
    title: 'Прочитать главу 3 по нормализации БД',
    subject: 'Базы данных',
    priority: 'low',
    isCompleted: true,
  },
  {
    id: '5',
    title: 'Подготовить конспект по философии',
    subject: 'Философия',
    priority: 'low',
    isCompleted: false,
  },
];

interface TaskContextType {
  tasks: Task[];
  addTask: (data: TaskFormData) => string;
  updateTask: (id: string, data: TaskFormData) => void;
  toggleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
        console.error('Ошибка при загрузке задач:', err);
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

  const addTask = (data: TaskFormData): string => {
    const id = String(Date.now());
    const newTask: Task = {
      id,
      title: data.title,
      subject: data.subject,
      priority: data.priority,
      isCompleted: false,
    };
    saveAndSetTasks((prev) => [newTask, ...prev]);
    return id;
  };

  const updateTask = (id: string, data: TaskFormData) => {
    saveAndSetTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: data.title,
              subject: data.subject,
              priority: data.priority,
            }
          : task
      )
    );
  };

  const toggleTaskStatus = (id: string) => {
    saveAndSetTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    saveAndSetTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const getTask = (id: string): Task | undefined => {
    return tasks.find((t) => t.id === id);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        toggleTaskStatus,
        deleteTask,
        getTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export function useTasks(): TaskContextType {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks должен использоваться внутри TaskProvider');
  }
  return context;
}
