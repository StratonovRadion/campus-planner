import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTasks } from '../../src/hooks/useTasks';
import { useTheme } from '../../src/context/ThemeContext';
import { Screen, AppButton, EmptyState } from '../../src/components/ui';
import { spacing } from '../../src/theme/spacing';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatDate,
  isTaskOverdue,
} from '../../src/utils/task';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTaskById, toggleTaskStatus, removeTask } = useTasks();
  const { colors } = useTheme();

  const task = id ? getTaskById(id) : undefined;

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

  const handleDelete = () => {
    Alert.alert('Удаление задачи', `Вы уверены, что хотите удалить «${task.title}»?`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          removeTask(task.id);
          router.back();
        },
      },
    ]);
  };

  const handleEdit = () => {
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
      </View>

      {/* Кнопки действий с использованием AppButton */}
      <View style={styles.actionsContainer}>
        <AppButton
          title={isCompleted ? 'Вернуть в работу' : 'Отметить выполненной'}
          onPress={() => toggleTaskStatus(task.id)}
          variant={isCompleted ? 'secondary' : 'primary'}
          size="md"
        />

        <AppButton
          title="Редактировать задачу"
          onPress={handleEdit}
          variant="outline"
          size="md"
        />

        <AppButton
          title="Удалить задачу"
          onPress={handleDelete}
          variant="danger"
          size="md"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
