import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ApiError } from '../../../src/api/client';
import { TaskForm } from '../../../src/components/task/TaskForm';
import { Screen } from '../../../src/components/ui/Screen';
import { useCreateTaskMutation } from '../../../src/features/tasks/useTasksQuery';
import { useTheme } from '../../../src/hooks';
import { spacing } from '../../../src/theme/spacing';
import { TaskFormData } from '../../../src/types/task';

export default function NewTaskScreen() {
  const { colors } = useTheme();
  const createMutation = useCreateTaskMutation();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleCreate = async (data: TaskFormData): Promise<boolean> => {
    if (createMutation.isPending) return false;
    setSubmitError(null);

    try {
      const created = await createMutation.mutateAsync({
        title: data.title,
        subject: data.subject,
        priority: data.priority,
        dueDate: data.dueDate,
      });

      router.replace({ pathname: '/', params: { createdId: created.id } });
      return true;
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        setSubmitError(
          error instanceof Error
            ? error.message
            : 'Не удалось создать задачу. Попробуйте ещё раз.'
        );
      }
      return false;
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
        onSubmit={handleCreate}
        isEditing={false}
        isSubmitting={createMutation.isPending}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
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
