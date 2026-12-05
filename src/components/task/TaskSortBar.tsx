import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { TaskSortOption } from '../../types/task';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';
import { SORT_LABELS } from '../../utils/task';

export interface TaskSortBarProps {
  value: TaskSortOption;
  onChange: (option: TaskSortOption) => void;
}

const SORT_OPTIONS: { key: TaskSortOption; label: string }[] = [
  { key: 'default', label: SORT_LABELS.default },
  { key: 'deadlineAsc', label: SORT_LABELS.deadlineAsc },
  { key: 'deadlineDesc', label: SORT_LABELS.deadlineDesc },
];

export const TaskSortBar: React.FC<TaskSortBarProps> = ({ value, onChange }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Сортировка:
      </Text>
      <View style={styles.optionsRow}>
        {SORT_OPTIONS.map((option) => {
          const isSelected = value === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : colors.filterInactiveBg,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => onChange(option.key)}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isSelected ? colors.primaryText : colors.text,
                    fontWeight: isSelected ? 'bold' : 'normal',
                  },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xs + 2,
  },
  label: {
    fontSize: 12,
    marginBottom: spacing.xs,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  chip: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.xs,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: 11,
  },
});
