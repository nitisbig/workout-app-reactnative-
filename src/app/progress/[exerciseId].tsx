import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { LineChart, type ChartPoint } from '@/components/line-chart';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { formatDate, formatVolume } from '@/lib/dates';
import { exerciseById, useStore } from '@/lib/store';

export default function ExerciseProgressScreen() {
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const workouts = useStore((s) => s.workouts);
  const customExercises = useStore((s) => s.customExercises);
  const unit = useStore((s) => s.unit);

  const exercise = exerciseById(customExercises, exerciseId);

  const { weightPoints, volumePoints, bestWeight, bestVolume } = useMemo(() => {
    const weight: ChartPoint[] = [];
    const volume: ChartPoint[] = [];
    for (const w of [...workouts].reverse()) {
      const entry = w.exercises.find((e) => e.exerciseId === exerciseId);
      if (!entry || entry.sets.length === 0) continue;
      const maxW = Math.max(...entry.sets.map((s) => s.weight));
      const vol = entry.sets.reduce((acc, s) => acc + s.weight * s.reps, 0);
      const label = formatDate(w.startedAt);
      weight.push({ x: w.startedAt, y: maxW, label });
      volume.push({ x: w.startedAt, y: vol, label });
    }
    return {
      weightPoints: weight,
      volumePoints: volume,
      bestWeight: Math.max(...weight.map((p) => p.y), 0),
      bestVolume: Math.max(...volume.map((p) => p.y), 0),
    };
  }, [workouts, exerciseId]);

  if (!exercise || weightPoints.length === 0) {
    return (
      <>
        <Stack.Screen options={{ title: exercise?.name ?? 'Progress' }} />
        <EmptyState
          icon="📉"
          title="No history"
          message="Log this exercise in a workout to see charts here."
        />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: exercise.name }} />
      <Screen scroll>
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {formatVolume(bestWeight)} {unit}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              heaviest set
            </ThemedText>
          </Card>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>{formatVolume(bestVolume)}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              best session volume ({unit})
            </ThemedText>
          </Card>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>{weightPoints.length}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              sessions
            </ThemedText>
          </Card>
        </View>

        <Card style={styles.chartCard}>
          <ThemedText style={styles.chartTitle}>Max weight ({unit})</ThemedText>
          <LineChart points={weightPoints} formatValue={(v) => formatVolume(v)} />
        </Card>

        <Card style={styles.chartCard}>
          <ThemedText style={styles.chartTitle}>Session volume ({unit})</ThemedText>
          <LineChart points={volumePoints} formatValue={(v) => formatVolume(v)} />
        </Card>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  statCard: {
    flex: 1,
    gap: 2,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  chartCard: {
    marginBottom: Spacing.four,
    gap: Spacing.two,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
});
