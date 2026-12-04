import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ApiError } from '../../../../src/api/client';
import { TaskForm } from '../../../../src/components/task/TaskForm';
import { Screen, EmptyState } from '../../../../src/components/ui';
import {
  useTaskDetailQuery,
  useUpdateTaskMutation,
} from '../../../../src/features/tasks/useTasksQuery';
import { useTheme } from '../../../../src/hooks';
import { spacing } from '../../../../src/theme/spacing';
import { TaskFormData } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const detailQuery = useTaskDetailQuery(id);
  const updateMutation = useUpdateTaskMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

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
              ? 'Невозможно отредактировать задачу, так как она не существует.'
              : detailQuery.error instanceof Error
                ? detailQuery.error.message
                : 'Не удалось загрузить задачу.'
          }
          actionTitle={isNotFound ? 'Вернуться назад' : 'Повторить'}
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
          description="Невозможно отредактировать задачу, так как она не существует."
          actionTitle="Вернуться назад"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  const handleSave = async (data: TaskFormData) => {
    if (updateMutation.isPending) return;
    setSubmitError(null);

    try {
      await updateMutation.mutateAsync({
        id: task.id,
        input: {
          title: data.title,
          subject: data.subject,
          priority: data.priority,
          dueDate: data.dueDate,
        },
      });
      router.back();
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : 'Не удалось сохранить изменения. Попробуйте ещё раз.'
        );
      }
    }
  };

  return (
    <Screen scrollable keyboardShouldPersistTaps="handled">
      {submitError ? (
        <View
          style={[
            styles.errorBox,
            {
              backgroundColor: colors.danger + '16',
              borderColor: colors.danger,
            },
          ]}
        >
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {submitError}
          </Text>
        </View>
      ) : null}

      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
          dueDate: task.dueDate,
        }}
        isEditing={true}
        submitButtonText="Сохранить изменения"
        isSubmitting={updateMutation.isPending}
        onSubmit={handleSave}
      />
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
  errorBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.sm + 4,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
