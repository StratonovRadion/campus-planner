import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Alert,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Task } from '../../types/task';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';
import { TaskCard } from './TaskCard';

export const SWIPE_ACTION_THRESHOLD = 75;
export const MAX_SWIPE_TRANSLATION = 125;

export interface SwipeableTaskCardProps {
  task: Task;
  onPress: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDelete?: (id: string) => void;
  isNewlyCreated?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const SwipeableTaskCard: React.FC<SwipeableTaskCardProps> = ({
  task,
  onPress,
  onToggleStatus,
  onDelete,
  isNewlyCreated = false,
  style,
}) => {
  const { colors } = useTheme();

  const isCompleted = task.status === 'completed';

  // 1. Горизонтальное смещение для жеста свайпа
  const translateX = useSharedValue(0);

  const handleStatusSwipeConfirmed = () => {
    onToggleStatus(task.id);
  };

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

  // 2. Определение панорамного жеста Gesture.Pan()
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-15, 15])
    .onUpdate((event) => {
      // Ограничение смещения карточки с сопротивлением
      let translation = event.translationX;
      if (translation > MAX_SWIPE_TRANSLATION) {
        translation =
          MAX_SWIPE_TRANSLATION + (translation - MAX_SWIPE_TRANSLATION) * 0.15;
      } else if (translation < -MAX_SWIPE_TRANSLATION) {
        translation =
          -MAX_SWIPE_TRANSLATION + (translation + MAX_SWIPE_TRANSLATION) * 0.15;
      }
      translateX.value = translation;
    })
    .onEnd((event) => {
      const returnConfig = {
        duration: 220,
        easing: Easing.out(Easing.quad),
      };

      if (event.translationX > SWIPE_ACTION_THRESHOLD) {
        // Свайп вправо: изменение статуса задачи
        translateX.value = withTiming(0, returnConfig);
        runOnJS(handleStatusSwipeConfirmed)();
      } else if (event.translationX < -SWIPE_ACTION_THRESHOLD) {
        // Свайп влево: запрос подтверждения удаления
        translateX.value = withTiming(0, returnConfig);
        runOnJS(handleDeletePress)();
      } else {
        // Порог не достигнут: плавный возврат карточки на место без покачиваний
        translateX.value = withTiming(0, returnConfig);
      }
    });

  // 3. Анимированные стили для фоновых зон действий (интерполяция по translateX)
  const animatedLeftActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_ACTION_THRESHOLD * 0.4, SWIPE_ACTION_THRESHOLD],
      [0, 0.5, 1],
      'clamp'
    );
    const scale = interpolate(
      translateX.value,
      [0, SWIPE_ACTION_THRESHOLD],
      [0.8, 1.05],
      'clamp'
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  const animatedRightActionStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_ACTION_THRESHOLD, -SWIPE_ACTION_THRESHOLD * 0.4, 0],
      [1, 0.5, 0],
      'clamp'
    );
    const scale = interpolate(
      translateX.value,
      [-SWIPE_ACTION_THRESHOLD, 0],
      [1.05, 0.8],
      'clamp'
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  // 4. Смещение передней карточки
  const animatedSwipeStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View style={[styles.cardContainer, style]}>
      {/* Задний фоновый слой с действиями свайпа */}
      <View style={[styles.backgroundActions, { borderRadius: 12 }]}>
        {/* Левая область (свайп вправо): статус «Выполнить» / «В работу» */}
        <Animated.View
          style={[
            styles.actionSide,
            styles.actionLeftSide,
            { backgroundColor: colors.success },
            animatedLeftActionStyle,
          ]}
        >
          <Text style={styles.actionIcon}>✓</Text>
          <Text style={styles.actionText}>
            {isCompleted ? 'В работу' : 'Выполнить'}
          </Text>
        </Animated.View>

        {/* Правая область (свайп влево): подтверждение удаления */}
        <Animated.View
          style={[
            styles.actionSide,
            styles.actionRightSide,
            { backgroundColor: colors.danger },
            animatedRightActionStyle,
          ]}
        >
          <Text style={styles.actionIcon}>🗑️</Text>
          <Text style={styles.actionText}>Удалить</Text>
        </Animated.View>
      </View>

      {/* Передняя карточка, обёрнутая в GestureDetector */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedSwipeStyle}>
          <TaskCard
            task={task}
            onPress={onPress}
            onToggleStatus={onToggleStatus}
            onDelete={onDelete}
            isNewlyCreated={isNewlyCreated}
          />
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: spacing.sm + 2,
    position: 'relative',
  },
  backgroundActions: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  actionSide: {
    width: '50%',
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  actionLeftSide: {
    alignItems: 'flex-start',
  },
  actionRightSide: {
    alignItems: 'flex-end',
    marginLeft: 'auto',
  },
  actionIcon: {
    fontSize: 20,
    color: '#ffffff',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  actionText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: 'bold',
  },
});
