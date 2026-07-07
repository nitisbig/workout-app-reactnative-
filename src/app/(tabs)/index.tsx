import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useNow } from '@/hooks/use-now';
import { dateKey, formatDateFull, formatVolume, weekdayOf } from '@/lib/dates';
import { exerciseById, useStore } from '@/lib/store';
import { workoutSummary } from '@/lib/types';

function ActiveWorkoutBanner() {
  const theme = useTheme();
  const activeWorkout = useStore((s) => s.activeWorkout);
  if (!activeWorkout) return null;

  return (
    <Pressable onPress={() => router.push('/workout/active')}>
      {({ pressed }) => (
        <Card
          style={[
            styles.activeBanner,
            { backgroundColor: theme.accent, borderColor: theme.accent, opacity: pressed ? 0.85 : 1 },
          ]}>
          <View style={styles.activeBannerText}>
            <ThemedText style={[styles.activeBannerTitle, { color: theme.onAccent }]}>
              Workout in progress
            </ThemedText>
            <ThemedText style={[styles.activeBannerMeta, { color: theme.onAccent, opacity: 0.85 }]}>
              {activeWorkout.name} — tap to resume
            </ThemedText>
          </View>
          <Ionicons name="play-circle" size={34} color={theme.onAccent} />
        </Card>
      )}
    </Pressable>
  );
}

function TodayPlanCard() {
  const theme = useTheme();
  const schedule = useStore((s) => s.schedule);
  const routines = useStore((s) => s.routines);
  const workouts = useStore((s) => s.workouts);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const startWorkout = useStore((s) => s.startWorkout);
  const customExercises = useStore((s) => s.customExercises);

  const now = useNow(60_000);
  const routine = routines.find((r) => r.id === schedule[weekdayOf(now)]);
  const todayKey = dateKey(now);
  const doneToday = workouts.some((w) => dateKey(w.startedAt) === todayKey);

  const begin = () => {
    startWorkout(routine);
    router.push('/workout/active');
  };

  if (!routine) {
    return (
      <Card style={styles.planCard}>
        <ThemedText style={styles.sectionLabel} themeColor="textSecondary">
          TODAY&apos;S PLAN
        </ThemedText>
        <ThemedText style={styles.restTitle}>Rest day</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.restText}>
          Nothing scheduled. Recover well — or start a workout anyway.
        </ThemedText>
        {!activeWorkout && (
          <Button label="Start empty workout" variant="secondary" onPress={begin} />
        )}
      </Card>
    );
  }

  return (
    <Card style={styles.planCard}>
      <View style={styles.planHeader}>
        <ThemedText style={styles.sectionLabel} themeColor="textSecondary">
          TODAY&apos;S PLAN
        </ThemedText>
        {doneToday && (
          <View style={styles.doneBadge}>
            <Ionicons name="checkmark-circle" size={14} color={theme.success} />
            <ThemedText style={[styles.doneText, { color: theme.success }]}>Done today</ThemedText>
          </View>
        )}
      </View>

      <ThemedText style={styles.planName}>{routine.name}</ThemedText>

      <View style={styles.exerciseList}>
        {routine.exercises.slice(0, 5).map((re) => {
          const ex = exerciseById(customExercises, re.exerciseId);
          return (
            <View key={re.exerciseId} style={styles.exerciseRow}>
              <View style={[styles.bullet, { backgroundColor: theme.accent }]} />
              <ThemedText style={styles.exerciseRowName} numberOfLines={1}>
                {ex?.name ?? 'Exercise'}
              </ThemedText>
              <ThemedText themeColor="textTertiary" style={styles.exerciseRowMeta}>
                {re.targetSets} × {re.targetReps}
              </ThemedText>
            </View>
          );
        })}
        {routine.exercises.length > 5 && (
          <ThemedText themeColor="textTertiary" style={styles.moreText}>
            +{routine.exercises.length - 5} more
          </ThemedText>
        )}
      </View>

      {!activeWorkout && <Button label="Start workout" size="lg" onPress={begin} />}
    </Card>
  );
}

function StatsRow() {
  const workouts = useStore((s) => s.workouts);
  const nowTs = useNow(60_000);

  const now = new Date(nowTs);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // Monday
  weekStart.setHours(0, 0, 0, 0);

  const thisWeek = workouts.filter((w) => w.startedAt >= weekStart.getTime());
  const weekVolume = thisWeek.reduce((acc, w) => acc + workoutSummary(w).totalVolume, 0);

  // Current streak of consecutive training days ending today/yesterday.
  const daysWithWorkout = new Set(workouts.map((w) => dateKey(w.startedAt)));
  let streak = 0;
  const cursor = new Date(nowTs);
  if (!daysWithWorkout.has(dateKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  while (daysWithWorkout.has(dateKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  const unit = useStore((s) => s.unit);

  return (
    <View style={styles.statsRow}>
      <Card style={styles.statCard}>
        <ThemedText style={styles.statValue}>{thisWeek.length}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.statLabel}>
          workouts this week
        </ThemedText>
      </Card>
      <Card style={styles.statCard}>
        <ThemedText style={styles.statValue}>{formatVolume(weekVolume)}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.statLabel}>
          {unit} lifted this week
        </ThemedText>
      </Card>
      <Card style={styles.statCard}>
        <ThemedText style={styles.statValue}>{streak}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.statLabel}>
          day streak
        </ThemedText>
      </Card>
    </View>
  );
}

function QuickStart() {
  const routines = useStore((s) => s.routines);
  const activeWorkout = useStore((s) => s.activeWorkout);
  const startWorkout = useStore((s) => s.startWorkout);
  const schedule = useStore((s) => s.schedule);
  const todayRoutineId = schedule[weekdayOf(useNow(60_000))];

  const others = routines.filter((r) => r.id !== todayRoutineId);
  if (activeWorkout || others.length === 0) return null;

  return (
    <View style={styles.quickStart}>
      <ThemedText style={styles.sectionLabel} themeColor="textSecondary">
        QUICK START
      </ThemedText>
      <View style={styles.quickList}>
        {others.slice(0, 4).map((r) => (
          <Button
            key={r.id}
            label={r.name}
            variant="secondary"
            onPress={() => {
              startWorkout(r);
              router.push('/workout/active');
            }}
          />
        ))}
      </View>
    </View>
  );
}

export default function TodayScreen() {
  const now = useNow(60_000);
  return (
    <Screen title="Today" subtitle={formatDateFull(now)} tabScreen>
      <View style={styles.stack}>
        <ActiveWorkoutBanner />
        <TodayPlanCard />
        <StatsRow />
        <QuickStart />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: Spacing.four,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activeBannerText: {
    gap: 2,
  },
  activeBannerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  activeBannerMeta: {
    fontSize: 13,
  },
  planCard: {
    gap: Spacing.four,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  doneText: {
    fontSize: 12,
    fontWeight: '600',
  },
  planName: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  exerciseList: {
    gap: Spacing.two,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  exerciseRowName: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  exerciseRowMeta: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  moreText: {
    fontSize: 12,
    marginLeft: Spacing.four,
  },
  restTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  restText: {
    fontSize: 14,
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  statCard: {
    flex: 1,
    gap: 2,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
  quickStart: {
    gap: Spacing.three,
  },
  quickList: {
    gap: Spacing.two,
  },
});
