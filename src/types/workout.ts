export type AccentTheme = 'emerald' | 'rose' | 'sky' | 'amber'

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  sets: number
  reps: string
  weightKg: number
  completed: boolean
  gifUrl?: string
  tips?: string
}

export interface Workout {
  id: string
  name: string
  description?: string
  exercises: Exercise[]
}

export interface WorkoutHistoryExerciseSnapshot {
  name: string
  muscleGroup: string
  sets: number
  reps: string
  weightKg: number
  completed: boolean
}

export interface WorkoutHistoryLog {
  id: string
  workoutId: string
  workoutName: string
  completedAt: string
  completedExercises: number
  totalExercises: number
  totalVolumeLoadKg: number
  exercisesSnapshot: WorkoutHistoryExerciseSnapshot[]
}

export interface UserProfile {
  id: string
  name: string
  accent: AccentTheme
  activeWorkoutId: string | null
  workouts: Workout[]
  history: WorkoutHistoryLog[]
}

export interface AppState {
  schemaVersion: number
  activeProfileId: string
  updatedAt: string
  profiles: UserProfile[]
}
