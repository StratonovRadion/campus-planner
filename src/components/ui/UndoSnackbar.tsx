import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';

export interface UndoSnackbarProps {
  visible: boolean;
  taskTitle: string;
  onUndo: () => void;
  onDismiss: () => void;
  durationMs?: number;
}

export const UndoSnackbar: React.FC<UndoSnackbarProps> = ({
  visible,
  taskTitle,
  onUndo,
  onDismiss,
  durationMs = 5000,
}) => {
  const { colors } = useTheme();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onDismiss();
      }, durationMs);
    } else {
      if (timerRef.current) clearTimeout(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [visible, durationMs, onDismiss]);

  if (!visible) return null;

  return (
    <Animated.View
      entering={FadeInDown.springify()}
      exiting={FadeOutDown.duration(300)}
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.textContainer}>
        <Text style={[styles.mainText, { color: colors.text }]} numberOfLines={1}>
          Удалено: «{taskTitle}»
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.undoButton, { backgroundColor: colors.primary + '22' }]}
        onPress={onUndo}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Отменить удаление"
      >
        <Text style={[styles.undoButtonText, { color: colors.primary }]}>
          Отменить
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.closeButton}
        onPress={onDismiss}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Закрыть уведомление"
      >
        <Text style={[styles.closeButtonText, { color: colors.textSecondary }]}>
          ✕
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 100,
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.sm,
  },
  mainText: {
    fontSize: 13,
    fontWeight: '500',
  },
  undoButton: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 4,
    borderRadius: 8,
    marginRight: spacing.xs,
  },
  undoButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: spacing.xs,
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
