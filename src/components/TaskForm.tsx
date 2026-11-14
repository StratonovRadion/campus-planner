import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { TaskPriority, TaskFormData } from '../types/task';
import { useTheme } from '../context/ThemeContext';
import {
  getTaskDraft,
  saveTaskDraft,
  clearTaskDraft,
} from '../storage/draftStorage';

interface TaskFormProps {
  initialValues?: TaskFormData;
  onSubmit: (data: TaskFormData) => void;
  submitButtonText?: string;
  isEditing?: boolean;
}

const PRIORITIES: { key: TaskPriority; label: string }[] = [
  { key: 'low', label: 'Низкий' },
  { key: 'medium', label: 'Средний' },
  { key: 'high', label: 'Высокий' },
];

export const TaskForm: React.FC<TaskFormProps> = ({
  initialValues,
  onSubmit,
  submitButtonText,
  isEditing = false,
}) => {
  const { colors } = useTheme();

  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [subject, setSubject] = useState(initialValues?.subject ?? '');
  const [priority, setPriority] = useState<TaskPriority>(
    initialValues?.priority ?? 'medium'
  );
  const [errors, setErrors] = useState<{ title?: string; subject?: string }>({});
  const [isDraftLoaded, setIsDraftLoaded] = useState(isEditing);

  // Проверка и предложение восстановить черновик для создания новой задачи (дополнительное задание)
  useEffect(() => {
    if (isEditing) return;

    let isMounted = true;
    async function checkDraft() {
      try {
        const draft = await getTaskDraft();
        if (!isMounted) return;

        if (draft && (draft.title.trim() || draft.subject.trim())) {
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
                  setTitle(draft.title);
                  setSubject(draft.subject);
                  setPriority(draft.priority);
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

  // Автоматическое сохранение черновика при изменении данных (только в режиме создания)
  useEffect(() => {
    if (isEditing || !isDraftLoaded) return;

    if (title.trim() || subject.trim()) {
      saveTaskDraft({ title, subject, priority });
    } else {
      clearTaskDraft();
    }
  }, [title, subject, priority, isEditing, isDraftLoaded]);

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    const newErrors: { title?: string; subject?: string } = {};

    if (!trimmedTitle) {
      newErrors.title = 'Введите название задачи';
    }

    if (!trimmedSubject) {
      newErrors.subject = 'Укажите предмет';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      Alert.alert('Ошибка', 'Пожалуйста, заполните обязательные поля: название и предмет.');
      return;
    }

    // Если это создание новой задачи — удаляем черновик
    if (!isEditing) {
      await clearTaskDraft();
    }

    onSubmit({
      title: trimmedTitle,
      subject: trimmedSubject,
      priority,
    });
  };

  const buttonText =
    submitButtonText || (isEditing ? 'Сохранить изменения' : 'Создать задачу');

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

      {/* Поле названия */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Название задачи *
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBg,
              borderColor: errors.title ? colors.danger : colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Например, Лабораторная работа №2"
          placeholderTextColor={colors.textSecondary}
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title && text.trim()) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
        />
        {errors.title && (
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {errors.title}
          </Text>
        )}
      </View>

      {/* Поле предмета */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          Предмет *
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBg,
              borderColor: errors.subject ? colors.danger : colors.border,
              color: colors.text,
            },
          ]}
          placeholder="Например, Мобильная разработка"
          placeholderTextColor={colors.textSecondary}
          value={subject}
          onChangeText={(text) => {
            setSubject(text);
            if (errors.subject && text.trim()) {
              setErrors((prev) => ({ ...prev, subject: undefined }));
            }
          }}
        />
        {errors.subject && (
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {errors.subject}
          </Text>
        )}
      </View>

      {/* Приоритет */}
      <View style={styles.field}>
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
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    {
                      color: isSelected ? '#ffffff' : colors.text,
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

      {/* Кнопка отправки формы */}
      <TouchableOpacity
        style={[styles.submitButton, { backgroundColor: colors.primary }]}
        onPress={handleSubmit}
        activeOpacity={0.8}
      >
        <Text style={styles.submitButtonText}>{buttonText}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 14,
    marginBottom: 12,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  errorText: {
    fontSize: 12,
    marginTop: 3,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityButtonText: {
    fontSize: 13,
  },
  submitButton: {
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
