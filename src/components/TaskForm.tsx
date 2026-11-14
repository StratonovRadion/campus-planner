import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { TaskPriority } from '../types/task';

interface TaskFormProps {
  onAddTask: (title: string, subject: string, priority: TaskPriority) => void;
}

const PRIORITIES: { key: TaskPriority; label: string; activeColor: string; activeBg: string }[] = [
  { key: 'low', label: 'Низкий', activeColor: '#16A34A', activeBg: '#DCFCE7' },
  { key: 'medium', label: 'Средний', activeColor: '#D97706', activeBg: '#FEF3C7' },
  { key: 'high', label: 'Высокий', activeColor: '#DC2626', activeBg: '#FEE2E2' },
];

export const TaskForm: React.FC<TaskFormProps> = ({ onAddTask }) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [errors, setErrors] = useState<{ title?: string; subject?: string }>({});

  const handleSubmit = () => {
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
      Alert.alert(
        'Ошибка заполнения',
        'Пожалуйста, заполните обязательные поля: название задачи и предмет.'
      );
      return;
    }

    // Добавление задачи
    onAddTask(trimmedTitle, trimmedSubject, priority);

    // Очистка формы
    setTitle('');
    setSubject('');
    setPriority('medium');
    setErrors({});
  };

  const handleTitleChange = (text: string) => {
    setTitle(text);
    if (errors.title && text.trim()) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
  };

  const handleSubjectChange = (text: string) => {
    setSubject(text);
    if (errors.subject && text.trim()) {
      setErrors((prev) => ({ ...prev, subject: undefined }));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.formTitle}>Новая учебная задача</Text>

      {/* Поле названия */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Название задачи *</Text>
        <TextInput
          style={[styles.input, errors.title && styles.inputError]}
          placeholder="Например, Подготовить доклад к семинару"
          placeholderTextColor="#9CA3AF"
          value={title}
          onChangeText={handleTitleChange}
          returnKeyType="next"
        />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
      </View>

      {/* Поле предмета */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Предмет *</Text>
        <TextInput
          style={[styles.input, errors.subject && styles.inputError]}
          placeholder="Например, Информатика"
          placeholderTextColor="#9CA3AF"
          value={subject}
          onChangeText={handleSubjectChange}
          returnKeyType="done"
        />
        {errors.subject && <Text style={styles.errorText}>{errors.subject}</Text>}
      </View>

      {/* Выбор приоритета */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Приоритет</Text>
        <View style={styles.prioritySelector}>
          {PRIORITIES.map((item) => {
            const isSelected = priority === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.priorityOption,
                  isSelected && {
                    backgroundColor: item.activeBg,
                    borderColor: item.activeColor,
                  },
                ]}
                onPress={() => setPriority(item.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.priorityOptionText,
                    isSelected && {
                      color: item.activeColor,
                      fontWeight: '700',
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

      {/* Кнопка добавления */}
      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        activeOpacity={0.8}
        accessibilityRole="button"
      >
        <Text style={styles.submitButtonText}>+ Добавить задачу</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#111827',
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  prioritySelector: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  priorityOptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4B5563',
  },
  submitButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
