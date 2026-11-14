import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  SafeAreaView,
  StatusBar,
  Platform,
  TouchableOpacity,
  KeyboardAvoidingView,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { Task, TaskPriority, FilterType } from './src/types/task';
import { TaskCard } from './src/components/TaskCard';
import { TaskForm } from './src/components/TaskForm';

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

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [filter, setFilter] = useState<FilterType>('all');
  const [isFormVisible, setIsFormVisible] = useState<boolean>(true);

  // Вычисляемая статистика из массива tasks (не хранится в отдельном состоянии)
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const activeCount = totalCount - completedCount;

  // Фильтрация задач
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  // Переключение статуса выполнения
  const handleToggleStatus = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
      )
    );
  };

  // Удаление задачи
  const handleDeleteTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  // Добавление новой задачи
  const handleAddTask = (
    title: string,
    subject: string,
    priority: TaskPriority
  ) => {
    const newTask: Task = {
      id: String(Date.now()),
      title,
      subject,
      priority,
      isCompleted: false,
    };
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Шапка приложения */}
      <View style={styles.appHeader}>
        <View>
          <Text style={styles.appTitle}>Campus Planner</Text>
          <Text style={styles.appSubtitle}>Планировщик учебных задач</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.toggleFormButton,
            isFormVisible && styles.toggleFormButtonActive,
          ]}
          onPress={() => setIsFormVisible((prev) => !prev)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={isFormVisible ? 'Скрыть форму' : 'Добавить задачу'}
        >
          <Text
            style={[
              styles.toggleFormButtonText,
              isFormVisible && styles.toggleFormButtonTextActive,
            ]}
          >
            {isFormVisible ? '✕ Скрыть форму' : '+ Новая задача'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Краткая статистика (всегда считается по всем задачам) */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statCardTotal]}>
          <Text style={styles.statNumber}>{totalCount}</Text>
          <Text style={styles.statLabel}>Всего задач</Text>
        </View>

        <View style={[styles.statCard, styles.statCardActive]}>
          <Text style={[styles.statNumber, styles.statNumberActive]}>
            {activeCount}
          </Text>
          <Text style={styles.statLabel}>В процессе</Text>
        </View>

        <View style={[styles.statCard, styles.statCardCompleted]}>
          <Text style={[styles.statNumber, styles.statNumberCompleted]}>
            {completedCount}
          </Text>
          <Text style={styles.statLabel}>Выполнено</Text>
        </View>
      </View>

      {/* Форма создания задачи (при нажатии кнопки можно скрыть/раскрыть) */}
      {isFormVisible && <TaskForm onAddTask={handleAddTask} />}

      {/* Фильтры списка: Все / Активные / Выполненные (дополнительное задание) */}
      <View style={styles.filterSection}>
        <Text style={styles.sectionHeading}>
          Список задач ({filteredTasks.length})
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('all')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'all' && styles.filterButtonTextActive,
              ]}
            >
              Все ({totalCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'active' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('active')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'active' && styles.filterButtonTextActive,
              ]}
            >
              Активные ({activeCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'completed' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('completed')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterButtonText,
                filter === 'completed' && styles.filterButtonTextActive,
              ]}
            >
              Выполненные ({completedCount})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderEmptyComponent = () => {
    let emptyTitle = 'Список пока пуст';
    let emptySubtitle = 'Добавьте первую задачу через форму выше';

    if (filter === 'active' && totalCount > 0) {
      emptyTitle = 'Все задачи выполнены!';
      emptySubtitle = 'Отличная работа, активных задач нет';
    } else if (filter === 'completed' && totalCount > 0) {
      emptyTitle = 'Нет выполненных задач';
      emptySubtitle = 'Отметьте завершённые задачи в списке';
    }

    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📝</Text>
        <Text style={styles.emptyTitle}>{emptyTitle}</Text>
        <Text style={styles.emptySubtitle}>{emptySubtitle}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ExpoStatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDeleteTask}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  keyboardContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  headerContainer: {
    paddingTop: 12,
    paddingBottom: 8,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 8,
  },
  appTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  appSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  toggleFormButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  toggleFormButtonActive: {
    backgroundColor: '#E5E7EB',
  },
  toggleFormButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  toggleFormButtonTextActive: {
    color: '#374151',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  statCardTotal: {
    borderTopWidth: 3,
    borderTopColor: '#3B82F6',
  },
  statCardActive: {
    borderTopWidth: 3,
    borderTopColor: '#F59E0B',
  },
  statCardCompleted: {
    borderTopWidth: 3,
    borderTopColor: '#10B981',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  statNumberActive: {
    color: '#D97706',
  },
  statNumberCompleted: {
    color: '#059669',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 2,
  },
  filterSection: {
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#1E40AF',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 8,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
});
