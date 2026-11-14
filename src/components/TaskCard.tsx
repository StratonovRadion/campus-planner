import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Task, TaskPriority } from '../types/task';
import { useTheme } from '../context/ThemeContext';

interface TaskCardProps {
  task: Task;
  onPress: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDelete?: (id: string) => void;
}

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onToggleStatus,
  onDelete,
}) => {
  const { colors } = useTheme();

  const handleDeletePress = () => {
    if (!onDelete) return;
    Alert.alert('Удаление задачи', `Удалить «${task.title}»?`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => onDelete(task.id),
      },
    ]);
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
        task.isCompleted && styles.cardCompleted,
      ]}
      onPress={() => onPress(task.id)}
      activeOpacity={0.7}
    >
      {/* Кнопка статуса / Чекбокс */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          { borderColor: colors.textSecondary },
          task.isCompleted && {
            backgroundColor: colors.success,
            borderColor: colors.success,
          },
        ]}
        onPress={() => onToggleStatus(task.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {task.isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      {/* Информация о задаче */}
      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: colors.text },
            task.isCompleted && [styles.titleCompleted, { color: colors.textSecondary }],
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        <Text style={[styles.details, { color: colors.textSecondary }]}>
          Предмет: {task.subject} | Приоритет: {PRIORITY_LABELS[task.priority]}
        </Text>
      </View>

      {/* Кнопка удаления */}
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeletePress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={[styles.deleteButtonText, { color: colors.danger }]}>✕</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  cardCompleted: {
    opacity: 0.6,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  details: {
    fontSize: 12,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
