import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

export type AppButtonVariant = 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();

  // Определение стилей фона и границы в зависимости от варианта
  let backgroundColor: string = colors.primary;
  let textColor: string = colors.primaryText;
  let borderColor: string = 'transparent';
  let borderWidth = 0;

  switch (variant) {
    case 'primary':
      backgroundColor = colors.primary;
      textColor = colors.primaryText;
      break;
    case 'secondary':
      backgroundColor = colors.secondary;
      textColor = colors.secondaryText;
      borderColor = colors.border;
      borderWidth = 1;
      break;
    case 'danger':
      backgroundColor = colors.danger;
      textColor = colors.dangerText;
      break;
    case 'outline':
      backgroundColor = 'transparent';
      textColor = colors.primary;
      borderColor = colors.primary;
      borderWidth = 1;
      break;
    case 'ghost':
      backgroundColor = 'transparent';
      textColor = colors.text;
      break;
  }

  if (disabled) {
    backgroundColor = colors.disabledBg;
    textColor = colors.disabledText;
    borderColor = 'transparent';
    borderWidth = 0;
  }

  // Определение отступов и шрифта по размеру
  const sizeStyles: ViewStyle = {
    paddingVertical: size === 'sm' ? spacing.xs : size === 'lg' ? spacing.md : spacing.sm + 2,
    paddingHorizontal: size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md,
  };

  const fontSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        sizeStyles,
        {
          backgroundColor,
          borderColor,
          borderWidth,
        },
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.contentRow}>
          {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
          <Text
            style={[
              styles.text,
              {
                color: textColor,
                fontSize,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: spacing.xs,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.65,
  },
});
