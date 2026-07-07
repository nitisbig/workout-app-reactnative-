import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useDraftStore } from '@/lib/draft';
import { MUSCLE_GROUPS, MUSCLE_LABEL } from '@/lib/exercises';
import { useAllExercises, useStore } from '@/lib/store';
import type { Exercise, MuscleGroup } from '@/lib/types';

export default function ExercisePickerScreen() {
  const { target } = useLocalSearchParams<{ target: 'routine' | 'workout' }>();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const exercises = useAllExercises();
  const addToDraft = useDraftStore((s) => s.addExercise);
  const addToActive = useStore((s) => s.addExerciseToActive);
  const addCustomExercise = useStore((s) => s.addCustomExercise);

  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter(
      (e) =>
        (!muscle || e.muscleGroup === muscle) && (!q || e.name.toLowerCase().includes(q)),
    );
  }, [exercises, query, muscle]);

  const pick = (exercise: Exercise) => {
    if (target === 'workout') addToActive(exercise.id);
    else addToDraft(exercise.id);
    router.back();
  };

  const createCustom = () => {
    const name = query.trim();
    if (!name) return;
    const exercise = addCustomExercise({
      name,
      muscleGroup: muscle ?? 'chest',
      equipment: 'machine',
    });
    pick(exercise);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.searchWrap}>
        <View
          style={[styles.searchBox, { backgroundColor: theme.backgroundElement }]}>
          <Ionicons name="search" size={17} color={theme.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search exercises"
            placeholderTextColor={theme.textTertiary}
            style={[styles.searchInput, { color: theme.text }]}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable hitSlop={8} onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={17} color={theme.textTertiary} />
            </Pressable>
          )}
        </View>
      </View>

      <View>
        <FlatList
          horizontal
          data={MUSCLE_GROUPS}
          keyExtractor={(m) => m.key}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <Chip
              label={item.label}
              selected={muscle === item.key}
              onPress={() => setMuscle(muscle === item.key ? null : item.key)}
            />
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.five }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.empty}>
            <ThemedText themeColor="textSecondary" style={styles.emptyText}>
              No exercises found
            </ThemedText>
            {query.trim().length > 1 && (
              <Pressable
                onPress={createCustom}
                style={[styles.createBtn, { backgroundColor: theme.accentSoft }]}>
                <ThemedText style={[styles.createText, { color: theme.accent }]}>
                  Create “{query.trim()}”
                </ThemedText>
              </Pressable>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => pick(item)}
            style={({ pressed }) => [
              styles.row,
              { borderBottomColor: theme.border, opacity: pressed ? 0.6 : 1 },
            ]}>
            <View style={styles.rowText}>
              <ThemedText style={styles.rowName}>{item.name}</ThemedText>
              <ThemedText themeColor="textTertiary" style={styles.rowMeta}>
                {MUSCLE_LABEL[item.muscleGroup]} · {item.equipment}
              </ThemedText>
            </View>
            <Ionicons name="add-circle-outline" size={22} color={theme.accent} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.two,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  chips: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    gap: 2,
    flex: 1,
  },
  rowName: {
    fontSize: 15,
    fontWeight: '600',
  },
  rowMeta: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  empty: {
    alignItems: 'center',
    paddingTop: Spacing.seven,
    gap: Spacing.four,
  },
  emptyText: {
    fontSize: 14,
  },
  createBtn: {
    paddingHorizontal: Spacing.five,
    paddingVertical: Spacing.three,
    borderRadius: Radius.pill,
  },
  createText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
