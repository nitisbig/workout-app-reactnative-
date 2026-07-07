import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { Stack, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

import { useNow } from '@/hooks/use-now';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatClock } from '@/lib/dates';
import { exerciseById, useStore } from '@/lib/store';
import type { LoggedSet, WorkoutExercise } from '@/lib/types';

/** Elapsed time since workout start, ticking every second. */
function ElapsedTime({ startedAt }: { startedAt: number }) {
  const now = useNow(1000);
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  return (
    <ThemedText themeColor="textSecondary" style={styles.elapsed}>
      {formatClock(seconds)}
    </ThemedText>
  );
}

interface RestState {
  endsAt: number;
  total: number;
}

function RestTimerBar({
  rest,
  onDone,
  onExtend,
  onSkip,
}: {
  rest: RestState;
  onDone: () => void;
  onExtend: () => void;
  onSkip: () => void;
}) {
  const theme = useTheme();
  const now = useNow(250);
  const notified = useRef(false);

  const remainingMs = rest.endsAt - now;
  const remaining = Math.max(0, Math.ceil(remainingMs / 1000));

  useEffect(() => {
    if (remainingMs <= 0 && !notified.current) {
      notified.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onDone();
    }
  }, [remainingMs, onDone]);

  const progress = Math.max(0, Math.min(1, remainingMs / (rest.total * 1000)));

  return (
    <View style={[styles.restBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View
        style={[
          styles.restProgress,
          { backgroundColor: theme.accentSoft, width: `${progress * 100}%` },
        ]}
      />
      <View style={styles.restContent}>
        <View style={styles.restLeft}>
          <Ionicons name="timer-outline" size={18} color={theme.accent} />
          <ThemedText style={[styles.restTime, { color: theme.accent }]}>
            {formatClock(remaining)}
          </ThemedText>
          <ThemedText themeColor="textTertiary" style={styles.restLabel}>
            rest
          </ThemedText>
        </View>
        <View style={styles.restActions}>
          <Pressable hitSlop={6} onPress={onExtend} style={styles.restAction}>
            <ThemedText style={[styles.restActionText, { color: theme.textSecondary }]}>
              +15s
            </ThemedText>
          </Pressable>
          <Pressable hitSlop={6} onPress={onSkip} style={styles.restAction}>
            <ThemedText style={[styles.restActionText, { color: theme.textSecondary }]}>
              Skip
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function NumberInput({
  value,
  onCommit,
  allowDecimal,
}: {
  value: number;
  onCommit: (v: number) => void;
  allowDecimal?: boolean;
}) {
  const theme = useTheme();
  const [text, setText] = useState<string | null>(null);

  const commit = () => {
    if (text === null) return;
    const parsed = allowDecimal ? parseFloat(text.replace(',', '.')) : parseInt(text, 10);
    onCommit(Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
    setText(null);
  };

  return (
    <TextInput
      value={text ?? (value === 0 ? '' : String(value))}
      onChangeText={setText}
      onFocus={() => setText(value === 0 ? '' : String(value))}
      onBlur={commit}
      placeholder="0"
      placeholderTextColor={theme.textTertiary}
      keyboardType={allowDecimal ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      style={[
        styles.numberInput,
        { color: theme.text, backgroundColor: theme.backgroundElement },
      ]}
    />
  );
}

function ExerciseBlock({
  entry,
  onSetCompleted,
}: {
  entry: WorkoutExercise;
  onSetCompleted: (restSeconds: number) => void;
}) {
  const theme = useTheme();
  const customExercises = useStore((s) => s.customExercises);
  const updateSet = useStore((s) => s.updateSet);
  const addSet = useStore((s) => s.addSet);
  const removeSet = useStore((s) => s.removeSet);
  const removeExercise = useStore((s) => s.removeExerciseFromActive);
  const unit = useStore((s) => s.unit);

  const exercise = exerciseById(customExercises, entry.exerciseId);

  const toggleSet = (set: LoggedSet) => {
    const completed = !set.completed;
    updateSet(entry.exerciseId, set.id, { completed });
    if (completed) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onSetCompleted(entry.restSeconds);
    }
  };

  const confirmRemove = () => {
    Alert.alert('Remove exercise?', exercise?.name ?? '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeExercise(entry.exerciseId) },
    ]);
  };

  return (
    <Card style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <ThemedText style={styles.exerciseName}>{exercise?.name ?? 'Exercise'}</ThemedText>
        <Pressable hitSlop={8} onPress={confirmRemove}>
          <Ionicons name="ellipsis-horizontal" size={18} color={theme.textTertiary} />
        </Pressable>
      </View>

      <View style={styles.setHeaderRow}>
        <ThemedText themeColor="textTertiary" style={[styles.setHeaderText, styles.colSet]}>
          SET
        </ThemedText>
        <ThemedText themeColor="textTertiary" style={[styles.setHeaderText, styles.colInput]}>
          {unit.toUpperCase()}
        </ThemedText>
        <ThemedText themeColor="textTertiary" style={[styles.setHeaderText, styles.colInput]}>
          REPS
        </ThemedText>
        <View style={styles.colCheck} />
      </View>

      {entry.sets.map((set, i) => (
        <Pressable
          key={set.id}
          onLongPress={() => removeSet(entry.exerciseId, set.id)}
          style={styles.setRow}>
          <ThemedText
            themeColor={set.completed ? undefined : 'textSecondary'}
            style={[styles.setNumber, styles.colSet]}>
            {i + 1}
          </ThemedText>
          <View style={styles.colInput}>
            <NumberInput
              value={set.weight}
              allowDecimal
              onCommit={(weight) => updateSet(entry.exerciseId, set.id, { weight })}
            />
          </View>
          <View style={styles.colInput}>
            <NumberInput
              value={set.reps}
              onCommit={(reps) => updateSet(entry.exerciseId, set.id, { reps })}
            />
          </View>
          <Pressable
            hitSlop={6}
            onPress={() => toggleSet(set)}
            style={[
              styles.checkBox,
              styles.colCheck,
              {
                backgroundColor: set.completed ? theme.success : theme.backgroundElement,
              },
            ]}>
            <Ionicons
              name="checkmark"
              size={16}
              color={set.completed ? '#fff' : theme.textTertiary}
            />
          </Pressable>
        </Pressable>
      ))}

      <Pressable onPress={() => addSet(entry.exerciseId)} style={styles.addSetBtn}>
        <Ionicons name="add" size={16} color={theme.textSecondary} />
        <ThemedText themeColor="textSecondary" style={styles.addSetText}>
          Add set
        </ThemedText>
      </Pressable>
    </Card>
  );
}

export default function ActiveWorkoutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const activeWorkout = useStore((s) => s.activeWorkout);
  const finishWorkout = useStore((s) => s.finishWorkout);
  const discardWorkout = useStore((s) => s.discardWorkout);

  const [rest, setRest] = useState<RestState | null>(null);

  if (!activeWorkout) {
    return (
      <EmptyState
        icon="🏁"
        title="No active workout"
        message="Start a workout from the Today tab."
        actionLabel="Go back"
        onAction={() => router.back()}
      />
    );
  }

  const completedSets = activeWorkout.exercises.reduce(
    (acc, e) => acc + e.sets.filter((s) => s.completed).length,
    0,
  );
  const totalSets = activeWorkout.exercises.reduce((acc, e) => acc + e.sets.length, 0);

  const startRest = (restSeconds: number) => {
    if (restSeconds <= 0) return;
    setRest({ endsAt: Date.now() + restSeconds * 1000, total: restSeconds });
  };

  const finish = () => {
    const done = () => {
      finishWorkout();
      router.back();
    };
    if (completedSets === 0) {
      Alert.alert('Discard workout?', 'No sets were completed, so nothing will be saved.', [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => {
            discardWorkout();
            router.back();
          },
        },
      ]);
      return;
    }
    if (completedSets < totalSets) {
      Alert.alert(
        'Finish workout?',
        `${totalSets - completedSets} set(s) are unchecked and won't be saved.`,
        [
          { text: 'Keep going', style: 'cancel' },
          { text: 'Finish', onPress: done },
        ],
      );
      return;
    }
    done();
  };

  const confirmDiscard = () => {
    Alert.alert('Discard workout?', 'All logged sets from this session will be lost.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          discardWorkout();
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: activeWorkout.name,
          headerRight: () => (
            <Pressable hitSlop={8} onPress={confirmDiscard}>
              <Ionicons name="trash-outline" size={20} color={theme.danger} />
            </Pressable>
          ),
        }}
      />
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: 140 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <View style={styles.topRow}>
            <ElapsedTime startedAt={activeWorkout.startedAt} />
            <ThemedText themeColor="textSecondary" style={styles.progressText}>
              {completedSets}/{totalSets} sets
            </ThemedText>
          </View>

          {activeWorkout.exercises.length === 0 ? (
            <EmptyState
              icon="💪"
              title="Empty workout"
              message="Add your first exercise to start logging sets."
            />
          ) : (
            <View style={styles.list}>
              {activeWorkout.exercises.map((e) => (
                <ExerciseBlock key={e.exerciseId} entry={e} onSetCompleted={startRest} />
              ))}
            </View>
          )}

          <Button
            label="+ Add exercise"
            variant="secondary"
            onPress={() =>
              router.push({ pathname: '/exercise-picker', params: { target: 'workout' } })
            }
            style={styles.addExercise}
          />
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.three }]}>
          {rest && (
            <RestTimerBar
              rest={rest}
              onDone={() => setRest(null)}
              onExtend={() =>
                setRest((r) => (r ? { ...r, endsAt: r.endsAt + 15000, total: r.total + 15 } : r))
              }
              onSkip={() => setRest(null)}
            />
          )}
          <Button label="Finish workout" size="lg" onPress={finish} />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  elapsed: {
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressText: {
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  list: {
    gap: Spacing.four,
  },
  exerciseCard: {
    gap: Spacing.three,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
  },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  setHeaderText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  colSet: {
    width: 28,
  },
  colInput: {
    flex: 1,
  },
  colCheck: {
    width: 34,
  },
  setNumber: {
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  numberInput: {
    height: 38,
    borderRadius: Radius.sm,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
  },
  checkBox: {
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.two,
  },
  addSetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addExercise: {
    marginTop: Spacing.four,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    gap: Spacing.three,
  },
  restBar: {
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  restProgress: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  restContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  restLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  restTime: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  restLabel: {
    fontSize: 13,
  },
  restActions: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  restAction: {
    paddingVertical: 4,
  },
  restActionText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
