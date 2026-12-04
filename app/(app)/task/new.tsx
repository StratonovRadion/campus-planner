import React from 'react';
import { router } from 'expo-router';
import { TaskForm } from '../../../src/components/task/TaskForm';
import { Screen } from '../../../src/components/ui/Screen';
import { useTasks } from '../../../src/hooks/useTasks';
import { TaskFormData } from '../../../src/types/task';

export default function NewTaskScreen() {
  const { createTask } = useTasks();

  const handleCreate = (data: TaskFormData) => {
    const newId = createTask(data);
    router.replace({ pathname: '/', params: { createdId: newId } });
  };

  return (
    <Screen scrollable keyboardShouldPersistTaps="handled">
      <TaskForm onSubmit={handleCreate} isEditing={false} />
    </Screen>
  );
}
