import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  interpolate,
  interpolateColor,
} from 'react-native-reanimated';
import { Task } from '../../types/task';
import { useTheme } from '../../hooks/useTheme';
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
  isNewlyCreated?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onToggleStatus,
  onDelete,
  isNewlyCreated = false,
  style,
}) => {
  const { colors } = useTheme();

  const isCompleted = task.status === 'completed';
  const overdue = isTaskOverdue(task);

  // Локальное состояние раскрытия карточки
  const [isExpanded, setIsExpanded] = useState(false);

  // 1. Анимация смены статуса задачи (withSpring)
  const checkmarkScale = useSharedValue(isCompleted ? 1 : 0);
  const cardOpacity = useSharedValue(isCompleted ? 0.65 : 1);

  useEffect(() => {
    checkmarkScale.value = withSpring(isCompleted ? 1 : 0, {
      damping: 12,
      stiffness: 160,
    });
    cardOpacity.value = withSpring(isCompleted ? 0.65 : 1, {
      damping: 15,
      stiffness: 120,
    });
  }, [isCompleted]);

  const animatedCheckmarkStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkmarkScale.value }],
      opacity: checkmarkScale.value,
    };
  });

  // 2. Анимация раскрытия карточки (withTiming + interpolate)
  const expandProgress = useSharedValue(0);

  useEffect(() => {
    expandProgress.value = withTiming(isExpanded ? 1 : 0, { duration: 250 });
  }, [isExpanded]);

  const animatedChevronStyle = useAnimatedStyle(() => {
    const rotate = interpolate(expandProgress.value, [0, 1], [0, 180]);
    return {
      transform: [{ rotate: `${rotate}deg` }],
    };
  });

  const animatedDetailsStyle = useAnimatedStyle(() => {
    const height = interpolate(expandProgress.value, [0, 1], [0, 150]);
    const opacity = interpolate(expandProgress.value, [0, 0.4, 1], [0, 0.2, 1]);
    return {
      maxHeight: height,
      opacity,
      overflow: 'hidden',
    };
  });

  // 3. Последовательная анимация успешного создания записи (withSequence)
  const createOffset = useSharedValue(isNewlyCreated ? 20 : 0);
  const highlightProgress = useSharedValue(0);

  useEffect(() => {
    if (isNewlyCreated) {
      createOffset.value = withSpring(0, { damping: 14, stiffness: 100 });
      highlightProgress.value = withSequence(
        withTiming(1, { duration: 250 }),
        withTiming(0, { duration: 900 })
      );
    }
  }, [isNewlyCreated]);

  const animatedCardStyle = useAnimatedStyle(() => {
    const animatedBorderColor = interpolateColor(
      highlightProgress.value,
      [0, 1],
      [overdue ? colors.danger : colors.border, colors.primary]
    );

    return {
      opacity: cardOpacity.value,
      borderColor: animatedBorderColor,
      transform: [{ translateY: createOffset.value }],
    };
  });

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
    <Animated.View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
        },
        animatedCardStyle,
        style,
      ]}
    >
      {/* Верхний компактный ряд: чекбокс, заголовок, бейдж и кнопка раскрытия */}
      <View style={styles.mainRow}>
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
          <Animated.View style={animatedCheckmarkStyle}>
            <Text style={styles.checkmark}>✓</Text>
          </Animated.View>
        </TouchableOpacity>

        {/* Нажатие на заголовок открывает экран детального просмотра */}
        <TouchableOpacity
          style={styles.infoTouch}
          onPress={() => onPress(task.id)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Открыть детали задачи: ${task.title}`}
        >
          <Text
            style={[
              styles.title,
              { color: colors.text },
              isCompleted && [
                styles.titleCompleted,
                { color: colors.textSecondary },
              ],
            ]}
            numberOfLines={2}
          >
            {task.title}
          </Text>

          {/* Приоритет в свернутом виде */}
          <View style={styles.compactMetaRow}>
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

            {task.dueDate && overdue && !isCompleted ? (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.danger + '22' },
                ]}
              >
                <Text style={[styles.badgeText, { color: colors.danger }]}>
                  ⚠️ Просрочено
                </Text>
              </View>
            ) : null}
          </View>
        </TouchableOpacity>

        {/* Кнопка «Инфо» / «Скрыть» */}
        <TouchableOpacity
          style={[
            styles.expandButton,
            {
              backgroundColor: isExpanded
                ? colors.primary + '18'
                : colors.filterInactiveBg,
              borderColor: colors.border,
            },
          ]}
          onPress={() => setIsExpanded((prev) => !prev)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          accessibilityRole="button"
          accessibilityLabel={
            isExpanded ? 'Свернуть карточку' : 'Раскрыть подробности'
          }
        >
          <Text style={[styles.expandButtonText, { color: colors.primary }]}>
            {isExpanded ? 'Скрыть' : 'Инфо'}
          </Text>
          <Animated.Text
            style={[
              styles.chevronText,
              { color: colors.primary },
              animatedChevronStyle,
            ]}
          >
            ▾
          </Animated.Text>
        </TouchableOpacity>

        {/* Кнопка удаления */}
        {onDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDeletePress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Удалить задачу"
          >
            <Text
              style={[
                styles.deleteButtonText,
                { color: colors.textSecondary },
              ]}
            >
              ✕
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Раскрываемая область с подробными данными */}
      <Animated.View style={animatedDetailsStyle}>
        <View
          style={[
            styles.detailsContainer,
            { borderTopColor: colors.border },
          ]}
        >
          <View style={styles.detailItem}>
            <Text
              style={[styles.detailLabel, { color: colors.textSecondary }]}
            >
              📚 Предмет:
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {task.subject}
            </Text>
          </View>

          {task.dueDate ? (
            <View style={styles.detailItem}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                📅 Срок сдачи:
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  overdue &&
                  !isCompleted && {
                    color: colors.danger,
                    fontWeight: 'bold',
                  },
                  !overdue && { color: colors.text },
                ]}
              >
                {formatDate(task.dueDate)}{' '}
                {overdue && !isCompleted ? '(Просрочено)' : ''}
              </Text>
            </View>
          ) : null}

          {task.createdAt ? (
            <View style={styles.detailItem}>
              <Text
                style={[styles.detailLabel, { color: colors.textSecondary }]}
              >
                🕒 Добавлено:
              </Text>
              <Text
                style={[styles.detailValue, { color: colors.textSecondary }]}
              >
                {formatDate(task.createdAt)}
              </Text>
            </View>
          ) : null}

          {/* Быстрое действие перехода к экрану деталей */}
          <View style={styles.expandedActionsRow}>
            <TouchableOpacity
              style={[
                styles.openDetailButton,
                {
                  backgroundColor: colors.filterInactiveBg,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => onPress(task.id)}
            >
              <Text
                style={[
                  styles.openDetailButtonText,
                  { color: colors.primary },
                ]}
              >
                Открыть полный экран →
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  infoTouch: {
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
  compactMetaRow: {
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
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: spacing.xs + 3,
    paddingVertical: 4,
    marginLeft: spacing.xs,
    alignSelf: 'flex-start',
  },
  expandButtonText: {
    fontSize: 11,
    fontWeight: '600',
    marginRight: 2,
  },
  chevronText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
    alignSelf: 'flex-start',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  detailsContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    width: 95,
  },
  detailValue: {
    fontSize: 13,
    flex: 1,
  },
  expandedActionsRow: {
    marginTop: spacing.xs + 2,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  openDetailButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: 6,
  },
  openDetailButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
