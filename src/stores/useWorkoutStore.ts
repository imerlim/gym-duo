import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import {
  exportStateJson,
  hasCustomBase,
  importStateJson,
  loadState,
  resetStorage,
  resetToFactorySeed,
  saveCustomBase,
  saveState,
} from '../services/storageService'
import type {
  AccentTheme,
  AppState,
  Exercise,
  UserProfile,
  Workout,
  WorkoutHistoryLog,
} from '../types/workout'

function createId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 7)
  return `${prefix}-${Date.now().toString(36)}-${random}`
}

export interface AddExerciseInput {
  name: string
  muscleGroup: string
  sets: number
  reps: string
  weightKg: number
  gifUrl?: string
  tips?: string
}

export type UpdateExerciseInput = AddExerciseInput

export const useWorkoutStore = defineStore('workout', () => {
  const state = ref<AppState>(loadState())
  const hasCustomBaseState = ref<boolean>(hasCustomBase())
  const hasCustomBaseRef = computed(() => hasCustomBaseState.value)

  watch(
    state,
    (nextState) => {
      saveState(nextState)
    },
    { deep: true },
  )

  const profiles = computed<UserProfile[]>(() => state.value.profiles)

  const activeProfile = computed<UserProfile>(() => {
    return (
      state.value.profiles.find((p) => p.id === state.value.activeProfileId) ??
      state.value.profiles[0]!
    )
  })

  const activeWorkouts = computed<Workout[]>(() => activeProfile.value.workouts)

  const activeWorkout = computed<Workout | null>(() => {
    const profile = activeProfile.value
    return (
      profile.workouts.find((w) => w.id === profile.activeWorkoutId) ??
      profile.workouts[0] ??
      null
    )
  })

  const activeHistory = computed<WorkoutHistoryLog[]>(
    () => activeProfile.value.history,
  )

  const completedCount = computed<number>(() => {
    if (!activeWorkout.value) return 0
    return activeWorkout.value.exercises.filter((ex) => ex.completed).length
  })

  const totalCount = computed<number>(() => {
    return activeWorkout.value ? activeWorkout.value.exercises.length : 0
  })

  const progressPercent = computed<number>(() => {
    if (totalCount.value === 0) return 0
    return Math.round((completedCount.value / totalCount.value) * 100)
  })

  function setActiveProfile(profileId: string): void {
    const target = state.value.profiles.find((p) => p.id === profileId)
    if (!target) return
    state.value.activeProfileId = target.id
    if (
      target.activeWorkoutId === null ||
      !target.workouts.some((w) => w.id === target.activeWorkoutId)
    ) {
      target.activeWorkoutId = target.workouts[0]?.id ?? null
    }
  }

  function addProfile(name: string, accent: AccentTheme = 'sky'): boolean {
    const trimmed = name.trim()
    if (!trimmed) return false

    const profileId = createId('profile')
    const starterWorkoutId = createId('workout')

    const newProfile: UserProfile = {
      id: profileId,
      name: trimmed,
      accent,
      activeWorkoutId: starterWorkoutId,
      workouts: [
        {
          id: starterWorkoutId,
          name: 'Treino A',
          description: 'Ficha inicial',
          exercises: [],
        },
      ],
      history: [],
    }

    state.value.profiles.push(newProfile)
    state.value.activeProfileId = profileId
    return true
  }

  function deleteProfile(profileId: string): boolean {
    if (state.value.profiles.length <= 1) return false

    const index = state.value.profiles.findIndex((p) => p.id === profileId)
    if (index === -1) return false

    state.value.profiles.splice(index, 1)
    if (state.value.activeProfileId === profileId) {
      state.value.activeProfileId = state.value.profiles[0]!.id
    }
    return true
  }

  function setActiveWorkout(workoutId: string): void {
    const profile = activeProfile.value
    if (!profile.workouts.some((w) => w.id === workoutId)) return
    profile.activeWorkoutId = workoutId
  }

  function addWorkout(name: string, description?: string): boolean {
    const trimmed = name.trim()
    if (!trimmed) return false

    const workoutId = createId('workout')
    const newWorkout: Workout = {
      id: workoutId,
      name: trimmed,
      exercises: [],
    }

    const trimmedDesc = description?.trim()
    if (trimmedDesc) {
      newWorkout.description = trimmedDesc
    }

    activeProfile.value.workouts.push(newWorkout)
    activeProfile.value.activeWorkoutId = workoutId
    return true
  }

  function deleteWorkout(workoutId: string): boolean {
    const profile = activeProfile.value
    const index = profile.workouts.findIndex((w) => w.id === workoutId)
    if (index === -1) return false

    profile.workouts.splice(index, 1)
    if (profile.activeWorkoutId === workoutId) {
      profile.activeWorkoutId = profile.workouts[0]?.id ?? null
    }
    return true
  }

  function addExercise(input: AddExerciseInput): boolean {
    const workout = activeWorkout.value
    if (!workout) return false

    const name = input.name.trim()
    const muscleGroup = input.muscleGroup.trim() || 'Geral'
    const reps = input.reps.trim() || '10-12'
    if (!name) return false

    const exercise: Exercise = {
      id: createId('ex'),
      name,
      muscleGroup,
      sets: Number.isFinite(input.sets) && input.sets > 0 ? Math.round(input.sets) : 3,
      reps,
      weightKg:
        Number.isFinite(input.weightKg) && input.weightKg >= 0
          ? input.weightKg
          : 0,
      completed: false,
    }

    const gifUrl = input.gifUrl?.trim()
    if (gifUrl) {
      exercise.gifUrl = gifUrl
    }

    const tips = input.tips?.trim()
    if (tips) {
      exercise.tips = tips
    }

    workout.exercises.push(exercise)
    return true
  }

  function updateExerciseWeight(exerciseId: string, weightKg: number): void {
    const workout = activeWorkout.value
    if (!workout) return
    const exercise = workout.exercises.find((ex) => ex.id === exerciseId)
    if (!exercise) return

    const sanitized =
      Number.isFinite(weightKg) && weightKg >= 0 ? weightKg : 0
    exercise.weightKg = sanitized
  }

  function toggleExerciseCompleted(exerciseId: string): void {
    const workout = activeWorkout.value
    if (!workout) return
    const exercise = workout.exercises.find((ex) => ex.id === exerciseId)
    if (!exercise) return

    exercise.completed = !exercise.completed
  }

  function removeExercise(exerciseId: string, workoutId?: string): boolean {
    const profile = activeProfile.value
    const targetWorkout = workoutId
      ? profile.workouts.find((w) => w.id === workoutId)
      : activeWorkout.value

    if (!targetWorkout) return false

    const index = targetWorkout.exercises.findIndex((ex) => ex.id === exerciseId)
    if (index === -1) return false

    targetWorkout.exercises.splice(index, 1)
    return true
  }

  function updateExercise(
    exerciseId: string,
    input: UpdateExerciseInput,
    workoutId?: string,
  ): boolean {
    const profile = activeProfile.value
    const targetWorkout = workoutId
      ? profile.workouts.find((w) => w.id === workoutId)
      : activeWorkout.value

    if (!targetWorkout) return false

    const exercise = targetWorkout.exercises.find((ex) => ex.id === exerciseId)
    if (!exercise) return false

    const name = input.name.trim()
    if (!name) return false

    exercise.name = name
    exercise.muscleGroup = input.muscleGroup.trim() || 'Geral'
    exercise.sets =
      Number.isFinite(input.sets) && input.sets > 0 ? Math.round(input.sets) : 3
    exercise.reps = input.reps.trim() || '10-12'
    exercise.weightKg =
      Number.isFinite(input.weightKg) && input.weightKg >= 0
        ? input.weightKg
        : 0

    const gifUrl = input.gifUrl?.trim()
    if (gifUrl) {
      exercise.gifUrl = gifUrl
    } else {
      delete exercise.gifUrl
    }

    const tips = input.tips?.trim()
    if (tips) {
      exercise.tips = tips
    } else {
      delete exercise.tips
    }

    return true
  }

  function moveExercise(
    exerciseId: string,
    direction: 'up' | 'down',
    workoutId?: string,
  ): boolean {
    const profile = activeProfile.value
    const targetWorkout = workoutId
      ? profile.workouts.find((w) => w.id === workoutId)
      : activeWorkout.value

    if (!targetWorkout) return false

    const fromIndex = targetWorkout.exercises.findIndex(
      (ex) => ex.id === exerciseId,
    )
    if (fromIndex === -1) return false

    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1
    if (toIndex < 0 || toIndex >= targetWorkout.exercises.length) return false

    const [moved] = targetWorkout.exercises.splice(fromIndex, 1)
    if (!moved) return false
    targetWorkout.exercises.splice(toIndex, 0, moved)
    return true
  }

  function reorderExercise(
    fromIndex: number,
    toIndex: number,
    workoutId?: string,
  ): boolean {
    const profile = activeProfile.value
    const targetWorkout = workoutId
      ? profile.workouts.find((w) => w.id === workoutId)
      : activeWorkout.value

    if (!targetWorkout) return false

    const len = targetWorkout.exercises.length
    if (
      fromIndex < 0 ||
      fromIndex >= len ||
      toIndex < 0 ||
      toIndex >= len ||
      fromIndex === toIndex
    ) {
      return false
    }

    const [moved] = targetWorkout.exercises.splice(fromIndex, 1)
    if (!moved) return false
    targetWorkout.exercises.splice(toIndex, 0, moved)
    return true
  }

  function finishActiveWorkout(): WorkoutHistoryLog | null {
    const workout = activeWorkout.value
    if (!workout || workout.exercises.length === 0) return null

    const completedExercises = workout.exercises.filter((ex) => ex.completed).length
    const totalExercises = workout.exercises.length

    const rawVolume = workout.exercises.reduce((acc, ex) => {
      if (!ex.completed) return acc
      return acc + ex.weightKg * ex.sets
    }, 0)

    const log: WorkoutHistoryLog = {
      id: createId('log'),
      workoutId: workout.id,
      workoutName: workout.name,
      completedAt: new Date().toISOString(),
      completedExercises,
      totalExercises,
      totalVolumeLoadKg: Math.round(rawVolume * 10) / 10,
      exercisesSnapshot: workout.exercises.map((ex) => ({
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets,
        reps: ex.reps,
        weightKg: ex.weightKg,
        completed: ex.completed,
      })),
    }

    activeProfile.value.history.unshift(log)

    for (const ex of workout.exercises) {
      ex.completed = false
    }

    return log
  }

  function exportBackup(): string {
    return exportStateJson(state.value)
  }

  function importBackup(
    rawJson: string,
  ): { ok: true } | { ok: false; error: string } {
    const result = importStateJson(rawJson)
    if (!result.ok) {
      return result
    }
    state.value = result.state
    return { ok: true }
  }

  function saveAsCustomBase(): boolean {
    const saved = saveCustomBase(state.value)
    if (saved) {
      hasCustomBaseState.value = true
    }
    return saved
  }

  function resetToSeed(): 'custom' | 'factory' {
    const hadCustom = hasCustomBase()
    state.value = resetStorage()
    hasCustomBaseState.value = hasCustomBase()
    return hadCustom ? 'custom' : 'factory'
  }

  function resetToFactoryDefaults(): void {
    state.value = resetToFactorySeed()
    hasCustomBaseState.value = false
  }

  return {
    state,
    profiles,
    activeProfile,
    activeWorkouts,
    activeWorkout,
    activeHistory,
    completedCount,
    totalCount,
    progressPercent,
    hasCustomBase: hasCustomBaseRef,
    setActiveProfile,
    addProfile,
    deleteProfile,
    setActiveWorkout,
    addWorkout,
    deleteWorkout,
    addExercise,
    updateExerciseWeight,
    toggleExerciseCompleted,
    removeExercise,
    updateExercise,
    moveExercise,
    reorderExercise,
    finishActiveWorkout,
    exportBackup,
    importBackup,
    saveAsCustomBase,
    resetToSeed,
    resetToFactoryDefaults,
  }
})
