import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useDraftStore } from '@/lib/draft';
import { exerciseById, useStore } from '@/lib/store';
import type { RoutineExercise } from '@/lib/types';

function Counter({
  label,
  value,
  onChange,
  step = 1,
  min = 1,
  max = 99,
  suffix = '',
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.counter}>
      <ThemedText themeColor="textTertiary" style={styles.counterLabel}>
        {label}
      </ThemedText>
      <View style={[styles.counterControls, { backgroundColor: theme.backgroundElement }]}>
        <Pressable
          hitSlop={8}
          onPress={() => onChange(Math.max(min, value - step))}
          style={styles.counterBtn}>
          <Ionicons name="remove" size={16} color={theme.textSecondary} />
        </Pressable>
        <ThemedText style={styles.counterValue}>
          {value}
          {suffix}
        </ThemedText>
        <Pressable
          hitSlop={8}
          onPress={() => onChange(Math.min(max, value + step))}
          style={styles.counterBtn}>
          <Ionicons name="add" size={16} color={theme.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

function DraftExerciseCard({ item, index, count }: { item: RoutineExercise; index: number; count: number }) {
  const theme = useTheme();
  const customExercises = useStore((s) => s.customExercises);
  const { updateExercise, removeExercise, moveExercise } = useDraftStore();
  const exercise = exerciseById(customExercises, item.exerciseId);

  return (
    <Card style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <ThemedText style={styles.exerciseName}>{exercise?.name ?? 'Unknown exercise'}</ThemedText>
        <View style={styles.exerciseActions}>
          <Pressable
            hitSlop={6}
            disabled={index === 0}
            onPress={() => moveExercise(item.exerciseId, -1)}>
            <Ionicons
              name="chevron-up"
              size={18}
              color={index === 0 ? theme.border : theme.textTertiary}
            />
          </Pressable>
          <Pressable
            hitSlop={6}
            disabled={index === count - 1}
            onPress={() => moveExercise(item.exerciseId, 1)}>
            <Ionicons
              name="chevron-down"
              size={18}
              color={index === count - 1 ? theme.border : theme.textTertiary}
            />
          </Pressable>
          <Pressable hitSlop={6} onPress={() => removeExercise(item.exerciseId)}>
            <Ionicons name="trash-outline" size={18} color={theme.danger} />
          </Pressable>
        </View>
      </View>
      <View style={styles.counterRow}>
        <Counter
          label="SETS"
          value={item.targetSets}
          onChange={(v) => updateExercise(item.exerciseId, { targetSets: v })}
          min={1}
          max={12}
        />
        <Counter
          label="REPS"
          value={item.targetReps}
          onChange={(v) => updateExercise(item.exerciseId, { targetReps: v })}
          min={1}
          max={50}
        />
        <Counter
          label="REST"
          value={item.restSeconds}
          onChange={(v) => updateExercise(item.exerciseId, { restSeconds: v })}
          step={15}
          min={15}
          max={600}
          suffix="s"
        />
      </View>
    </Card>
  );
}

export default function RoutineEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const routines = useStore((s) => s.routines);
  const saveRoutine = useStore((s) => s.saveRoutine);
  const deleteRoutine = useStore((s) => s.deleteRoutine);
  const { draft, startDraft, clearDraft, setName } = useDraftStore();

  const isNew = id === 'new';
  const existing = routines.find((r) => r.id === id);

  useEffect(() => {
    startDraft(isNew ? undefined : existing);
    return () => clearDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!draft) return null;

  const canSave = draft.name.trim().length > 0 && draft.exercises.length > 0;

  const save = () => {
    saveRoutine({ ...draft, name: draft.name.trim() });
    router.back();
  };

  const confirmDelete = () => {
    Alert.alert('Delete routine?', 'This will also remove it from your weekly plan.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteRoutine(draft.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ title: isNew ? 'New Routine' : 'Edit Routine' }} />
      <Screen scroll>
        <TextInput
          value={draft.name}
          onChangeText={setName}
          placeholder="Routine name (e.g. Push Day)"
          placeholderTextColor={theme.textTertiary}
          style={[
            styles.nameInput,
            { color: theme.text, backgroundColor: theme.card, borderColor: theme.border },
          ]}
        />

        {draft.exercises.length === 0 ? (
          <EmptyState
            icon="📋"
            title="No exercises"
            message="Add exercises to build this routine."
          />
        ) : (
          <View style={styles.list}>
            {draft.exercises.map((e, i) => (
              <DraftExerciseCard
                key={e.exerciseId}
                item={e}
                index={i}
                count={draft.exercises.length}
              />
            ))}
          </View>
        )}

        <Button
          label="+ Add exercise"
          variant="secondary"
          onPress={() => router.push({ pathname: '/exercise-picker', params: { target: 'routine' } })}
          style={styles.addExercise}
        />

        <View style={styles.footer}>
          <Button label="Save routine" size="lg" disabled={!canSave} onPress={save} />
          {!isNew && (
            <Button label="Delete routine" variant="danger" onPress={confirmDelete} />
          )}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  nameInput: {
    fontSize: 17,
    fontWeight: '600',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.four,
  },
  list: {
    gap: Spacing.three,
  },
  exerciseCard: {
    gap: Spacing.four,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  exerciseActions: {
    flexDirection: 'row',
    gap: Spacing.four,
    alignItems: 'center',
  },
  counterRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  counter: {
    flex: 1,
    gap: Spacing.one,
  },
  counterLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  counterControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.two,
    height: 38,
  },
  counterBtn: {
    padding: Spacing.one,
  },
  counterValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  addExercise: {
    marginTop: Spacing.four,
  },
  footer: {
    marginTop: Spacing.six,
    gap: Spacing.three,
  },
});
