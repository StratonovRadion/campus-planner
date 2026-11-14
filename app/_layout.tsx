import React from 'react';
import { Stack, router } from 'expo-router';
import { View, ActivityIndicator, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { TaskProvider } from '../src/context/TaskContext';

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
            backgroundColor: colors.background,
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
    <ThemeProvider>
      <TaskProvider>
        <RootLayoutNav />
      </TaskProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
