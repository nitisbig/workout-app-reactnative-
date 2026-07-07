import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { EXERCISE_LIBRARY } from '@/lib/exercises';
import type {
  Exercise,
  LoggedSet,
  Routine,
  RoutineExercise,
  Weekday,
  WeeklySchedule,
  Workout,
} from '@/lib/types';

export type WeightUnit = 'kg' | 'lb';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

interface AppState {
  customExercises: Exercise[];
  routines: Routine[];
  schedule: WeeklySchedule;
  workouts: Workout[];
  activeWorkout: Workout | null;
  unit: WeightUnit;

  setUnit: (unit: WeightUnit) => void;

  addCustomExercise: (ex: Omit<Exercise, 'id' | 'custom'>) => Exercise;
  deleteCustomExercise: (id: string) => void;

  saveRoutine: (routine: Routine) => void;
  deleteRoutine: (id: string) => void;
  assignRoutineToDay: (day: Weekday, routineId: string | undefined) => void;

  startWorkout: (routine?: Routine) => Workout;
  startEmptyWorkout: () => Workout;
  addExerciseToActive: (exerciseId: string) => void;
  removeExerciseFromActive: (exerciseId: string) => void;
  updateSet: (exerciseId: string, setId: string, patch: Partial<LoggedSet>) => void;
  addSet: (exerciseId: string) => void;
  removeSet: (exerciseId: string, setId: string) => void;
  finishWorkout: () => void;
  discardWorkout: () => void;

  deleteWorkout: (id: string) => void;
}

function lastLoggedSets(workouts: Workout[], exerciseId: string): LoggedSet[] | undefined {
  for (const w of workouts) {
    const match = w.exercises.find((e) => e.exerciseId === exerciseId);
    if (match && match.sets.some((s) => s.completed)) {
      return match.sets.filter((s) => s.completed);
    }
  }
  return undefined;
}

