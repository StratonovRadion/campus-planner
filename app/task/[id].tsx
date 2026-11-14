import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTasks } from '../../src/context/TaskContext';
import { useTheme } from '../../src/context/ThemeContext';
import { TaskPriority } from '../../src/types/task';

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTask, toggleTaskStatus, deleteTask } = useTasks();
  const { colors } = useTheme();

  const task = id ? getTask(id) : undefined;

  if (!task) {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.notFoundTitle, { color: colors.text }]}>
          Задача не найдена
        </Text>
        <Text
          style={[styles.notFoundSubtitle, { color: colors.textSecondary }]}
        >
          Возможно, запись была удалена или передан неверный идентификатор.
        </Text>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={() => router.back()}
        >
          <Text style={styles.primaryButtonText}>Вернуться к списку</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Удаление задачи', `Вы уверены, что хотите удалить «${task.title}»?`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          deleteTask(task.id);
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
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Карточка информации о задаче */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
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

        <View style={styles.separator} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Предмет
          </Text>
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {task.subject}
          </Text>
        </View>

        <View style={styles.separator} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Приоритет
          </Text>
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {PRIORITY_LABELS[task.priority]}
          </Text>
        </View>

        <View style={styles.separator} />

        <View style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Текущий статус
          </Text>
          <Text
            style={[
              styles.statusValue,
              {
                color: task.isCompleted ? colors.success : colors.danger,
              },
            ]}
          >
            {task.isCompleted ? '✓ Выполнена' : '○ В процессе'}
          </Text>
        </View>
      </View>

      {/* Кнопки действий */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: task.isCompleted
                ? colors.filterInactiveBg
                : colors.success,
              borderColor: colors.border,
              borderWidth: task.isCompleted ? 1 : 0,
            },
          ]}
          onPress={() => toggleTaskStatus(task.id)}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.actionButtonText,
              {
                color: task.isCompleted ? colors.text : '#ffffff',
              },
            ]}
          >
            {task.isCompleted ? 'Вернуть в работу' : 'Отметить выполненной'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            { backgroundColor: colors.primary },
          ]}
          onPress={handleEdit}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionButtonText, { color: '#ffffff' }]}>
            Редактировать
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: 'transparent',
              borderWidth: 1,
              borderColor: colors.danger,
            },
          ]}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Text style={[styles.actionButtonText, { color: colors.danger }]}>
            Удалить задачу
          </Text>
        </TouchableOpacity>
      </View>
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
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  notFoundSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 16,
    marginBottom: 16,
  },
  fieldRow: {
    paddingVertical: 6,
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
  separator: {
    height: 1,
    backgroundColor: '#eeeeee',
    marginVertical: 6,
  },
  actionsContainer: {
    gap: 10,
  },
  actionButton: {
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  primaryButton: {
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
