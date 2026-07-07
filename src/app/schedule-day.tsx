import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Screen } from '@/components/ui/screen';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { WEEKDAY_LABELS } from '@/lib/dates';
import { useStore } from '@/lib/store';
import type { Weekday } from '@/lib/types';

export default function ScheduleDayScreen() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const theme = useTheme();
  const weekday = Number(day) as Weekday;
  const routines = useStore((s) => s.routines);
  const schedule = useStore((s) => s.schedule);
  const assign = useStore((s) => s.assignRoutineToDay);

  const label = WEEKDAY_LABELS.find((w) => w.day === weekday)?.long ?? '';
  const current = schedule[weekday];

  const choose = (routineId: string | undefined) => {
    assign(weekday, routineId);
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: label }} />
      <Screen scroll>
        <ThemedText themeColor="textSecondary" style={styles.hint}>
          Choose the routine for {label}
        </ThemedText>

        <View style={styles.list}>
          <Pressable
            onPress={() => choose(undefined)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: theme.card,
                borderColor: !current ? theme.accent : theme.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <ThemedText style={styles.optionName}>Rest day</ThemedText>
            {!current && <Ionicons name="checkmark-circle" size={20} color={theme.accent} />}
          </Pressable>

          {routines.map((r) => {
            const selected = current === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => choose(r.id)}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: theme.card,
                    borderColor: selected ? theme.accent : theme.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <View style={styles.optionText}>
                  <ThemedText style={styles.optionName}>{r.name}</ThemedText>
                  <ThemedText themeColor="textTertiary" style={styles.optionMeta}>
                    {r.exercises.length} exercise{r.exercises.length === 1 ? '' : 's'}
                  </ThemedText>
                </View>
                {selected && <Ionicons name="checkmark-circle" size={20} color={theme.accent} />}
              </Pressable>
            );
          })}
        </View>

        {routines.length === 0 && (
          <ThemedText themeColor="textTertiary" style={styles.emptyHint}>
            You have no routines yet — create one from the Routines tab first.
          </ThemedText>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: 14,
    marginBottom: Spacing.four,
  },
  list: {
    gap: Spacing.three,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.four,
    borderRadius: Radius.md,
    borderWidth: 1.5,
  },
  optionText: {
    gap: 2,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionMeta: {
    fontSize: 12,
  },
  emptyHint: {
    fontSize: 13,
    marginTop: Spacing.five,
    textAlign: 'center',
  },
});
