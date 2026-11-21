import React from 'react';
import { Stack, router } from 'expo-router';
import { View, ActivityIndicator, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '../src/context/ThemeContext';
import { useTheme } from '../src/hooks/useTheme';
import { TasksProvider } from '../src/context/TasksContext';
import { spacing } from '../src/theme/spacing';

function RootLayoutNav() {
  const { colors, theme, isLoading } = useTheme();

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Campus Planner',
            headerRight: () => (
              <TouchableOpacity
                onPress={() => router.push('/settings')}
                style={styles.headerButton}
                accessibilityRole="button"
                accessibilityLabel="Настройки"
              >
                <Text style={[styles.headerButtonText, { color: colors.primary }]}>
                  Настройки
                </Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="task/new"
          options={{
            title: 'Новая задача',
          }}
        />
        <Stack.Screen
          name="task/[id]"
          options={{
            title: 'Детали задачи',
          }}
        />
        <Stack.Screen
          name="task/edit/[id]"
          options={{
            title: 'Редактирование',
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            title: 'Настройки',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <TasksProvider>
          <RootLayoutNav />
        </TasksProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  headerButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
