import React, { useEffect } from 'react';
import { StyleSheet, Text, View, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';

export interface ProgressBarProps {
  total: number;
  completed: number;
  title?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  total,
  completed,
  title = 'Прогресс выполнения',
  containerStyle,
}) => {
  const { colors } = useTheme();

  // Доля выполненных задач: от 0 до 1 (если задач нет, 0)
  const progressRatio =
    total > 0 ? Math.min(Math.max(completed / total, 0), 1) : 0;
  const percentage = Math.round(progressRatio * 100);

  // Анимация изменения числового значения с withTiming
  const progressAnim = useSharedValue(progressRatio);

  useEffect(() => {
    progressAnim.value = withTiming(progressRatio, { duration: 450 });
  }, [progressRatio]);

  const animatedBarStyle = useAnimatedStyle(() => {
    return {
      width: `${progressAnim.value * 100}%`,
    };
  });

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
        containerStyle,
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.percentage, { color: colors.primary }]}>
          {percentage}%
        </Text>
      </View>

      {/* Полоса прогресса */}
      <View
        style={[
          styles.track,
          {
            backgroundColor: colors.filterInactiveBg,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: percentage === 100 ? colors.success : colors.primary,
            },
            animatedBarStyle,
          ]}
        />
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {total === 0
            ? 'Нет задач'
            : percentage === 100
            ? 'Все задачи выполнены! 🎉'
            : `Выполнено ${completed} из ${total} задач`}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
  },
  percentage: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  track: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginVertical: spacing.xs,
  },
  fill: {
    height: '100%',
    borderRadius: 5,
  },
  footerRow: {
    marginTop: spacing.xs,
  },
  subtitle: {
    fontSize: 12,
  },
});
