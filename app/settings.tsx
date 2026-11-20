import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../src/context/ThemeContext';
import { ThemeMode } from '../src/types/theme';
import { Screen, AppButton } from '../src/components/ui';
import { spacing } from '../src/theme/spacing';

export default function SettingsScreen() {
  const { theme, setTheme, colors } = useTheme();

  const handleSelectTheme = (mode: ThemeMode) => {
    setTheme(mode);
  };

  return (
    <Screen scrollable>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Тема оформления
        </Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
          Выберите тему интерфейса. Настройка автоматически сохранится в памяти устройства.
        </Text>

        <View style={styles.themeOptions}>
          <AppButton
            title={`${theme === 'light' ? '✓ ' : ''}Светлая тема`}
            onPress={() => handleSelectTheme('light')}
            variant={theme === 'light' ? 'primary' : 'secondary'}
            size="md"
          />

          <AppButton
            title={`${theme === 'dark' ? '✓ ' : ''}Тёмная тема`}
            onPress={() => handleSelectTheme('dark')}
            variant={theme === 'dark' ? 'primary' : 'secondary'}
            size="md"
          />
        </View>

        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: colors.statBg,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.previewLabel, { color: colors.textSecondary }]}>
            Текущая тема:
          </Text>
          <Text style={[styles.previewValue, { color: colors.text }]}>
            {theme === 'light' ? 'Светлая' : 'Тёмная'}
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginBottom: spacing.md,
  },
  themeOptions: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 13,
  },
  previewValue: {
    fontSize: 13,
    fontWeight: 'bold',
  },
});
