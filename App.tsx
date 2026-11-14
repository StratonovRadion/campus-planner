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

  // Вычисляемая статистика
  const totalCount = tasks.length;
  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const activeCount = totalCount - completedCount;

  // Фильтрация
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  const handleToggleStatus = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, isCompleted: !task.isCompleted } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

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
    <View style={styles.header}>
      {/* Заголовок и кнопка формы */}
      <View style={styles.titleRow}>
        <Text style={styles.title}>Campus Planner</Text>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setIsFormVisible((prev) => !prev)}
        >
          <Text style={styles.toggleButtonText}>
            {isFormVisible ? 'Скрыть форму' : '+ Новая задача'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Статистика */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{totalCount}</Text>
          <Text style={styles.statLabel}>Всего</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{activeCount}</Text>
          <Text style={styles.statLabel}>Активные</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{completedCount}</Text>
          <Text style={styles.statLabel}>Выполненные</Text>
        </View>
      </View>

      {/* Форма создания задачи */}
      {isFormVisible && <TaskForm onAddTask={handleAddTask} />}

      {/* Фильтры */}
      <View style={styles.filterSection}>
        <Text style={styles.sectionTitle}>
          Задачи ({filteredTasks.length})
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filter === 'all' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('all')}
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

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Список пока пуст</Text>
    </View>
  );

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
          ListEmptyComponent={renderEmpty}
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
    backgroundColor: '#ffffff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  keyboardContainer: {
    flex: 1,
  },
  listContent: {
    padding: 12,
  },
  header: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111111',
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#1976d2',
    borderRadius: 4,
  },
  toggleButtonText: {
    color: '#1976d2',
    fontSize: 13,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111111',
  },
  statLabel: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  filterSection: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 6,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 4,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  filterButtonActive: {
    backgroundColor: '#1976d2',
    borderColor: '#1976d2',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#333333',
  },
  filterButtonTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    padding: 24,
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#fafafa',
    marginTop: 6,
  },
  emptyText: {
    fontSize: 14,
    color: '#777777',
  },
});
