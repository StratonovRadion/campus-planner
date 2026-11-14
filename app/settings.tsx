import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../src/context/ThemeContext';
import { ThemeMode } from '../src/types/theme';

export default function SettingsScreen() {
  const { theme, setTheme, colors } = useTheme();

  const handleSelectTheme = (mode: ThemeMode) => {
    setTheme(mode);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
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
          <TouchableOpacity
            style={[
              styles.optionButton,
              {
                backgroundColor:
                  theme === 'light'
                    ? colors.primary
                    : colors.filterInactiveBg,
                borderColor: theme === 'light' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleSelectTheme('light')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionText,
                {
                  color: theme === 'light' ? '#ffffff' : colors.text,
                  fontWeight: theme === 'light' ? 'bold' : 'normal',
                },
              ]}
            >
              {theme === 'light' ? '✓ ' : ''}Светлая тема
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.optionButton,
              {
                backgroundColor:
                  theme === 'dark'
                    ? colors.primary
                    : colors.filterInactiveBg,
                borderColor: theme === 'dark' ? colors.primary : colors.border,
              },
            ]}
            onPress={() => handleSelectTheme('dark')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionText,
                {
                  color: theme === 'dark' ? '#ffffff' : colors.text,
                  fontWeight: theme === 'dark' ? 'bold' : 'normal',
                },
              ]}
            >
              {theme === 'dark' ? '✓ ' : ''}Тёмная тема
            </Text>
          </TouchableOpacity>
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  themeOptions: {
    gap: 10,
    marginBottom: 16,
  },
  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
  },
  previewBox: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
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
