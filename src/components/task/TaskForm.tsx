import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { TaskPriority, TaskFormData } from '../../types/task';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';
import { AppInput } from '../ui/AppInput';
import { AppButton } from '../ui/AppButton';
import { DatePickerModal } from '../ui/DatePickerModal';
import {
  getTaskDraft,
  saveTaskDraft,
  clearTaskDraft,
} from '../../storage/draftStorage';

export interface TaskFormProps {
  initialValues?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => void | boolean | Promise<void | boolean>;
  submitButtonText?: string;
  isEditing?: boolean;
  isSubmitting?: boolean;
}

const PRIORITIES: { key: TaskPriority; label: string }[] = [
  { key: 'low', label: 'Низкий' },
  { key: 'medium', label: 'Средний' },
  { key: 'high', label: 'Высокий' },
];

const formatYMD = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function isValidCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day
  );
}

export const TaskForm: React.FC<TaskFormProps> = ({
  initialValues,
  onSubmit,
  submitButtonText,
  isEditing = false,
  isSubmitting = false,
}) => {
  const { colors } = useTheme();

  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [subject, setSubject] = useState(initialValues?.subject ?? '');
  const [priority, setPriority] = useState<TaskPriority>(
    initialValues?.priority ?? 'medium'
  );
  const [dueDate, setDueDate] = useState(initialValues?.dueDate ?? '');
  const [errors, setErrors] = useState<{
    title?: string;
    subject?: string;
    dueDate?: string;
  }>({});
  const [isDraftLoaded, setIsDraftLoaded] = useState(isEditing);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);

  // Восстановление черновика при создании новой задачи
  useEffect(() => {
    if (isEditing) return;

    let isMounted = true;
    async function checkDraft() {
      try {
        const draft = await getTaskDraft();
        if (!isMounted) return;

        if (draft && (draft.title.trim() || draft.subject.trim() || draft.dueDate)) {
          Alert.alert(
            'Черновик задачи',
            'Найден ранее сохранённый черновик. Хотите восстановить введённые данные?',
            [
              {
                text: 'Удалить черновик',
                style: 'destructive',
                onPress: async () => {
                  await clearTaskDraft();
                  setIsDraftLoaded(true);
                },
              },
              {
                text: 'Восстановить',
                onPress: () => {
                  setTitle(draft.title || '');
                  setSubject(draft.subject || '');
                  setPriority(draft.priority || 'medium');
                  setDueDate(draft.dueDate || '');
                  setIsDraftLoaded(true);
                },
              },
            ]
          );
        } else {
          setIsDraftLoaded(true);
        }
      } catch (err) {
        console.error('Ошибка проверки черновика:', err);
        setIsDraftLoaded(true);
      }
    }

    checkDraft();

    return () => {
      isMounted = false;
    };
  }, [isEditing]);

  // Автосохранение черновика при изменениях
  useEffect(() => {
    if (isEditing || !isDraftLoaded) return;

    if (title.trim() || subject.trim() || dueDate.trim()) {
      saveTaskDraft({
        title,
        subject,
        priority,
        dueDate: dueDate.trim() || null,
      });
    } else {
      clearTaskDraft();
    }
  }, [title, subject, priority, dueDate, isEditing, isDraftLoaded]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();
    const trimmedDueDate = dueDate.trim();

    const newErrors: {
      title?: string;
      subject?: string;
      dueDate?: string;
    } = {};

    if (!trimmedTitle) {
      newErrors.title = 'Введите название задачи';
    } else if (trimmedTitle.length > 120) {
      newErrors.title = 'Название не должно превышать 120 символов';
    }

    if (!trimmedSubject) {
      newErrors.subject = 'Укажите предмет';
    } else if (trimmedSubject.length > 80) {
      newErrors.subject = 'Название предмета не должно превышать 80 символов';
    }

    // Проверка формата и существования календарной даты (ГГГГ-ММ-ДД)
    if (trimmedDueDate && !isValidCalendarDate(trimmedDueDate)) {
      newErrors.dueDate =
        'Укажите корректную дату в формате ГГГГ-ММ-ДД (например, 2026-12-31)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Alert.alert('Ошибка', 'Пожалуйста, исправьте ошибки в форме перед сохранением.');
      return;
    }

    const result = await onSubmit({
      title: trimmedTitle,
      subject: trimmedSubject,
      priority,
      dueDate: trimmedDueDate || null,
    });

    if (!isEditing && result !== false) {
      await clearTaskDraft();
    }
  };

  const setPresetDate = (daysOffset: number) => {
    if (isSubmitting) return;
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    setDueDate(formatYMD(d));
    if (errors.dueDate) {
      setErrors((prev) => ({ ...prev, dueDate: undefined }));
    }
  };

  const baseButtonText =
    submitButtonText || (isEditing ? 'Сохранить изменения' : 'Создать задачу');
  const buttonText = isSubmitting ? 'Сохранение…' : baseButtonText;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.formTitle, { color: colors.text }]}>
        {isEditing ? 'Редактирование задачи' : 'Параметры задачи'}
      </Text>

      {/* Поле Название с использованием AppInput */}
      <AppInput
        label="Название задачи *"
        placeholder="Например, Лабораторная работа №7"
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          if (errors.title && text.trim()) {
            setErrors((prev) => ({ ...prev, title: undefined }));
          }
        }}
        error={errors.title}
        editable={!isSubmitting}
      />

      {/* Поле Предмет с использованием AppInput */}
      <AppInput
        label="Предмет *"
        placeholder="Например, Мобильная разработка"
        value={subject}
        onChangeText={(text) => {
          setSubject(text);
          if (errors.subject && text.trim()) {
            setErrors((prev) => ({ ...prev, subject: undefined }));
          }
        }}
        error={errors.subject}
        editable={!isSubmitting}
      />

      {/* Срок сдачи (dueDate) с вводом текста и кнопкой выбора из календаря */}
      <AppInput
        label="Срок сдачи (необязательно)"
        placeholder="ГГГГ-ММ-ДД, например 2026-12-15"
        value={dueDate}
        onChangeText={(text) => {
          setDueDate(text);
          if (errors.dueDate) {
            setErrors((prev) => ({ ...prev, dueDate: undefined }));
          }
        }}
        error={errors.dueDate}
        hint="Введите дату вручную или нажмите на календарь"
        editable={!isSubmitting}
        rightAccessory={
          <TouchableOpacity
            style={styles.calendarIconButton}
            onPress={() => !isSubmitting && setIsCalendarVisible(true)}
            disabled={isSubmitting}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Открыть календарь для выбора даты"
          >
            <Text style={styles.calendarIconEmoji}>📅</Text>
          </TouchableOpacity>
        }
      />

      {/* Быстрые чипы для быстрого выбора дедлайна */}
      <View style={styles.quickDateRow}>
        <TouchableOpacity
          style={[
            styles.quickDateChip,
            { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
          ]}
          onPress={() => setIsCalendarVisible(true)}
          disabled={isSubmitting}
          activeOpacity={0.7}
        >
          <Text style={[styles.quickDateText, { color: colors.primary }]}>
            📅 Календарь
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickDateChip,
            { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
          ]}
          onPress={() => setPresetDate(0)}
          disabled={isSubmitting}
          activeOpacity={0.7}
        >
          <Text style={[styles.quickDateText, { color: colors.text }]}>Сегодня</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickDateChip,
            { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
          ]}
          onPress={() => setPresetDate(1)}
          disabled={isSubmitting}
          activeOpacity={0.7}
        >
          <Text style={[styles.quickDateText, { color: colors.text }]}>Завтра</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.quickDateChip,
            { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
          ]}
          onPress={() => setPresetDate(7)}
          disabled={isSubmitting}
          activeOpacity={0.7}
        >
          <Text style={[styles.quickDateText, { color: colors.text }]}>+1 неделя</Text>
        </TouchableOpacity>

        {dueDate ? (
          <TouchableOpacity
            style={[
              styles.quickDateChip,
              { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
            ]}
            onPress={() => setDueDate('')}
            disabled={isSubmitting}
            activeOpacity={0.7}
          >
            <Text style={[styles.quickDateText, { color: colors.danger }]}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Модальное окно календаря */}
      <DatePickerModal
        visible={isCalendarVisible}
        selectedDate={dueDate}
        onClose={() => setIsCalendarVisible(false)}
        onSelectDate={(newDate) => {
          setDueDate(newDate);
          if (errors.dueDate) {
            setErrors((prev) => ({ ...prev, dueDate: undefined }));
          }
        }}
      />

      {/* Выбор приоритета */}
      <View style={styles.prioritySection}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Приоритет
        </Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((item) => {
            const isSelected = priority === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.priorityButton,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.filterInactiveBg,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setPriority(item.key)}
                disabled={isSubmitting}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    {
                      color: isSelected ? colors.primaryText : colors.text,
                      fontWeight: isSelected ? 'bold' : 'normal',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Кнопка отправки с использованием AppButton */}
      <AppButton
        title={buttonText}
        onPress={handleSubmit}
        variant="primary"
        size="md"
        loading={isSubmitting}
        disabled={isSubmitting}
        style={styles.submitButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  formTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  prioritySection: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityButtonText: {
    fontSize: 13,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  calendarIconButton: {
    padding: spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarIconEmoji: {
    fontSize: 18,
  },
  quickDateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
    marginTop: -spacing.xs,
    marginBottom: spacing.md,
  },
  quickDateChip: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDateText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
