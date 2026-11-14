import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Task, TaskPriority } from '../types/task';

interface TaskCardProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; bg: string; color: string; border: string }
> = {
  low: {
    label: 'Низкий',
    bg: '#E8F5E9',
    color: '#2E7D32',
    border: '#C8E6C9',
  },
  medium: {
    label: 'Средний',
    bg: '#FFF3E0',
    color: '#E65100',
    border: '#FFE0B2',
  },
  high: {
    label: 'Высокий',
    bg: '#FFEBEE',
    color: '#C62828',
    border: '#FFCDD2',
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleStatus,
  onDelete,
}) => {
  const priorityInfo = PRIORITY_CONFIG[task.priority];

  const handleDeletePress = () => {
    Alert.alert(
      'Удаление задачи',
      `Вы действительно хотите удалить задачу «${task.title}»?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => onDelete(task.id),
        },
      ]
    );
  };

  return (
    <View
      style={[
        styles.card,
        task.isCompleted && styles.cardCompleted,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.checkbox,
          task.isCompleted && styles.checkboxCompleted,
        ]}
        onPress={() => onToggleStatus(task.id)}
        activeOpacity={0.7}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.isCompleted }}
        accessibilityLabel={`Отметить задачу ${task.title} как ${task.isCompleted ? 'невыполненную' : 'выполненную'}`}
      >
        {task.isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            task.isCompleted && styles.titleCompleted,
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.subjectBadge}>
            <Text style={styles.subjectIcon}>📖</Text>
            <Text style={styles.subjectText} numberOfLines={1}>
              {task.subject}
            </Text>
          </View>

          <View
            style={[
              styles.priorityBadge,
              {
                backgroundColor: priorityInfo.bg,
                borderColor: priorityInfo.border,
              },
            ]}
          >
            <Text
              style={[
                styles.priorityText,
                { color: priorityInfo.color },
              ]}
            >
              {priorityInfo.label}
            </Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={handleDeletePress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Удалить задачу ${task.title}`}
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardCompleted: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    opacity: 0.65,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    lineHeight: 16,
  },
  content: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  subjectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    maxWidth: 160,
  },
  subjectIcon: {
    fontSize: 11,
    marginRight: 4,
  },
  subjectText: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
});
