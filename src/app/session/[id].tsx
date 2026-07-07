import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { formatDateFull, formatDuration, formatTime, formatVolume } from '@/lib/dates';
import { exerciseById, useStore } from '@/lib/store';
import { workoutSummary } from '@/lib/types';

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workouts = useStore((s) => s.workouts);
  const deleteWorkout = useStore((s) => s.deleteWorkout);
  const customExercises = useStore((s) => s.customExercises);
  const unit = useStore((s) => s.unit);

  const workout = workouts.find((w) => w.id === id);

  if (!workout) {
    return (
      <EmptyState
        icon="🤔"
        title="Session not found"
        message="This workout may have been deleted."
        actionLabel="Go back"
        onAction={() => router.back()}
      />
    );
  }

  const { totalVolume, totalSets, durationMs } = workoutSummary(workout);

  const confirmDelete = () => {
    Alert.alert('Delete this session?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteWorkout(workout.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: workout.name }} />
      <Screen scroll>
        <ThemedText themeColor="textSecondary" style={styles.date}>
          {formatDateFull(workout.startedAt)} · {formatTime(workout.startedAt)}
        </ThemedText>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>{formatDuration(durationMs)}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              duration
            </ThemedText>
          </Card>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {formatVolume(totalVolume)} {unit}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              volume
            </ThemedText>
          </Card>
          <Card style={styles.statCard}>
            <ThemedText style={styles.statValue}>{totalSets}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.statLabel}>
              sets
            </ThemedText>
          </Card>
        </View>

        <View style={styles.list}>
          {workout.exercises.map((entry) => {
            const exercise = exerciseById(customExercises, entry.exerciseId);
            return (
              <Card key={entry.exerciseId} style={styles.exerciseCard}>
                <ThemedText style={styles.exerciseName}>
                  {exercise?.name ?? 'Exercise'}
                </ThemedText>
                <View style={styles.sets}>
                  {entry.sets.map((s, i) => (
                    <View key={s.id} style={styles.setRow}>
                      <ThemedText themeColor="textTertiary" style={styles.setIndex}>
                        {i + 1}
                      </ThemedText>
                      <ThemedText style={styles.setText}>
                        {s.weight} {unit} × {s.reps}
                      </ThemedText>
                      <ThemedText themeColor="textTertiary" style={styles.setVolume}>
                        {formatVolume(s.weight * s.reps)} {unit}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              </Card>
            );
          })}
        </View>

        <Button
          label="Delete session"
          variant="danger"
          onPress={confirmDelete}
          style={styles.deleteBtn}
        />
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  date: {
    fontSize: 14,
    marginBottom: Spacing.four,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
    marginBottom: Spacing.five,
  },
  statCard: {
    flex: 1,
    gap: 2,
    paddingVertical: Spacing.four,
    paddingHorizontal: Spacing.three,
  },
  statValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
  },
  list: {
    gap: Spacing.three,
  },
  exerciseCard: {
    gap: Spacing.three,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
  },
  sets: {
    gap: Spacing.two,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  setIndex: {
    width: 20,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  setText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  setVolume: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    marginTop: Spacing.six,
  },
});
