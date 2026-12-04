import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
} from 'react-native-reanimated';
import { Task, TaskStatus } from '../../src/types/task';
import { SwipeableTaskCard } from '../../src/components/task/SwipeableTaskCard';
import {
  Screen,
  AppButton,
  AppInput,
  EmptyState,
  ProgressBar,
  UndoSnackbar,
} from '../../src/components/ui';
import { useTasks, useTheme } from '../../src/hooks';
import { spacing } from '../../src/theme/spacing';
import { countTasksByStatus, filterTasks } from '../../src/utils/task';

export default function HomeScreen() {
  const { tasks, toggleTaskStatus, removeTask, restoreTask } = useTasks();
  const { colors } = useTheme();
  const { createdId } = useLocalSearchParams<{ createdId?: string }>();

  const [filter, setFilter] = useState<'all' | TaskStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentlyDeleted, setRecentlyDeleted] = useState<{
    task: Task;
    index: number;
  } | null>(null);

  const handleDeleteTask = (id: string) => {
    const index = tasks.findIndex((t) => t.id === id);
    const targetTask = tasks[index];
    if (targetTask) {
      setRecentlyDeleted({ task: targetTask, index });
      removeTask(id);
    }
  };

  const handleUndo = () => {
    if (recentlyDeleted) {
      restoreTask(recentlyDeleted.task, recentlyDeleted.index);
      setRecentlyDeleted(null);
    }
  };

  const handleDismissSnackbar = () => {
    setRecentlyDeleted(null);
  };

  // Подсчёт статистики через чистую функцию
  const { total, active, completed } = countTasksByStatus(tasks);

  // Фильтрация и поиск через чистую функцию
  const filteredTasks = filterTasks(tasks, {
    query: searchQuery,
    status: filter,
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
      {/* Кнопка создания задачи */}
      <AppButton
        title="+ Создать задачу"
        onPress={handleAddNewPress}
        variant="primary"
        size="md"
        style={styles.addButton}
      />

      {/* Поле поиска задач (дополнительное задание ЛР №3) */}
      <AppInput
        placeholder="Поиск по названию или предмету..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        containerStyle={styles.searchContainer}
        rightAccessory={
          searchQuery ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          ) : undefined
        }
      />

      <ProgressBar total={total} completed={completed} />

      {/* Статистические показатели */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statBox,
            { backgroundColor: colors.statBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.statNumber, { color: colors.text }]}>{total}</Text>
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
          <Text style={[styles.statNumber, { color: colors.text }]}>{active}</Text>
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
            {completed}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Выполненные
          </Text>
        </View>
      </View>

      {/* Вкладки фильтрации */}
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
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'all' }}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'all' ? colors.primaryText : colors.text,
                  fontWeight: filter === 'all' ? 'bold' : 'normal',
                },
              ]}
            >
              Все ({total})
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
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'active' }}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'active' ? colors.primaryText : colors.text,
                  fontWeight: filter === 'active' ? 'bold' : 'normal',
                },
              ]}
            >
              Активные ({active})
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
            accessibilityRole="tab"
            accessibilityState={{ selected: filter === 'completed' }}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: filter === 'completed' ? colors.primaryText : colors.text,
                  fontWeight: filter === 'completed' ? 'bold' : 'normal',
                },
              ]}
            >
              Выполненные ({completed})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => {
    if (searchQuery.trim()) {
      return (
        <EmptyState
          symbol="🔍"
          title="Ничего не найдено"
          description={`По запросу «${searchQuery}» задачи не найдены.`}
          actionTitle="Сбросить поиск"
          onAction={() => setSearchQuery('')}
        />
      );
    }

    if (filter !== 'all') {
      return (
        <EmptyState
          symbol="📌"
          title={
            filter === 'active'
              ? 'Нет активных задач'
              : 'Нет выполненных задач'
          }
          description="Измените фильтр, чтобы увидеть остальные задачи."
          actionTitle="Показать все"
          onAction={() => setFilter('all')}
        />
      );
    }

    return (
      <EmptyState
        symbol="📋"
        title="Список задач пуст"
        description="Добавьте свою первую учебную задачу, чтобы не пропустить дедлайны."
        actionTitle="Создать задачу"
        onAction={handleAddNewPress}
      />
    );
  };

  return (
    <Screen edges={['left', 'right', 'bottom']}>
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.delay(index * 25).duration(250).springify()}
            exiting={FadeOutLeft.duration(200)}
            layout={LinearTransition.springify()}
          >
            <SwipeableTaskCard
              task={item}
              onPress={handleCardPress}
              onToggleStatus={toggleTaskStatus}
              onDelete={handleDeleteTask}
              isNewlyCreated={item.id === createdId}
            />
          </Animated.View>
        )}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      {/* Кнопка «Отменить» после успешного удаления (дополнительное задание ЛР №5) */}
      <UndoSnackbar
        visible={!!recentlyDeleted}
        taskTitle={recentlyDeleted?.task.title || ''}
        onUndo={handleUndo}
        onDismiss={handleDismissSnackbar}
        durationMs={5000}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: spacing.lg,
  },
  header: {
    marginBottom: spacing.xs,
  },
  addButton: {
    marginBottom: spacing.sm,
  },
  searchContainer: {
    marginBottom: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: spacing.sm,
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
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  filterButton: {
    flex: 1,
    paddingVertical: spacing.xs + 3,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
  },
  filterButtonText: {
    fontSize: 12,
  },
});