function buildSets(count: number, template?: LoggedSet[]): LoggedSet[] {
  return Array.from({ length: count }, (_, i) => ({
    id: uid(),
    weight: template?.[Math.min(i, (template?.length ?? 1) - 1)]?.weight ?? 0,
    reps: template?.[Math.min(i, (template?.length ?? 1) - 1)]?.reps ?? 0,
    completed: false,
  }));
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      customExercises: [],
      routines: [],
      schedule: {},
      workouts: [],
      activeWorkout: null,
      unit: 'kg',

      setUnit: (unit) => set({ unit }),

      addCustomExercise: (ex) => {
        const exercise: Exercise = { ...ex, id: 'custom-' + uid(), custom: true };
        set((s) => ({ customExercises: [...s.customExercises, exercise] }));
        return exercise;
      },

      deleteCustomExercise: (id) =>
        set((s) => ({ customExercises: s.customExercises.filter((e) => e.id !== id) })),

      saveRoutine: (routine) =>
        set((s) => {
          const exists = s.routines.some((r) => r.id === routine.id);
          return {
            routines: exists
              ? s.routines.map((r) => (r.id === routine.id ? routine : r))
              : [...s.routines, routine],
          };
        }),

      deleteRoutine: (id) =>
        set((s) => {
          const schedule = { ...s.schedule };
          for (const day of Object.keys(schedule)) {
            if (schedule[Number(day) as Weekday] === id) delete schedule[Number(day) as Weekday];
          }
          return { routines: s.routines.filter((r) => r.id !== id), schedule };
        }),

      assignRoutineToDay: (day, routineId) =>
        set((s) => {
          const schedule = { ...s.schedule };
          if (routineId) schedule[day] = routineId;
          else delete schedule[day];
          return { schedule };
        }),

      startWorkout: (routine) => {
        const { workouts } = get();
        const workout: Workout = {
          id: uid(),
          routineId: routine?.id,
          name: routine?.name ?? 'Workout',
          startedAt: Date.now(),
          exercises: (routine?.exercises ?? []).map((re: RoutineExercise) => ({
            exerciseId: re.exerciseId,
            restSeconds: re.restSeconds,
            sets: buildSets(re.targetSets, lastLoggedSets(workouts, re.exerciseId)),
          })),
        };
        set({ activeWorkout: workout });
        return workout;
      },

      startEmptyWorkout: () => get().startWorkout(undefined),

      addExerciseToActive: (exerciseId) =>
        set((s) => {
          if (!s.activeWorkout) return s;
          if (s.activeWorkout.exercises.some((e) => e.exerciseId === exerciseId)) return s;
          const template = lastLoggedSets(s.workouts, exerciseId);
          return {
            activeWorkout: {
              ...s.activeWorkout,
              exercises: [
                ...s.activeWorkout.exercises,
                { exerciseId, restSeconds: 90, sets: buildSets(template?.length ?? 3, template) },
              ],
            },
          };
        }),

      removeExerciseFromActive: (exerciseId) =>
        set((s) =>
          s.activeWorkout
            ? {
                activeWorkout: {
                  ...s.activeWorkout,
                  exercises: s.activeWorkout.exercises.filter((e) => e.exerciseId !== exerciseId),
                },
              }
            : s,
        ),

      updateSet: (exerciseId, setId, patch) =>
        set((s) =>
          s.activeWorkout
            ? {
                activeWorkout: {
                  ...s.activeWorkout,
                  exercises: s.activeWorkout.exercises.map((e) =>
                    e.exerciseId === exerciseId
                      ? {
                          ...e,
                          sets: e.sets.map((st) => (st.id === setId ? { ...st, ...patch } : st)),
                        }
                      : e,
                  ),
                },
              }
            : s,
        ),

      addSet: (exerciseId) =>
        set((s) =>
          s.activeWorkout
            ? {
                activeWorkout: {
                  ...s.activeWorkout,
                  exercises: s.activeWorkout.exercises.map((e) => {
                    if (e.exerciseId !== exerciseId) return e;
                    const last = e.sets[e.sets.length - 1];
                    return {
                      ...e,
                      sets: [
                        ...e.sets,
                        { id: uid(), weight: last?.weight ?? 0, reps: last?.reps ?? 0, completed: false },
                      ],
                    };
                  }),
                },
              }
            : s,
        ),

      removeSet: (exerciseId, setId) =>
        set((s) =>
          s.activeWorkout
            ? {
                activeWorkout: {
                  ...s.activeWorkout,
                  exercises: s.activeWorkout.exercises.map((e) =>
                    e.exerciseId === exerciseId
                      ? { ...e, sets: e.sets.filter((st) => st.id !== setId) }
                      : e,
                  ),
                },
              }
            : s,
        ),

      finishWorkout: () =>
        set((s) => {
          if (!s.activeWorkout) return s;
          const finished: Workout = {
            ...s.activeWorkout,
            endedAt: Date.now(),
            // Drop exercises with no completed sets; keep only completed sets.
            exercises: s.activeWorkout.exercises
              .map((e) => ({ ...e, sets: e.sets.filter((st) => st.completed) }))
              .filter((e) => e.sets.length > 0),
          };
          return {
            activeWorkout: null,
            workouts: finished.exercises.length > 0 ? [finished, ...s.workouts] : s.workouts,
          };
        }),

      discardWorkout: () => set({ activeWorkout: null }),

      deleteWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),
    }),
    {
      name: 'liftlog-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

/** All exercises: built-in library + user's custom ones. */
export function useAllExercises(): Exercise[] {
  const custom = useStore((s) => s.customExercises);
  return custom.length ? [...EXERCISE_LIBRARY, ...custom] : EXERCISE_LIBRARY;
}

export function useExercise(id: string): Exercise | undefined {
  const custom = useStore((s) => s.customExercises);
  return EXERCISE_LIBRARY.find((e) => e.id === id) ?? custom.find((e) => e.id === id);
}

export function exerciseById(customExercises: Exercise[], id: string): Exercise | undefined {
  return EXERCISE_LIBRARY.find((e) => e.id === id) ?? customExercises.find((e) => e.id === id);
}
