import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ApiError } from '../../../src/api/client';
import {
  useDeleteTaskMutation,
  useTaskDetailQuery,
  useUpdateTaskMutation,
} from '../../../src/features/tasks/useTasksQuery';
import { useTheme } from '../../../src/hooks';
import { Screen, AppButton, EmptyState } from '../../../src/components/ui';
import { spacing } from '../../../src/theme/spacing';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatDate,
  isTaskOverdue,
} from '../../../src/utils/task';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();

  const detailQuery = useTaskDetailQuery(id);
  const updateMutation = useUpdateTaskMutation();
  const deleteMutation = useDeleteTaskMutation();

  const task = detailQuery.data;

  if (detailQuery.isLoading) {
    return (
      <Screen contentContainerStyle={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Загрузка задачи…
        </Text>
      </Screen>
    );
  }

  if (detailQuery.isError) {
    const isNotFound =
      detailQuery.error instanceof ApiError && detailQuery.error.status === 404;

    return (
      <Screen>
        <EmptyState
          symbol={isNotFound ? '🔍' : '⚠️'}
          title={isNotFound ? 'Задача не найдена' : 'Ошибка загрузки'}
          description={
            isNotFound
              ? 'Возможно, запись была удалена или передан неверный идентификатор.'
              : detailQuery.error instanceof Error
                ? detailQuery.error.message
                : 'Не удалось загрузить задачу.'
          }
          actionTitle={isNotFound ? 'Вернуться к списку' : 'Повторить'}
          onAction={
            isNotFound ? () => router.back() : () => detailQuery.refetch()
          }
        />
      </Screen>
    );
  }

  if (!task) {
    return (
      <Screen>
        <EmptyState
          symbol="🔍"
          title="Задача не найдена"
          description="Возможно, запись была удалена или передан неверный идентификатор."
          actionTitle="Вернуться к списку"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);
  const isBusy = updateMutation.isPending || deleteMutation.isPending;

  const handleToggleStatus = async () => {
    if (isBusy) return;
    try {
      await updateMutation.mutateAsync({
        id: task.id,
        input: { status: isCompleted ? 'active' : 'completed' },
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

  const handleDelete = () => {
    if (isBusy) return;
    Alert.alert('Удаление задачи', `Вы уверены, что хотите удалить «${task.title}»?`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMutation.mutateAsync(task.id);
            router.back();
          } catch (error) {
            if (!(error instanceof ApiError && error.status === 401)) {
              Alert.alert(
                'Ошибка',
                error instanceof Error
                  ? error.message
                  : 'Не удалось удалить задачу.'
              );
            }
          }
        },
      },
    ]);
  };

  const handleEdit = () => {
    if (isBusy) return;
    router.push({
      pathname: '/task/edit/[id]',
      params: { id: task.id },
    });
  };

  return (
    <Screen scrollable>
      {/* Карточка информации о задаче */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: overdue ? colors.danger : colors.border,
          },
        ]}
      >
        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Название
          </Text>
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {task.title}
          </Text>
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Предмет
          </Text>
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {task.subject}
          </Text>
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Приоритет
          </Text>
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {PRIORITY_LABELS[task.priority]}
          </Text>
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Текущий статус
          </Text>
          <Text
            style={[
              styles.statusValue,
              {
                color: isCompleted ? colors.success : colors.danger,
              },
            ]}
          >
            {isCompleted ? '✓ Выполнена' : '○ ' + STATUS_LABELS[task.status]}
          </Text>
        </View>

        {task.dueDate ? (
          <>
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <View style={styles.fieldRow}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Срок сдачи
              </Text>
              <Text
                style={[
                  styles.fieldValue,
                  overdue && { color: colors.danger, fontWeight: 'bold' },
                  !overdue && { color: colors.text },
                ]}
              >
                {formatDate(task.dueDate)} {overdue ? '(Просрочено!)' : ''}
              </Text>
            </View>
          </>
        ) : null}

        {task.createdAt ? (
          <>
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <View style={styles.fieldRow}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Дата создания
              </Text>
              <Text style={[styles.dateValue, { color: colors.textSecondary }]}>
                {formatDate(task.createdAt)}
              </Text>
            </View>
          </>
        ) : null}

        {task.updatedAt ? (
          <>
            <View style={[styles.separator, { backgroundColor: colors.border }]} />
            <View style={styles.fieldRow}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Обновлено
              </Text>
              <Text style={[styles.dateValue, { color: colors.textSecondary }]}>
                {formatDate(task.updatedAt)}
              </Text>
            </View>
          </>
        ) : null}
      </View>

      {/* Кнопки действий с использованием AppButton */}
      <View style={styles.actionsContainer}>
        <AppButton
          title={
            updateMutation.isPending
              ? 'Сохранение…'
              : isCompleted
                ? 'Вернуть в работу'
                : 'Отметить выполненной'
          }
          onPress={handleToggleStatus}
          variant={isCompleted ? 'secondary' : 'primary'}
          size="md"
          loading={updateMutation.isPending}
          disabled={isBusy}
        />

        <AppButton
          title="Редактировать задачу"
          onPress={handleEdit}
          variant="outline"
          size="md"
          disabled={isBusy}
        />

        <AppButton
          title={deleteMutation.isPending ? 'Удаление…' : 'Удалить задачу'}
          onPress={handleDelete}
          variant="danger"
          size="md"
          loading={deleteMutation.isPending}
          disabled={isBusy}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: spacing.sm,
    fontSize: 14,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  fieldRow: {
    paddingVertical: spacing.xs,
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusValue: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  dateValue: {
    fontSize: 14,
  },
  separator: {
    height: 1,
    marginVertical: spacing.xs + 2,
  },
  actionsContainer: {
    gap: spacing.sm + 2,
  },
});
