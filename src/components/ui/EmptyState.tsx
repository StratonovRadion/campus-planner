import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppButton } from './AppButton';

export interface EmptyStateProps {
  title: string;
  description?: string;
  symbol?: string;
  icon?: React.ReactNode;
  actionTitle?: string;
  onAction?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  symbol = '📋',
  icon,
  actionTitle,
  onAction,
  containerStyle,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.emptyBg,
          borderColor: colors.border,
        },
        containerStyle,
      ]}
    >
      {icon ? (
        <View style={styles.iconWrapper}>{icon}</View>
      ) : symbol ? (
        <Text style={styles.symbol}>{symbol}</Text>
      ) : null}

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      {description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {description}
        </Text>
      ) : null}

      {actionTitle && onAction ? (
        <View style={styles.actionWrapper}>
          <AppButton
            title={actionTitle}
            onPress={onAction}
            size="sm"
            variant="primary"
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
  },
  iconWrapper: {
    marginBottom: spacing.sm,
  },
  symbol: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 280,
  },
  actionWrapper: {
    marginTop: spacing.md,
  },
});
