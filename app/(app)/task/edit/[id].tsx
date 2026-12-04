import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { TaskForm } from '../../../../src/components/task/TaskForm';
import { Screen, EmptyState } from '../../../../src/components/ui';
import { useTasks } from '../../../../src/hooks/useTasks';
import { TaskFormData } from '../../../../src/types/task';

export default function EditTaskScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTaskById, updateTask } = useTasks();

  const task = id ? getTaskById(id) : undefined;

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

  const handleSave = (data: TaskFormData) => {
    updateTask(task.id, data);
    router.back();
  };

  return (
    <Screen scrollable keyboardShouldPersistTaps="handled">
      <TaskForm
        initialValues={{
          title: task.title,
          subject: task.subject,
          priority: task.priority,
          dueDate: task.dueDate,
        }}
        isEditing={true}
        submitButtonText="Сохранить изменения"
        onSubmit={handleSave}
      />
    </Screen>
  );
}
