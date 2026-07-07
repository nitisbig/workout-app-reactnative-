import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Screen } from '@/components/ui/screen';
import { WEEKDAY_LABELS, todayWeekday } from '@/lib/dates';
import { useStore } from '@/lib/store';
import type { Routine } from '@/lib/types';

function ScheduleStrip() {
  const theme = useTheme();
  const schedule = useStore((s) => s.schedule);
  const routines = useStore((s) => s.routines);
  const today = todayWeekday();

  return (
    <Card style={styles.scheduleCard}>
      <ThemedText style={styles.sectionLabel} themeColor="textSecondary">
        WEEKLY PLAN
      </ThemedText>
      <View style={styles.week}>
        {WEEKDAY_LABELS.map(({ day, short }) => {
          const routine = routines.find((r) => r.id === schedule[day]);
          const isToday = day === today;
          return (
            <Pressable
              key={day}
              style={styles.dayCol}
              onPress={() => router.push({ pathname: '/schedule-day', params: { day: String(day) } })}>
              <ThemedText
                style={[styles.dayLabel, isToday && { color: theme.accent, fontWeight: '700' }]}
                themeColor={isToday ? undefined : 'textTertiary'}>
                {short}
              </ThemedText>
              <View
                style={[
                  styles.dayDot,
                  {
                    backgroundColor: routine ? theme.accent : theme.backgroundElement,
                    borderColor: isToday ? theme.accent : 'transparent',
                  },
                ]}
              />
              <ThemedText style={styles.dayRoutine} themeColor="textSecondary" numberOfLines={1}>
                {routine ? routine.name.slice(0, 6) : '—'}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      <ThemedText style={styles.scheduleHint} themeColor="textTertiary">
        Tap a day to assign a routine
      </ThemedText>
    </Card>
  );
}

function RoutineCard({ routine }: { routine: Routine }) {
  const theme = useTheme();
  const schedule = useStore((s) => s.schedule);

  const days = WEEKDAY_LABELS.filter(({ day }) => schedule[day] === routine.id)
    .map(({ short }) => short)
    .join(' · ');

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/routine/[id]', params: { id: routine.id } })}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
      <Card style={styles.routineCard}>
        <View style={styles.routineHeader}>
          <ThemedText style={styles.routineName}>{routine.name}</ThemedText>
          <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
        </View>
        <ThemedText themeColor="textSecondary" style={styles.routineMeta}>
          {routine.exercises.length} exercise{routine.exercises.length === 1 ? '' : 's'}
          {days ? `  ·  ${days}` : ''}
        </ThemedText>
      </Card>
    </Pressable>
  );
}

export default function RoutinesScreen() {
  const theme = useTheme();
  const routines = useStore((s) => s.routines);

  const newRoutine = () => router.push({ pathname: '/routine/[id]', params: { id: 'new' } });

  return (
    <Screen
      title="Routines"
      subtitle="Plan your training week"
      tabScreen
      headerRight={
        <Pressable
          onPress={newRoutine}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: theme.accent, opacity: pressed ? 0.8 : 1 },
          ]}>
          <Ionicons name="add" size={24} color={theme.onAccent} />
        </Pressable>
      }>
      <ScheduleStrip />

      {routines.length === 0 ? (
        <EmptyState
          icon="🏋️"
          title="No routines yet"
          message="Create your first routine — e.g. Push, Pull, or Legs — and assign it to weekdays."
          actionLabel="Create routine"
          onAction={newRoutine}
        />
      ) : (
        <View style={styles.list}>{routines.map((r) => <RoutineCard key={r.id} routine={r} />)}</View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleCard: {
    marginBottom: Spacing.five,
    gap: Spacing.three,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    alignItems: 'center',
    gap: Spacing.one,
    flex: 1,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  dayDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  dayRoutine: {
    fontSize: 10,
  },
  scheduleHint: {
    fontSize: 12,
    textAlign: 'center',
  },
  list: {
    gap: Spacing.three,
  },
  routineCard: {
    gap: Spacing.one,
  },
  routineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  routineName: {
    fontSize: 17,
    fontWeight: '700',
  },
  routineMeta: {
    fontSize: 13,
  },
});
