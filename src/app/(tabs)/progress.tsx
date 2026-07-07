import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatVolume } from '@/lib/dates';
import { MUSCLE_LABEL } from '@/lib/exercises';
import { exerciseById, useStore } from '@/lib/store';

interface ExerciseStats {
  exerciseId: string;
  sessions: number;
  bestWeight: number;
  lastWeight: number;
}

export default function ProgressScreen() {
  const theme = useTheme();
  const workouts = useStore((s) => s.workouts);
  const customExercises = useStore((s) => s.customExercises);
  const unit = useStore((s) => s.unit);

  // Aggregate: exercises that have logged history, most-trained first.
  const stats = useMemo(() => {
    const map = new Map<string, ExerciseStats>();
    // workouts are newest-first; iterate oldest-first so lastWeight ends correct.
    for (const w of [...workouts].reverse()) {
      for (const entry of w.exercises) {
        const best = Math.max(...entry.sets.map((s) => s.weight), 0);
        const prev = map.get(entry.exerciseId);
        if (prev) {
          prev.sessions += 1;
          prev.bestWeight = Math.max(prev.bestWeight, best);
          prev.lastWeight = best;
        } else {
          map.set(entry.exerciseId, {
            exerciseId: entry.exerciseId,
            sessions: 1,
            bestWeight: best,
            lastWeight: best,
          });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.sessions - a.sessions);
  }, [workouts]);

  if (stats.length === 0) {
    return (
      <Screen title="Progress" subtitle="Watch your strength grow" tabScreen>
        <EmptyState
          icon="📈"
          title="No data yet"
          message="Finish a few workouts and your progress per exercise will appear here."
        />
      </Screen>
    );
  }

  return (
    <Screen title="Progress" subtitle="Watch your strength grow" tabScreen>
      <View style={styles.list}>
        {stats.map((st) => {
          const exercise = exerciseById(customExercises, st.exerciseId);
          if (!exercise) return null;
          return (
            <Pressable
              key={st.exerciseId}
              onPress={() =>
                router.push({
                  pathname: '/progress/[exerciseId]',
                  params: { exerciseId: st.exerciseId },
                })
              }
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
              <Card style={styles.row}>
                <View style={styles.rowText}>
                  <ThemedText style={styles.rowName}>{exercise.name}</ThemedText>
                  <ThemedText themeColor="textTertiary" style={styles.rowMeta}>
                    {MUSCLE_LABEL[exercise.muscleGroup]} · {st.sessions} session
                    {st.sessions === 1 ? '' : 's'}
                  </ThemedText>
                </View>
                <View style={styles.rowRight}>
                  <ThemedText style={[styles.rowBest, { color: theme.accent }]}>
                    {formatVolume(st.bestWeight)} {unit}
                  </ThemedText>
                  <ThemedText themeColor="textTertiary" style={styles.rowBestLabel}>
                    best
                  </ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={16} color={theme.textTertiary} />
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '700',
  },
  rowMeta: {
    fontSize: 12,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rowBest: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rowBestLabel: {
    fontSize: 10,
  },
});
