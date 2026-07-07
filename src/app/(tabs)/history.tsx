import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Radius, Spacing } from '@/constants/theme';
import { useNow } from '@/hooks/use-now';
import { useTheme } from '@/hooks/use-theme';
import { dateKey, formatDate, formatDuration, formatVolume } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { workoutSummary, type Workout } from '@/lib/types';

const MONTH_FMT = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const DAY_HEADERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function MonthCalendar({
  month,
  onChangeMonth,
  workoutDays,
  selectedDay,
  onSelectDay,
}: {
  month: Date;
  onChangeMonth: (delta: number) => void;
  workoutDays: Set<string>;
  selectedDay: string | null;
  onSelectDay: (key: string | null) => void;
}) {
  const theme = useTheme();

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const leading = (first.getDay() + 6) % 7; // Monday-first offset
    const result: (Date | null)[] = Array(leading).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      result.push(new Date(month.getFullYear(), month.getMonth(), d));
    }
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [month]);

  const todayKey = dateKey(useNow(60_000));

  return (
    <Card style={styles.calendar}>
      <View style={styles.calHeader}>
        <Pressable hitSlop={8} onPress={() => onChangeMonth(-1)}>
          <Ionicons name="chevron-back" size={20} color={theme.textSecondary} />
        </Pressable>
        <ThemedText style={styles.calTitle}>{MONTH_FMT.format(month)}</ThemedText>
        <Pressable hitSlop={8} onPress={() => onChangeMonth(1)}>
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.calGrid}>
        {DAY_HEADERS.map((h, i) => (
          <ThemedText key={i} themeColor="textTertiary" style={styles.calDayHeader}>
            {h}
          </ThemedText>
        ))}
        {cells.map((date, i) => {
          if (!date) return <View key={i} style={styles.calCell} />;
          const key = dateKey(date.getTime());
          const hasWorkout = workoutDays.has(key);
          const isToday = key === todayKey;
          const isSelected = key === selectedDay;
          return (
            <Pressable
              key={i}
              style={styles.calCell}
              onPress={() => hasWorkout && onSelectDay(isSelected ? null : key)}>
              <View
                style={[
                  styles.calDay,
                  hasWorkout && { backgroundColor: theme.accentSoft },
                  isSelected && { backgroundColor: theme.accent },
                  isToday && !isSelected && { borderWidth: 1.5, borderColor: theme.accent },
                ]}>
                <ThemedText
                  style={[
                    styles.calDayText,
                    hasWorkout && { color: theme.accent, fontWeight: '700' },
                    isSelected && { color: theme.onAccent },
                  ]}>
                  {date.getDate()}
                </ThemedText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

function SessionCard({ workout }: { workout: Workout }) {
  const theme = useTheme();
  const unit = useStore((s) => s.unit);
  const { totalVolume, totalSets, durationMs } = workoutSummary(workout);

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/session/[id]', params: { id: workout.id } })}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      <Card style={styles.session}>
        <View style={styles.sessionHeader}>
          <ThemedText style={styles.sessionName}>{workout.name}</ThemedText>
          <ThemedText themeColor="textTertiary" style={styles.sessionDate}>
            {formatDate(workout.startedAt)}
          </ThemedText>
        </View>
        <View style={styles.sessionStats}>
          <View style={styles.sessionStat}>
            <Ionicons name="barbell-outline" size={14} color={theme.textTertiary} />
            <ThemedText themeColor="textSecondary" style={styles.sessionStatText}>
              {workout.exercises.length} exercises · {totalSets} sets
            </ThemedText>
          </View>
          <View style={styles.sessionStat}>
            <Ionicons name="trending-up-outline" size={14} color={theme.textTertiary} />
            <ThemedText themeColor="textSecondary" style={styles.sessionStatText}>
              {formatVolume(totalVolume)} {unit}
            </ThemedText>
          </View>
          <View style={styles.sessionStat}>
            <Ionicons name="time-outline" size={14} color={theme.textTertiary} />
            <ThemedText themeColor="textSecondary" style={styles.sessionStatText}>
              {formatDuration(durationMs)}
            </ThemedText>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const workouts = useStore((s) => s.workouts);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const workoutDays = useMemo(
    () => new Set(workouts.map((w) => dateKey(w.startedAt))),
    [workouts],
  );

  const visible = useMemo(() => {
    if (selectedDay) return workouts.filter((w) => dateKey(w.startedAt) === selectedDay);
    return workouts.filter((w) => {
      const d = new Date(w.startedAt);
      return d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
    });
  }, [workouts, selectedDay, month]);

  const changeMonth = (delta: number) => {
    setSelectedDay(null);
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
  };

  return (
    <Screen title="History" subtitle={`${workouts.length} workouts logged`} tabScreen>
      <MonthCalendar
        month={month}
        onChangeMonth={changeMonth}
        workoutDays={workoutDays}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
      />

      {visible.length === 0 ? (
        <EmptyState
          icon="📆"
          title={workouts.length === 0 ? 'No workouts yet' : 'Nothing this month'}
          message={
            workouts.length === 0
              ? 'Finish your first workout and it will show up here.'
              : 'No sessions logged in this period.'
          }
        />
      ) : (
        <View style={styles.list}>
          {visible.map((w) => (
            <SessionCard key={w.id} workout={w} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  calendar: {
    marginBottom: Spacing.five,
    gap: Spacing.four,
  },
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calDayHeader: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: Spacing.two,
  },
  calCell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    paddingVertical: 3,
  },
  calDay: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayText: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  list: {
    gap: Spacing.three,
  },
  session: {
    gap: Spacing.two,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionName: {
    fontSize: 16,
    fontWeight: '700',
  },
  sessionDate: {
    fontSize: 12,
  },
  sessionStats: {
    flexDirection: 'row',
    gap: Spacing.four,
    flexWrap: 'wrap',
  },
  sessionStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sessionStatText: {
    fontSize: 12,
  },
});
