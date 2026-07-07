/** Core domain types for planning, tracking and monitoring workouts. */

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'forearms';

export type Equipment = 'barbell' | 'dumbbell' | 'machine' | 'cable' | 'bodyweight' | 'kettlebell';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  /** True for user-created exercises (deletable). */
  custom?: boolean;
}

/** Planned exercise inside a routine. */
export interface RoutineExercise {
  exerciseId: string;
  targetSets: number;
  targetReps: number;
  /** Rest between sets, seconds. */
  restSeconds: number;
}

export interface Routine {
  id: string;
  name: string;
  exercises: RoutineExercise[];
  createdAt: number;
}

/** 0 = Sunday ... 6 = Saturday, matching Date.getDay(). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Maps weekday -> routineId (or undefined for rest day). */
export type WeeklySchedule = Partial<Record<Weekday, string>>;

export interface LoggedSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  exerciseId: string;
  restSeconds: number;
  sets: LoggedSet[];
}

export interface Workout {
  id: string;
  /** Routine it was started from, if any. */
  routineId?: string;
  name: string;
  startedAt: number;
  /** Set when the workout is finished. Active workout has no endedAt. */
  endedAt?: number;
  exercises: WorkoutExercise[];
}

export interface WorkoutSummary {
  totalVolume: number;
  totalSets: number;
  durationMs: number;
}

export function workoutSummary(w: Workout): WorkoutSummary {
  let totalVolume = 0;
  let totalSets = 0;
  for (const ex of w.exercises) {
    for (const s of ex.sets) {
      if (!s.completed) continue;
      totalSets += 1;
      totalVolume += s.weight * s.reps;
    }
  }
  return {
    totalVolume,
    totalSets,
    durationMs: (w.endedAt ?? Date.now()) - w.startedAt,
  };
}
