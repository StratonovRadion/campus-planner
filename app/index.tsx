import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { FilterType } from '../src/types/task';
import { TaskCard } from '../src/components/TaskCard';
import { useTasks } from '../src/context/TaskContext';
import { useTheme } from '../src/context/ThemeContext';

export default function HomeScreen() {
  const { tasks, toggleTaskStatus, deleteTask } = useTasks();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterType>('all');

  // Вычисляемая статистика
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const activeCount = totalCount - completedCount;

  // Фильтрация
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  const handleCardPress = (id: string) => {
    router.push({
      pathname: '/task/[id]',
      params: { id },
    });
  };

  const handleAddNewPress = () => {
    router.push('/task/new');
  };

  const renderHeader = () => (
    <View style={styles.header}>
      {/* Кнопка добавления задачи */}
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.primary }]}
        onPress={handleAddNewPress}
        activeOpacity={0.8}
        accessibilityRole="button"
      >
        <Text style={styles.addButtonText}>+ Создать задачу</Text>
      </TouchableOpacity>

      {/* Статистика */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statBox,
            { backgroundColor: colors.statBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {totalCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Всего
          </Text>
        </View>

        <View
          style={[
            styles.statBox,
            { backgroundColor: colors.statBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {activeCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Активные
          </Text>
        </View>

        <View
          style={[
            styles.statBox,
            { backgroundColor: colors.statBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statNumber, { color: colors.text }]}>
            {completedCount}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Выполненные
          </Text>
        </View>
      </View>

      {/* Фильтры */}
      <View style={styles.filterSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Список задач ({filteredTasks.length})
        </Text>
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor:
                  filter === 'all' ? colors.primary : colors.filterInactiveBg,
                borderColor: filter === 'all' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setFilter('all')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'all' ? '#ffffff' : colors.text,
                  fontWeight: filter === 'all' ? 'bold' : 'normal',
                },
              ]}
            >
              Все ({totalCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor:
                  filter === 'active' ? colors.primary : colors.filterInactiveBg,
                borderColor:
                  filter === 'active' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setFilter('active')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'active' ? '#ffffff' : colors.text,
                  fontWeight: filter === 'active' ? 'bold' : 'normal',
                },
              ]}
            >
              Активные ({activeCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor:
                  filter === 'completed'
                    ? colors.primary
                    : colors.filterInactiveBg,
                borderColor:
                  filter === 'completed' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setFilter('completed')}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'completed' ? '#ffffff' : colors.text,
                  fontWeight: filter === 'completed' ? 'bold' : 'normal',
                },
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
    <View
      style={[
        styles.emptyContainer,
        { backgroundColor: colors.emptyBg, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        Список задач пуст
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={handleCardPress}
            onToggleStatus={toggleTaskStatus}
            onDelete={deleteTask}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 12,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 8,
  },
  addButton: {
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  filterSection: {
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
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
    borderRadius: 4,
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: 12,
  },
  emptyContainer: {
    padding: 24,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 6,
  },
  emptyText: {
    fontSize: 14,
  },
});
