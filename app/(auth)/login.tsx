import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Screen, AppInput, AppButton } from '../../src/components/ui';
import { useAuth, useTheme } from '../../src/hooks';
import { spacing } from '../../src/theme/spacing';

export default function LoginScreen() {
  const { signIn, sessionError, restoreSession } = useAuth();
  const { colors } = useTheme();

  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    login?: string;
    password?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const trimmedLogin = login.trim();
    const nextErrors: { login?: string; password?: string } = {};

    if (!trimmedLogin) {
      nextErrors.login = 'Введите логин';
    }
    if (!password.trim()) {
      nextErrors.password = 'Введите пароль';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError(null);
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await signIn({ login: trimmedLogin, password });
      setPassword('');
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Не удалось выполнить вход. Попробуйте ещё раз.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scrollable contentContainerStyle={styles.screenContent}>
      <View style={styles.headerBlock}>
        <Text style={[styles.appTitle, { color: colors.text }]}>
          Campus Planner
        </Text>
        <Text style={[styles.appSubtitle, { color: colors.textSecondary }]}>
          Войдите в учебную учётную запись для доступа к планировщику
        </Text>
      </View>

      {sessionError ? (
        <View
          style={[
            styles.banner,
            {
              backgroundColor: colors.warning + '18',
              borderColor: colors.warning,
            },
          ]}
        >
          <Text style={[styles.bannerText, { color: colors.text }]}>
            {sessionError}
          </Text>
          <AppButton
            title="Повторить проверку сессии"
            onPress={restoreSession}
            variant="secondary"
            size="sm"
            style={styles.retryButton}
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
        <Text style={[styles.cardTitle, { color: colors.text }]}>Вход</Text>

        <AppInput
          label="Логин"
          placeholder="Введите логин"
          value={login}
          onChangeText={(text) => {
            setLogin(text);
            if (fieldErrors.login && text.trim()) {
              setFieldErrors((prev) => ({ ...prev, login: undefined }));
            }
            if (submitError) setSubmitError(null);
          }}
          error={fieldErrors.login}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          returnKeyType="next"
        />

        <AppInput
          label="Пароль"
          placeholder="Введите пароль"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (fieldErrors.password && text.trim()) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
            if (submitError) setSubmitError(null);
          }}
          error={fieldErrors.password}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          rightAccessory={
            <TouchableOpacity
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? 'Скрыть пароль' : 'Показать пароль'
              }
            >
              <Text style={[styles.toggleText, { color: colors.primary }]}>
                {showPassword ? 'Скрыть' : 'Показать'}
              </Text>
            </TouchableOpacity>
          }
        />

        {submitError ? (
          <View
            style={[
              styles.errorBox,
              {
                backgroundColor: colors.danger + '16',
                borderColor: colors.danger,
              },
            ]}
          >
            <Text style={[styles.errorBoxText, { color: colors.danger }]}>
              {submitError}
            </Text>
          </View>
        ) : null}

        <AppButton
          title={isSubmitting ? 'Вход...' : 'Войти'}
          onPress={handleSubmit}
          variant="primary"
          size="md"
          loading={isSubmitting}
          disabled={isSubmitting}
          style={styles.submitButton}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  headerBlock: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  appSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
  banner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: {
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  retryButton: {
    alignSelf: 'flex-start',
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  errorBoxText: {
    fontSize: 13,
    fontWeight: '500',
  },
  submitButton: {
    marginTop: spacing.xs,
  },
});
