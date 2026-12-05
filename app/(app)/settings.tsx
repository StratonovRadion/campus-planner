import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useAuth, useTasks, useTheme } from '../../src/hooks';
import { ThemeMode } from '../../src/types/theme';
import { Screen, AppButton } from '../../src/components/ui';
import { spacing } from '../../src/theme/spacing';

export default function SettingsScreen() {
  const { theme, setTheme, colors } = useTheme();
  const { user, signOut } = useAuth();
  const { resetFilters } = useTasks();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSelectTheme = (mode: ThemeMode) => {
    setTheme(mode);
  };

  const handleSignOut = () => {
    if (isSigningOut) return;

    Alert.alert('Выход из аккаунта', 'Вы уверены, что хотите выйти?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Выйти',
        style: 'destructive',
        onPress: async () => {
          setIsSigningOut(true);
          try {
            resetFilters();
            await signOut();
          } finally {
            setIsSigningOut(false);
          }
        },
      },
    ]);
  };

  return (
    <Screen scrollable>
      {user ? (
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
            Учётная запись
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
            Текущая активная сессия пользователя
          </Text>

          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: colors.statBg,
                borderColor: colors.border,
              },
            ]}
          >
            <View>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user.name}
              </Text>
              <Text style={[styles.userLogin, { color: colors.textSecondary }]}>
                @{user.login}
              </Text>
            </View>
          </View>

          <AppButton
            title="Выйти"
            onPress={handleSignOut}
            variant="danger"
            size="md"
            loading={isSigningOut}
            disabled={isSigningOut}
            style={styles.signOutButton}
          />
        </View>
      ) : null}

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
    marginBottom: spacing.md,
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
  userName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  userLogin: {
    fontSize: 13,
    marginTop: 2,
  },
  signOutButton: {
    marginTop: spacing.md,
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
