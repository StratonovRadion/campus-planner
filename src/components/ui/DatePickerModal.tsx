import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';
import { AppButton } from './AppButton';

export interface DatePickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectDate: (dateString: string) => void;
  selectedDate?: string; // Формат: ГГГГ-ММ-ДД
  title?: string;
}

const MONTH_NAMES = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const formatYMD = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function parseInitialDate(selectedDate?: string) {
  if (selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
    const d = new Date(selectedDate);
    if (!isNaN(d.getTime())) {
      return {
        year: d.getFullYear(),
        month: d.getMonth(),
        selected: selectedDate,
      };
    }
  }
  const today = new Date();
  return {
    year: today.getFullYear(),
    month: today.getMonth(),
    selected: selectedDate || '',
  };
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({
  visible,
  onClose,
  onSelectDate,
  selectedDate,
  title = 'Выбор срока сдачи',
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {visible ? (
        <DatePickerModalContent
          onClose={onClose}
          onSelectDate={onSelectDate}
          selectedDate={selectedDate}
          title={title}
        />
      ) : null}
    </Modal>
  );
};

const DatePickerModalContent: React.FC<Omit<DatePickerModalProps, 'visible'>> = ({
  onClose,
  onSelectDate,
  selectedDate,
  title = 'Выбор срока сдачи',
}) => {
  const { colors } = useTheme();
  const [initialDate] = useState(() => parseInitialDate(selectedDate));

  const [currentYear, setCurrentYear] = useState<number>(initialDate.year);
  const [currentMonth, setCurrentMonth] = useState<number>(initialDate.month);
  const [internalSelected, setInternalSelected] = useState<string>(initialDate.selected);

  const todayStr = formatYMD(new Date());

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleSelectDay = (day: number) => {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const result = `${currentYear}-${formattedMonth}-${formattedDay}`;
    setInternalSelected(result);
  };

  const handleConfirm = () => {
    onSelectDate(internalSelected);
    onClose();
  };

  const handleClear = () => {
    onSelectDate('');
    onClose();
  };

  // Быстрые пресеты дат
  const handleQuickPreset = (offsetDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const result = formatYMD(d);
    setCurrentYear(d.getFullYear());
    setCurrentMonth(d.getMonth());
    setInternalSelected(result);
  };

  // Вычисление сетки календаря
  const firstDayOfWeek = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  return (
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.modalContainer,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Заголовок */}
          <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>

          {/* Быстрые кнопки */}
          <View style={styles.presetsRow}>
            <TouchableOpacity
              style={[
                styles.presetChip,
                { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
              ]}
              onPress={() => handleQuickPreset(0)}
            >
              <Text style={[styles.presetText, { color: colors.text }]}>Сегодня</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.presetChip,
                { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
              ]}
              onPress={() => handleQuickPreset(1)}
            >
              <Text style={[styles.presetText, { color: colors.text }]}>Завтра</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.presetChip,
                { backgroundColor: colors.filterInactiveBg, borderColor: colors.border },
              ]}
              onPress={() => handleQuickPreset(7)}
            >
              <Text style={[styles.presetText, { color: colors.text }]}>Через неделю</Text>
            </TouchableOpacity>
          </View>

          {/* Навигация по месяцам */}
          <View style={styles.monthNav}>
            <TouchableOpacity
              onPress={handlePrevMonth}
              style={[styles.navButton, { borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel="Предыдущий месяц"
            >
              <Text style={[styles.navButtonText, { color: colors.text }]}>‹</Text>
            </TouchableOpacity>

            <Text style={[styles.monthYearText, { color: colors.text }]}>
              {MONTH_NAMES[currentMonth]} {currentYear}
            </Text>

            <TouchableOpacity
              onPress={handleNextMonth}
              style={[styles.navButton, { borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel="Следующий месяц"
            >
              <Text style={[styles.navButtonText, { color: colors.text }]}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Дни недели */}
          <View style={styles.weekDaysRow}>
            {WEEK_DAYS.map((day, idx) => (
              <View key={day} style={styles.weekDayCell}>
                <Text
                  style={[
                    styles.weekDayText,
                    {
                      color:
                        idx >= 5 ? colors.danger : colors.textSecondary,
                    },
                  ]}
                >
                  {day}
                </Text>
              </View>
            ))}
          </View>

          {/* Сетка дней */}
          <View style={styles.daysGrid}>
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <View key={`blank-${idx}`} style={styles.dayCell} />;
              }

              const formattedMonth = String(currentMonth + 1).padStart(2, '0');
              const formattedDay = String(day).padStart(2, '0');
              const cellDateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;

              const isSelected = internalSelected === cellDateStr;
              const isToday = todayStr === cellDateStr;

              return (
                <TouchableOpacity
                  key={`day-${day}`}
                  style={[
                    styles.dayCell,
                    isSelected && {
                      backgroundColor: colors.primary,
                      borderRadius: 20,
                    },
                    isToday && !isSelected && {
                      borderWidth: 1.5,
                      borderColor: colors.primary,
                      borderRadius: 20,
                    },
                  ]}
                  onPress={() => handleSelectDay(day)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.dayText,
                      {
                        color: isSelected
                          ? colors.primaryText
                          : isToday
                          ? colors.primary
                          : colors.text,
                        fontWeight: isSelected || isToday ? 'bold' : 'normal',
                      },
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Индикатор выбранной даты */}
          <View style={styles.selectedInfo}>
            <Text style={[styles.selectedLabel, { color: colors.textSecondary }]}>
              Выбрано:{' '}
              <Text style={{ color: colors.text, fontWeight: 'bold' }}>
                {internalSelected || 'Не выбрано'}
              </Text>
            </Text>
          </View>

          {/* Кнопки действий */}
          <View style={styles.actionButtonsRow}>
            {internalSelected ? (
              <AppButton
                title="Очистить"
                onPress={handleClear}
                variant="ghost"
                size="sm"
                textStyle={{ color: colors.danger }}
              />
            ) : null}

            <View style={styles.actionButtonsRight}>
              <AppButton
                title="Отмена"
                onPress={onClose}
                variant="secondary"
                size="sm"
                style={{ marginRight: spacing.xs }}
              />
              <AppButton
                title="Применить"
                onPress={handleConfirm}
                variant="primary"
                size="sm"
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  presetChip: {
    flex: 1,
    paddingVertical: spacing.xs + 2,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
  },
  presetText: {
    fontSize: 12,
    fontWeight: '500',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  navButton: {
    width: 34,
    height: 34,
    borderWidth: 1,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
  },
  monthYearText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  weekDaysRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekDayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 4,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dayText: {
    fontSize: 14,
  },
  selectedInfo: {
    marginTop: spacing.sm,
    paddingTop: spacing.xs,
    alignItems: 'center',
  },
  selectedLabel: {
    fontSize: 13,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  actionButtonsRight: {
    flexDirection: 'row',
    marginLeft: 'auto',
  },
});
