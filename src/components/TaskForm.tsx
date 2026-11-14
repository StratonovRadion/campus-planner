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

const PRIORITIES: { key: TaskPriority; label: string }[] = [
  { key: 'low', label: 'Низкий' },
  { key: 'medium', label: 'Средний' },
  { key: 'high', label: 'Высокий' },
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
      Alert.alert('Ошибка', 'Пожалуйста, заполните название задачи и предмет.');
      return;
    }

    onAddTask(trimmedTitle, trimmedSubject, priority);

    setTitle('');
    setSubject('');
    setPriority('medium');
    setErrors({});
  };

  return (
    <View style={styles.container}>
      <Text style={styles.formTitle}>Новая задача</Text>

      {/* Поле названия */}
      <View style={styles.field}>
        <Text style={styles.label}>Название задачи *</Text>
        <TextInput
          style={[styles.input, errors.title && styles.inputError]}
          placeholder="Например, Лабораторная работа №1"
          placeholderTextColor="#888888"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (errors.title && text.trim()) {
              setErrors((prev) => ({ ...prev, title: undefined }));
            }
          }}
        />
        {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
      </View>

      {/* Поле предмета */}
      <View style={styles.field}>
        <Text style={styles.label}>Предмет *</Text>
        <TextInput
          style={[styles.input, errors.subject && styles.inputError]}
          placeholder="Например, Мобильная разработка"
          placeholderTextColor="#888888"
          value={subject}
          onChangeText={(text) => {
            setSubject(text);
            if (errors.subject && text.trim()) {
              setErrors((prev) => ({ ...prev, subject: undefined }));
            }
          }}
        />
        {errors.subject && <Text style={styles.errorText}>{errors.subject}</Text>}
      </View>

      {/* Выбор приоритета */}
      <View style={styles.field}>
        <Text style={styles.label}>Приоритет</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map((item) => {
            const isSelected = priority === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.priorityButton,
                  isSelected && styles.priorityButtonSelected,
                ]}
                onPress={() => setPriority(item.key)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    isSelected && styles.priorityButtonTextSelected,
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
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Добавить задачу</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#111111',
  },
  field: {
    marginBottom: 8,
  },
  label: {
    fontSize: 12,
    color: '#333333',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#111111',
  },
  inputError: {
    borderColor: '#c62828',
  },
  errorText: {
    color: '#c62828',
    fontSize: 11,
    marginTop: 2,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 6,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 4,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  priorityButtonSelected: {
    backgroundColor: '#1976d2',
    borderColor: '#1976d2',
  },
  priorityButtonText: {
    fontSize: 12,
    color: '#333333',
  },
  priorityButtonTextSelected: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: '#1976d2',
    borderRadius: 4,
    paddingVertical: 9,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
