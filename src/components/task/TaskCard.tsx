import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Task } from '../../types/task';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import {
  PRIORITY_LABELS,
  formatDate,
  isTaskOverdue,
} from '../../utils/task';

export interface TaskCardProps {
  task: Task;
  onPress: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onToggleStatus,
  onDelete,
}) => {
  const { colors } = useTheme();

  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);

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
          borderColor: overdue ? colors.danger : colors.border,
        },
        isCompleted && styles.cardCompleted,
      ]}
      onPress={() => onPress(task.id)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`Задача ${task.title}, статус: ${isCompleted ? 'завершена' : 'активна'}`}
    >
      {/* Чекбокс переключения статуса */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          { borderColor: colors.border },
          isCompleted && {
            backgroundColor: colors.success,
            borderColor: colors.success,
          },
        ]}
        onPress={() => onToggleStatus(task.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isCompleted }}
      >
        {isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      {/* Информация о задаче */}
      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: colors.text },
            isCompleted && [styles.titleCompleted, { color: colors.textSecondary }],
          ]}
          numberOfLines={2}
        >
          {task.title}
        </Text>

        <Text style={[styles.details, { color: colors.textSecondary }]}>
          {task.subject}
        </Text>

        <View style={styles.metaRow}>
          {/* Бейдж приоритета */}
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  task.priority === 'high'
                    ? colors.danger + '22'
                    : task.priority === 'medium'
                    ? colors.warning + '22'
                    : colors.filterInactiveBg,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color:
                    task.priority === 'high'
                      ? colors.danger
                      : task.priority === 'medium'
                      ? colors.warning
                      : colors.textSecondary,
                },
              ]}
            >
              {PRIORITY_LABELS[task.priority]}
            </Text>
          </View>

          {/* Срок сдачи / просрочка */}
          {task.dueDate ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: overdue ? colors.danger + '22' : colors.badgeBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: overdue ? colors.danger : colors.primary },
                ]}
              >
                {overdue ? '⚠️ Срок: ' : '📅 '}
                {formatDate(task.dueDate)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Кнопка быстрого удаления */}
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeletePress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Удалить задачу"
        >
          <Text style={[styles.deleteButtonText, { color: colors.textSecondary }]}>
            ✕
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardCompleted: {
    opacity: 0.65,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 4,
    marginTop: 2,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    marginRight: spacing.xs,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
  },
  details: {
    fontSize: 13,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  deleteButton: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
