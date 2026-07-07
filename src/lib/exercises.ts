import type { Exercise, MuscleGroup } from '@/lib/types';

export const MUSCLE_GROUPS: { key: MuscleGroup; label: string }[] = [
  { key: 'chest', label: 'Chest' },
  { key: 'back', label: 'Back' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'biceps', label: 'Biceps' },
  { key: 'triceps', label: 'Triceps' },
  { key: 'quads', label: 'Quads' },
  { key: 'hamstrings', label: 'Hamstrings' },
  { key: 'glutes', label: 'Glutes' },
  { key: 'calves', label: 'Calves' },
  { key: 'core', label: 'Core' },
  { key: 'forearms', label: 'Forearms' },
];

export const MUSCLE_LABEL: Record<MuscleGroup, string> = Object.fromEntries(
  MUSCLE_GROUPS.map((m) => [m.key, m.label]),
) as Record<MuscleGroup, string>;

export const EXERCISE_LIBRARY: Exercise[] = [
  // Chest
  { id: 'bench-press', name: 'Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { id: 'incline-bench-press', name: 'Incline Bench Press', muscleGroup: 'chest', equipment: 'barbell' },
  { id: 'db-bench-press', name: 'Dumbbell Bench Press', muscleGroup: 'chest', equipment: 'dumbbell' },
  { id: 'incline-db-press', name: 'Incline Dumbbell Press', muscleGroup: 'chest', equipment: 'dumbbell' },
  { id: 'chest-fly', name: 'Chest Fly', muscleGroup: 'chest', equipment: 'machine' },
  { id: 'cable-crossover', name: 'Cable Crossover', muscleGroup: 'chest', equipment: 'cable' },
  { id: 'push-up', name: 'Push-Up', muscleGroup: 'chest', equipment: 'bodyweight' },
  { id: 'dips-chest', name: 'Dips', muscleGroup: 'chest', equipment: 'bodyweight' },

  // Back
  { id: 'deadlift', name: 'Deadlift', muscleGroup: 'back', equipment: 'barbell' },
  { id: 'barbell-row', name: 'Barbell Row', muscleGroup: 'back', equipment: 'barbell' },
  { id: 'pull-up', name: 'Pull-Up', muscleGroup: 'back', equipment: 'bodyweight' },
  { id: 'chin-up', name: 'Chin-Up', muscleGroup: 'back', equipment: 'bodyweight' },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'cable' },
  { id: 'seated-cable-row', name: 'Seated Cable Row', muscleGroup: 'back', equipment: 'cable' },
  { id: 'db-row', name: 'Dumbbell Row', muscleGroup: 'back', equipment: 'dumbbell' },
  { id: 't-bar-row', name: 'T-Bar Row', muscleGroup: 'back', equipment: 'machine' },

  // Shoulders
  { id: 'overhead-press', name: 'Overhead Press', muscleGroup: 'shoulders', equipment: 'barbell' },
  { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { id: 'lateral-raise', name: 'Lateral Raise', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { id: 'front-raise', name: 'Front Raise', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { id: 'rear-delt-fly', name: 'Rear Delt Fly', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { id: 'face-pull', name: 'Face Pull', muscleGroup: 'shoulders', equipment: 'cable' },
  { id: 'arnold-press', name: 'Arnold Press', muscleGroup: 'shoulders', equipment: 'dumbbell' },
  { id: 'upright-row', name: 'Upright Row', muscleGroup: 'shoulders', equipment: 'barbell' },

  // Biceps
  { id: 'barbell-curl', name: 'Barbell Curl', muscleGroup: 'biceps', equipment: 'barbell' },
  { id: 'db-curl', name: 'Dumbbell Curl', muscleGroup: 'biceps', equipment: 'dumbbell' },
  { id: 'hammer-curl', name: 'Hammer Curl', muscleGroup: 'biceps', equipment: 'dumbbell' },
  { id: 'preacher-curl', name: 'Preacher Curl', muscleGroup: 'biceps', equipment: 'machine' },
  { id: 'cable-curl', name: 'Cable Curl', muscleGroup: 'biceps', equipment: 'cable' },
  { id: 'incline-db-curl', name: 'Incline Dumbbell Curl', muscleGroup: 'biceps', equipment: 'dumbbell' },

  // Triceps
  { id: 'close-grip-bench', name: 'Close-Grip Bench Press', muscleGroup: 'triceps', equipment: 'barbell' },
  { id: 'triceps-pushdown', name: 'Triceps Pushdown', muscleGroup: 'triceps', equipment: 'cable' },
  { id: 'overhead-triceps-ext', name: 'Overhead Triceps Extension', muscleGroup: 'triceps', equipment: 'dumbbell' },
  { id: 'skull-crusher', name: 'Skull Crusher', muscleGroup: 'triceps', equipment: 'barbell' },
  { id: 'dips-triceps', name: 'Bench Dips', muscleGroup: 'triceps', equipment: 'bodyweight' },

  // Quads
  { id: 'back-squat', name: 'Back Squat', muscleGroup: 'quads', equipment: 'barbell' },
  { id: 'front-squat', name: 'Front Squat', muscleGroup: 'quads', equipment: 'barbell' },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'quads', equipment: 'machine' },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'quads', equipment: 'machine' },
  { id: 'goblet-squat', name: 'Goblet Squat', muscleGroup: 'quads', equipment: 'dumbbell' },
  { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscleGroup: 'quads', equipment: 'dumbbell' },
  { id: 'walking-lunge', name: 'Walking Lunge', muscleGroup: 'quads', equipment: 'dumbbell' },
  { id: 'hack-squat', name: 'Hack Squat', muscleGroup: 'quads', equipment: 'machine' },

  // Hamstrings
  { id: 'romanian-deadlift', name: 'Romanian Deadlift', muscleGroup: 'hamstrings', equipment: 'barbell' },
  { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'hamstrings', equipment: 'machine' },
  { id: 'seated-leg-curl', name: 'Seated Leg Curl', muscleGroup: 'hamstrings', equipment: 'machine' },
  { id: 'good-morning', name: 'Good Morning', muscleGroup: 'hamstrings', equipment: 'barbell' },

  // Glutes
  { id: 'hip-thrust', name: 'Hip Thrust', muscleGroup: 'glutes', equipment: 'barbell' },
  { id: 'glute-bridge', name: 'Glute Bridge', muscleGroup: 'glutes', equipment: 'bodyweight' },
  { id: 'cable-kickback', name: 'Cable Kickback', muscleGroup: 'glutes', equipment: 'cable' },
  { id: 'sumo-deadlift', name: 'Sumo Deadlift', muscleGroup: 'glutes', equipment: 'barbell' },

  // Calves
  { id: 'standing-calf-raise', name: 'Standing Calf Raise', muscleGroup: 'calves', equipment: 'machine' },
  { id: 'seated-calf-raise', name: 'Seated Calf Raise', muscleGroup: 'calves', equipment: 'machine' },

  // Core
  { id: 'plank', name: 'Plank', muscleGroup: 'core', equipment: 'bodyweight' },
  { id: 'crunch', name: 'Crunch', muscleGroup: 'core', equipment: 'bodyweight' },
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscleGroup: 'core', equipment: 'bodyweight' },
  { id: 'cable-crunch', name: 'Cable Crunch', muscleGroup: 'core', equipment: 'cable' },
  { id: 'russian-twist', name: 'Russian Twist', muscleGroup: 'core', equipment: 'bodyweight' },
  { id: 'ab-wheel', name: 'Ab Wheel Rollout', muscleGroup: 'core', equipment: 'bodyweight' },

  // Forearms
  { id: 'wrist-curl', name: 'Wrist Curl', muscleGroup: 'forearms', equipment: 'dumbbell' },
  { id: 'farmers-carry', name: "Farmer's Carry", muscleGroup: 'forearms', equipment: 'dumbbell' },
];
