import React from 'react';
import { StyleSheet, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { TaskForm } from '../../src/components/TaskForm';
import { useTasks } from '../../src/context/TaskContext';
import { useTheme } from '../../src/context/ThemeContext';
import { TaskFormData } from '../../src/types/task';

export default function NewTaskScreen() {
  const { addTask } = useTasks();
  const { colors } = useTheme();

  const handleCreate = (data: TaskFormData) => {
    addTask(data);
    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TaskForm onSubmit={handleCreate} isEditing={false} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
});
