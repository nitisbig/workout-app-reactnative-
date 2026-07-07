import { create } from 'zustand';

import { uid } from '@/lib/store';
import type { Routine, RoutineExercise } from '@/lib/types';

/**
 * Transient (non-persisted) draft of the routine being edited.
 * Lives in a store so the exercise-picker modal can append to it.
 */
interface DraftState {
  draft: Routine | null;
  startDraft: (routine?: Routine) => void;
  clearDraft: () => void;
  setName: (name: string) => void;
  addExercise: (exerciseId: string) => void;
  removeExercise: (exerciseId: string) => void;
  updateExercise: (exerciseId: string, patch: Partial<RoutineExercise>) => void;
  moveExercise: (exerciseId: string, direction: -1 | 1) => void;
}

export const useDraftStore = create<DraftState>((set) => ({
  draft: null,

  startDraft: (routine) =>
    set({
      draft: routine
        ? { ...routine, exercises: routine.exercises.map((e) => ({ ...e })) }
        : { id: uid(), name: '', exercises: [], createdAt: Date.now() },
    }),

  clearDraft: () => set({ draft: null }),

  setName: (name) => set((s) => (s.draft ? { draft: { ...s.draft, name } } : s)),

  addExercise: (exerciseId) =>
    set((s) => {
      if (!s.draft || s.draft.exercises.some((e) => e.exerciseId === exerciseId)) return s;
      return {
        draft: {
          ...s.draft,
          exercises: [
            ...s.draft.exercises,
            { exerciseId, targetSets: 3, targetReps: 10, restSeconds: 90 },
          ],
        },
      };
    }),

  removeExercise: (exerciseId) =>
    set((s) =>
      s.draft
        ? { draft: { ...s.draft, exercises: s.draft.exercises.filter((e) => e.exerciseId !== exerciseId) } }
        : s,
    ),

  updateExercise: (exerciseId, patch) =>
    set((s) =>
      s.draft
        ? {
            draft: {
              ...s.draft,
              exercises: s.draft.exercises.map((e) =>
                e.exerciseId === exerciseId ? { ...e, ...patch } : e,
              ),
            },
          }
        : s,
    ),

  moveExercise: (exerciseId, direction) =>
    set((s) => {
      if (!s.draft) return s;
      const list = [...s.draft.exercises];
      const from = list.findIndex((e) => e.exerciseId === exerciseId);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= list.length) return s;
      const [item] = list.splice(from, 1);
      list.splice(to, 0, item);
      return { draft: { ...s.draft, exercises: list } };
    }),
}));
