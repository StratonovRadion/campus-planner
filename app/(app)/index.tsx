import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  FadeInDown,
  FadeOutLeft,
  LinearTransition,
} from 'react-native-reanimated';
import { ApiError } from '../../src/api/client';
import { Task, TaskFilter } from '../../src/types/task';
import { SwipeableTaskCard } from '../../src/components/task/SwipeableTaskCard';
import { TaskSortBar } from '../../src/components/task/TaskSortBar';
import {
  Screen,
  AppButton,
  AppInput,
  EmptyState,
  ProgressBar,
  UndoSnackbar,
} from '../../src/components/ui';
import { useTasks, useTheme } from '../../src/hooks';
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskMutation,
} from '../../src/features/tasks/useTasksQuery';
import { spacing } from '../../src/theme/spacing';
import {
  applyTaskSort,
  countTasksByStatus,
  filterTasks,
  hasTasksWithDeadline,
} from '../../src/utils/task';

export default function HomeScreen() {
  const {
    filter,
    setFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
  } = useTasks();
  const { colors } = useTheme();
  const { createdId } = useLocalSearchParams<{ createdId?: string }>();

  // Серверное состояние: список для текущего фильтра и общий список для счётчиков
  const tasksQuery = useTasksQuery(filter);
  const allTasksQuery = useTasksQuery('all');

  const updateMutation = useUpdateTaskMutation();
  const deleteMutation = useDeleteTaskMutation();
  const createMutation = useCreateTaskMutation();

  const [recentlyDeleted, setRecentlyDeleted] = useState<Task | null>(null);

  const serverTasks = tasksQuery.data ?? [];
  const allTasks = allTasksQuery.data ?? serverTasks;

  // Подсчёт общей статистики через чистую функцию
  const { total, active, completed } = countTasksByStatus(allTasks);

  // Локальный поиск и индивидуальная функция: сортировка по дедлайну
  const searchedTasks = filterTasks(serverTasks, {
    query: searchQuery,
    status: 'all',
  });
  const displayedTasks = applyTaskSort(searchedTasks, sortBy);

  const showNoDeadlinesNotice =
    sortBy !== 'default' &&
    displayedTasks.length > 0 &&
    !hasTasksWithDeadline(displayedTasks);

  const handleToggleStatus = async (id: string) => {
    const target =
      serverTasks.find((t) => t.id === id) ?? allTasks.find((t) => t.id === id);
    if (!target) return;

    const nextStatus = target.status === 'completed' ? 'active' : 'completed';
    try {
      await updateMutation.mutateAsync({
        id,
        input: { status: nextStatus },
      });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        Alert.alert(
          'Ошибка',
          error instanceof Error
            ? error.message
            : 'Не удалось обновить статус задачи.'
        );
      }
    }
  };

  const handleDeleteTask = async (id: string) => {
    const targetTask =
      serverTasks.find((t) => t.id === id) ?? allTasks.find((t) => t.id === id);
    try {
      await deleteMutation.mutateAsync(id);
      if (targetTask) {
        setRecentlyDeleted(targetTask);
      }
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        Alert.alert(
          'Ошибка',
          error instanceof Error ? error.message : 'Не удалось удалить задачу.'
        );
      }
    }
  };

  const handleUndo = async () => {
    if (!recentlyDeleted) return;
    const taskToRestore = recentlyDeleted;
    setRecentlyDeleted(null);

    try {
      await createMutation.mutateAsync({
        title: taskToRestore.title,
        subject: taskToRestore.subject,
        priority: taskToRestore.priority,
        status: taskToRestore.status,
        dueDate: taskToRestore.dueDate,
      });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        Alert.alert(
          'Ошибка',
          error instanceof Error
            ? error.message
            : 'Не удалось восстановить задачу.'
        );
      }
    }
  };

  const handleDismissSnackbar = () => {
    setRecentlyDeleted(null);
  };

  const handleRefresh = async () => {
    await Promise.all([
      tasksQuery.refetch(),
      ...(filter !== 'all' ? [allTasksQuery.refetch()] : []),
    ]);
  };

  const handleCardPress = (id: string) => {
    router.push({
      pathname: '/task/[id]',
      params: { id },
    });
  };

  const handleAddNewPress = () => {
    router.push('/task/new');
  };

  const isInitialLoading = tasksQuery.isLoading && !tasksQuery.data;
  const isManualRefreshing = tasksQuery.isRefetching && !tasksQuery.isLoading;

  const statItems = [
    { key: 'total', value: total, label: 'Всего' },
    { key: 'active', value: active, label: 'Активные' },
    { key: 'completed', value: completed, label: 'Выполненные' },
  ];

  const filterTabs: { key: TaskFilter; label: string }[] = [
    { key: 'all', label: `Все (${total})` },
    { key: 'active', label: `Активные (${active})` },
    { key: 'completed', label: `Выполненные (${completed})` },
  ];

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

      {/* Поле поиска задач */}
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
        {statItems.map((stat) => (
          <View
            key={stat.key}
            style={[
              styles.statBox,
              { backgroundColor: colors.statBg, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Вкладки серверной фильтрации и сортировка по дедлайну */}
      <View style={styles.filterSection}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Список задач ({displayedTasks.length})
        </Text>
        <View style={styles.filterRow}>
          {filterTabs.map((tab) => {
            const isSelected = filter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.filterInactiveBg,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setFilter(tab.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    {
                      color: isSelected ? colors.primaryText : colors.text,
                      fontWeight: isSelected ? 'bold' : 'normal',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TaskSortBar value={sortBy} onChange={setSortBy} />
      </View>

      {showNoDeadlinesNotice ? (
        <View
          style={[
            styles.infoNotice,
            { backgroundColor: colors.badgeBg, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.infoNoticeText, { color: colors.textSecondary }]}>
            📅 У текущих задач не задан срок сдачи — применён исходный порядок.
          </Text>
        </View>
      ) : null}

      {deleteMutation.isPending ? (
        <View
          style={[
            styles.statusNotice,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.statusNoticeText, { color: colors.textSecondary }]}>
            Удаление…
          </Text>
        </View>
      ) : null}
    </View>
  );

  const renderEmpty = () => {
    if (isInitialLoading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.stateText, { color: colors.textSecondary }]}>
            Загрузка задач…
          </Text>
        </View>
      );
    }

    if (tasksQuery.isError) {
      return (
        <EmptyState
          symbol="⚠️"
          title="Не удалось загрузить задачи"
          description={
            tasksQuery.error instanceof Error
              ? tasksQuery.error.message
              : 'Произошла ошибка при обращении к серверу.'
          }
          actionTitle="Повторить"
          onAction={handleRefresh}
        />
      );
    }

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
        data={displayedTasks}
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
              onToggleStatus={handleToggleStatus}
              onDelete={handleDeleteTask}
              isNewlyCreated={item.id === createdId}
            />
          </Animated.View>
        )}
        ListHeaderComponent={renderHeader()}
        ListEmptyComponent={renderEmpty()}
        refreshControl={
          <RefreshControl
            refreshing={isManualRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      {/* Кнопка «Отменить» после успешного удаления */}
      <UndoSnackbar
        visible={!!recentlyDeleted}
        taskTitle={recentlyDeleted?.title || ''}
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
  infoNotice: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.xs + 2,
    marginBottom: spacing.xs,
  },
  infoNoticeText: {
    fontSize: 12,
  },
  statusNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginBottom: spacing.xs,
  },
  statusNoticeText: {
    fontSize: 13,
  },
  stateContainer: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateText: {
    marginTop: spacing.sm,
    fontSize: 14,
  },
});
