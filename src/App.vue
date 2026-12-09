<script setup lang="ts">
import {
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  Download,
  Dumbbell,
  GripVertical,
  History,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Sun,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import ExerciseEditModal from './components/ExerciseEditModal.vue'
import ExercisePickerModal from './components/ExercisePickerModal.vue'
import GifPreviewModal from './components/GifPreviewModal.vue'
import { useWakeLock } from './composables/useWakeLock'
import {
  type AddExerciseInput,
  type UpdateExerciseInput,
  useWorkoutStore,
} from './stores/useWorkoutStore'
import type { AccentTheme, Exercise } from './types/workout'

type NavTab = 'workout' | 'history' | 'settings'

const store = useWorkoutStore()
const activeTab = ref<NavTab>('workout')

const wakeLockEnabled = computed(() => activeTab.value === 'workout')
const { isActive: wakeLockActive } = useWakeLock(wakeLockEnabled)

const ACCENT_STYLES: Record<
  AccentTheme,
  {
    pillActive: string
    workoutPillActive: string
    barBg: string
    buttonBg: string
    checkActive: string
    text: string
    borderActive: string
    subtleBg: string
    dotBg: string
  }
> = {
  emerald: {
    pillActive: 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm shadow-emerald-500/20',
    workoutPillActive: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    barBg: 'bg-emerald-500',
    buttonBg: 'bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950',
    checkActive: 'bg-emerald-500 border-emerald-400 text-zinc-950',
    text: 'text-emerald-400',
    borderActive: 'border-emerald-500/50',
    subtleBg: 'bg-emerald-500/10',
    dotBg: 'bg-emerald-500',
  },
  rose: {
    pillActive: 'bg-rose-500 text-zinc-950 border-rose-400 shadow-sm shadow-rose-500/20',
    workoutPillActive: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    barBg: 'bg-rose-500',
    buttonBg: 'bg-rose-500 hover:bg-rose-400 active:bg-rose-600 text-zinc-950',
    checkActive: 'bg-rose-500 border-rose-400 text-zinc-950',
    text: 'text-rose-400',
    borderActive: 'border-rose-500/50',
    subtleBg: 'bg-rose-500/10',
    dotBg: 'bg-rose-500',
  },
  sky: {
    pillActive: 'bg-sky-500 text-zinc-950 border-sky-400 shadow-sm shadow-sky-500/20',
    workoutPillActive: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    barBg: 'bg-sky-500',
    buttonBg: 'bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-zinc-950',
    checkActive: 'bg-sky-500 border-sky-400 text-zinc-950',
    text: 'text-sky-400',
    borderActive: 'border-sky-500/50',
    subtleBg: 'bg-sky-500/10',
    dotBg: 'bg-sky-500',
  },
  amber: {
    pillActive: 'bg-amber-500 text-zinc-950 border-amber-400 shadow-sm shadow-amber-500/20',
    workoutPillActive: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    barBg: 'bg-amber-500',
    buttonBg: 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-zinc-950',
    checkActive: 'bg-amber-500 border-amber-400 text-zinc-950',
    text: 'text-amber-400',
    borderActive: 'border-amber-500/50',
    subtleBg: 'bg-amber-500/10',
    dotBg: 'bg-amber-500',
  },
}

const ACCENT_OPTIONS: { value: AccentTheme; label: string }[] = [
  { value: 'emerald', label: 'Esmeralda' },
  { value: 'rose', label: 'Rosa' },
  { value: 'sky', label: 'Azul' },
  { value: 'amber', label: 'Âmbar' },
]

const activeAccent = computed(() => ACCENT_STYLES[store.activeProfile.accent])

// Modal & thumbnails
const previewExercise = ref<Exercise | null>(null)
const editingExercise = ref<Exercise | null>(null)
const brokenThumbs = ref<Record<string, boolean>>({})

function markThumbBroken(exerciseId: string): void {
  brokenThumbs.value[exerciseId] = true
}

function handleSaveExerciseEdit(exerciseId: string, payload: UpdateExerciseInput): void {
  if (!store.updateExercise(exerciseId, payload)) return
  delete brokenThumbs.value[exerciseId]
  editingExercise.value = null
}

// Inline delete confirmation & drag-and-drop reordering on workout cards
const confirmingDeleteExerciseId = ref<string | null>(null)
const draggedExerciseIndex = ref<number | null>(null)
const dragOverExerciseIndex = ref<number | null>(null)

watch(
  () => [store.activeProfile.id, store.activeWorkout?.id],
  () => {
    confirmingDeleteExerciseId.value = null
    draggedExerciseIndex.value = null
    dragOverExerciseIndex.value = null
  },
)

function handleDeleteExerciseFromCard(exerciseId: string): void {
  if (confirmingDeleteExerciseId.value !== exerciseId) {
    confirmingDeleteExerciseId.value = exerciseId
    return
  }
  if (store.removeExercise(exerciseId)) {
    delete brokenThumbs.value[exerciseId]
    if (previewExercise.value?.id === exerciseId) {
      previewExercise.value = null
    }
  }
  confirmingDeleteExerciseId.value = null
}

function onExerciseDragStart(index: number, event: DragEvent): void {
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, button')) {
    event.preventDefault()
    return
  }
  draggedExerciseIndex.value = index
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
  }
}

function onExerciseDragOver(index: number): void {
  if (draggedExerciseIndex.value === null || draggedExerciseIndex.value === index) return
  dragOverExerciseIndex.value = index
}

function onExerciseDrop(index: number): void {
  if (draggedExerciseIndex.value !== null) {
    store.reorderExercise(draggedExerciseIndex.value, index)
  }
  draggedExerciseIndex.value = null
  dragOverExerciseIndex.value = null
}

function onExerciseDragEnd(): void {
  draggedExerciseIndex.value = null
  dragOverExerciseIndex.value = null
}

// New profile inline form
const showNewProfileForm = ref(false)
const newProfileName = ref('')
const newProfileAccent = ref<AccentTheme>('sky')

function handleCreateProfile(): void {
  if (!store.addProfile(newProfileName.value, newProfileAccent.value)) return
  newProfileName.value = ''
  newProfileAccent.value = 'sky'
  showNewProfileForm.value = false
}

// New workout inline form
const showNewWorkoutForm = ref(false)
const newWorkoutName = ref('')
const newWorkoutDescription = ref('')

function handleCreateWorkout(): void {
  if (!store.addWorkout(newWorkoutName.value, newWorkoutDescription.value)) return
  newWorkoutName.value = ''
  newWorkoutDescription.value = ''
  showNewWorkoutForm.value = false
}

// Visual exercise picker modal
const showExercisePicker = ref(false)

function handleAddExerciseFromCatalog(input: AddExerciseInput): void {
  store.addExercise(input)
}

// Weight input handler
function onWeightInput(exerciseId: string, event: Event): void {
  const target = event.target as HTMLInputElement
  const parsed = Number.parseFloat(target.value.replace(',', '.'))
  store.updateExerciseWeight(exerciseId, Number.isNaN(parsed) ? 0 : parsed)
}

// Finish workout feedback
const finishFeedback = ref<string | null>(null)
let finishFeedbackTimer: number | undefined

function handleFinishWorkout(): void {
  const log = store.finishActiveWorkout()
  if (!log) return

  finishFeedback.value = `${log.workoutName} salvo no histórico (${log.completedExercises}/${log.totalExercises} feitos).`
  if (finishFeedbackTimer !== undefined) {
    window.clearTimeout(finishFeedbackTimer)
  }
  finishFeedbackTimer = window.setTimeout(() => {
    finishFeedback.value = null
  }, 4000)
}

// History date formatter
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return dateFormatter.format(date)
}

// Settings: workout selector for removing exercises, backup/restore, reset
const settingsWorkoutId = ref<string>(store.activeWorkout?.id ?? '')

watch(
  () => [store.activeProfile.id, store.activeWorkout?.id],
  () => {
    const exists = store.activeWorkouts.some((w) => w.id === settingsWorkoutId.value)
    if (!exists) {
      settingsWorkoutId.value = store.activeWorkout?.id ?? store.activeWorkouts[0]?.id ?? ''
    }
  },
  { immediate: true },
)

const settingsSelectedWorkout = computed(() => {
  return (
    store.activeWorkouts.find((w) => w.id === settingsWorkoutId.value) ??
    store.activeWorkout ??
    null
  )
})

const jsonText = ref('')
const backupFeedback = ref<{ ok: boolean; message: string } | null>(null)
const maintenanceFeedback = ref<{ ok: boolean; message: string } | null>(null)
const confirmReset = ref(false)
const confirmFactoryReset = ref(false)
const confirmDeleteProfile = ref(false)

async function handleExportJson(): Promise<void> {
  const exported = store.exportBackup()
  jsonText.value = exported
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(exported)
      backupFeedback.value = {
        ok: true,
        message: 'JSON gerado e copiado para a área de transferência.',
      }
      return
    }
  } catch {
    // Fallback below if clipboard permission is unavailable
  }
  backupFeedback.value = {
    ok: true,
    message: 'JSON gerado abaixo. Selecione e copie o texto.',
  }
}

function handleImportJson(): void {
  const result = store.importBackup(jsonText.value)
  if (result.ok) {
    backupFeedback.value = {
      ok: true,
      message: 'Backup restaurado com sucesso!',
    }
    brokenThumbs.value = {}
  } else {
    backupFeedback.value = {
      ok: false,
      message: result.error,
    }
  }
}

function handleSaveCustomBase(): void {
  const saved = store.saveAsCustomBase()
  confirmReset.value = false
  confirmFactoryReset.value = false
  maintenanceFeedback.value = saved
    ? {
        ok: true,
        message: 'Treino atual salvo como sua base personalizada.',
      }
    : {
        ok: false,
        message: 'Não foi possível salvar a base personalizada no navegador.',
      }
}

function handleResetSeed(): void {
  if (!confirmReset.value) {
    confirmReset.value = true
    confirmFactoryReset.value = false
    return
  }
  const restoredMode = store.resetToSeed()
  confirmReset.value = false
  confirmFactoryReset.value = false
  brokenThumbs.value = {}
  maintenanceFeedback.value = {
    ok: true,
    message:
      restoredMode === 'custom'
        ? 'Sua base personalizada foi restaurada.'
        : 'Dados restaurados para o padrão inicial (Igor e Amanda).',
  }
}

function handleResetFactory(): void {
  if (!confirmFactoryReset.value) {
    confirmFactoryReset.value = true
    confirmReset.value = false
    return
  }
  store.resetToFactoryDefaults()
  confirmFactoryReset.value = false
  confirmReset.value = false
  brokenThumbs.value = {}
  maintenanceFeedback.value = {
    ok: true,
    message: 'Base personalizada removida e padrão de fábrica restaurado.',
  }
}

function handleDeleteActiveProfile(): void {
  if (!confirmDeleteProfile.value) {
    confirmDeleteProfile.value = true
    return
  }
  store.deleteProfile(store.activeProfile.id)
  confirmDeleteProfile.value = false
}
</script>

<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-100">
    <div class="mx-auto flex min-h-screen w-full max-w-md flex-col">
      <!-- Sticky Top Header -->
      <header
        class="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/90 px-4 pt-3 pb-3 backdrop-blur-md"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <div
              class="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
            >
              <Dumbbell class="h-4 w-4" :class="activeAccent.text" />
            </div>
            <div>
              <h1 class="text-base font-bold leading-none tracking-tight text-zinc-100">
                GymDuo
              </h1>
              <p class="mt-0.5 text-[11px] text-zinc-500">Offline • Dupla</p>
            </div>
          </div>

          <div
            v-if="wakeLockActive"
            class="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
            title="Tela mantida ativa durante o treino"
          >
            <Sun class="h-3 w-3" :class="activeAccent.text" />
            <span>Tela ativa</span>
          </div>
        </div>

        <!-- Profile Switcher -->
        <div class="mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            v-for="profile in store.profiles"
            :key="profile.id"
            type="button"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            :class="
              profile.id === store.activeProfile.id
                ? ACCENT_STYLES[profile.accent].pillActive
                : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
            "
            @click="store.setActiveProfile(profile.id)"
          >
            <span
              class="h-2 w-2 rounded-full"
              :class="
                profile.id === store.activeProfile.id
                  ? 'bg-zinc-950'
                  : ACCENT_STYLES[profile.accent].dotBg
              "
            />
            <span>{{ profile.name }}</span>
          </button>

          <button
            type="button"
            class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            :aria-label="showNewProfileForm ? 'Fechar novo perfil' : 'Criar perfil'"
            @click="showNewProfileForm = !showNewProfileForm"
          >
            <X v-if="showNewProfileForm" class="h-4 w-4" />
            <UserPlus v-else class="h-4 w-4" />
          </button>
        </div>

        <!-- Inline New Profile Form -->
        <form
          v-if="showNewProfileForm"
          class="mt-3 space-y-2.5 rounded-2xl border border-zinc-800 bg-zinc-900 p-3"
          @submit.prevent="handleCreateProfile"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-zinc-200">Novo perfil</span>
            <div class="flex items-center gap-1.5">
              <button
                v-for="opt in ACCENT_OPTIONS"
                :key="opt.value"
                type="button"
                class="h-5 w-5 rounded-full border-2 transition"
                :class="[
                  ACCENT_STYLES[opt.value].dotBg,
                  newProfileAccent === opt.value
                    ? 'scale-110 border-white'
                    : 'border-transparent opacity-60',
                ]"
                :aria-label="`Cor ${opt.label}`"
                @click="newProfileAccent = opt.value"
              />
            </div>
          </div>

          <div class="flex gap-2">
            <input
              v-model="newProfileName"
              type="text"
              placeholder="Nome (ex: Lucas)"
              maxlength="24"
              required
              class="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
            />
            <button
              type="submit"
              class="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition"
              :class="activeAccent.buttonBg"
            >
              Criar
            </button>
          </div>
        </form>
      </header>

      <!-- Main Content -->
      <main class="flex-1 space-y-4 px-4 pt-4 pb-24">
        <!-- TAB: TREINO -->
        <template v-if="activeTab === 'workout'">
          <!-- Workout Selector + New Workout -->
          <section class="space-y-2">
            <div class="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                v-for="workout in store.activeWorkouts"
                :key="workout.id"
                type="button"
                class="shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition"
                :class="
                  store.activeWorkout?.id === workout.id
                    ? activeAccent.workoutPillActive
                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                "
                @click="store.setActiveWorkout(workout.id)"
              >
                {{ workout.name }}
              </button>

              <button
                type="button"
                class="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/60 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-500"
                @click="showNewWorkoutForm = !showNewWorkoutForm"
              >
                <Plus class="h-3.5 w-3.5" />
                <span>Ficha</span>
              </button>
            </div>

            <form
              v-if="showNewWorkoutForm"
              class="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900 p-3"
              @submit.prevent="handleCreateWorkout"
            >
              <input
                v-model="newWorkoutName"
                type="text"
                placeholder="Nome da ficha (ex: Treino C - Glúteos)"
                maxlength="40"
                required
                class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
              />
              <div class="flex gap-2">
                <input
                  v-model="newWorkoutDescription"
                  type="text"
                  placeholder="Descrição opcional"
                  maxlength="60"
                  class="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
                <button
                  type="submit"
                  class="shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition"
                  :class="activeAccent.buttonBg"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </section>

          <!-- Progress Card -->
          <section
            v-if="store.activeWorkout"
            class="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 class="truncate text-base font-semibold text-zinc-100">
                  {{ store.activeWorkout.name }}
                </h2>
                <p
                  v-if="store.activeWorkout.description"
                  class="mt-0.5 truncate text-xs text-zinc-400"
                >
                  {{ store.activeWorkout.description }}
                </p>
                <p class="mt-1.5 text-xs text-zinc-400">
                  {{ store.completedCount }} de {{ store.totalCount }} exercícios concluídos
                </p>
              </div>
              <span class="shrink-0 text-2xl font-bold tabular-nums" :class="activeAccent.text">
                {{ store.progressPercent }}%
              </span>
            </div>

            <div class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="activeAccent.barBg"
                :style="{ width: `${store.progressPercent}%` }"
              />
            </div>
          </section>

          <!-- Transient Finish Feedback -->
          <div
            v-if="finishFeedback"
            class="flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-medium text-zinc-100"
            :class="[activeAccent.borderActive, activeAccent.subtleBg]"
          >
            <CheckCircle2 class="h-4 w-4 shrink-0" :class="activeAccent.text" />
            <span>{{ finishFeedback }}</span>
          </div>

          <!-- Exercise Cards -->
          <section v-if="store.activeWorkout" class="space-y-3">
            <div
              v-if="store.activeWorkout.exercises.length === 0"
              class="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-6 text-center"
            >
              <p class="text-sm font-medium text-zinc-300">Nenhum exercício nesta ficha</p>
              <p class="mt-1 text-xs text-zinc-500">
                Use o botão abaixo para adicionar seu primeiro exercício.
              </p>
            </div>

            <article
              v-for="(exercise, index) in store.activeWorkout.exercises"
              :key="exercise.id"
              draggable="true"
              class="flex flex-col gap-2.5 rounded-2xl border p-3 transition"
              :class="[
                exercise.completed
                  ? ['bg-zinc-900/60', activeAccent.borderActive]
                  : 'border-zinc-800 bg-zinc-900',
                dragOverExerciseIndex === index && draggedExerciseIndex !== index
                  ? 'ring-2 ring-zinc-500/70'
                  : '',
                draggedExerciseIndex === index ? 'opacity-60' : '',
              ]"
              @dragstart="onExerciseDragStart(index, $event)"
              @dragover.prevent="onExerciseDragOver(index)"
              @dragenter.prevent="onExerciseDragOver(index)"
              @drop.prevent="onExerciseDrop(index)"
              @dragend="onExerciseDragEnd"
            >
              <div class="flex items-center gap-3">
                <!-- Clickable GIF Thumbnail -->
                <button
                  type="button"
                  class="group relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800 transition hover:border-zinc-700"
                  :class="exercise.gifUrl && !brokenThumbs[exercise.id] ? 'bg-white' : 'bg-zinc-950'"
                  :aria-label="`Ver execução de ${exercise.name}`"
                  @click="previewExercise = exercise"
                >
                  <img
                    v-if="exercise.gifUrl && !brokenThumbs[exercise.id]"
                    :src="exercise.gifUrl"
                    :alt="exercise.name"
                    loading="lazy"
                    class="h-full w-full object-contain"
                    @error="markThumbBroken(exercise.id)"
                  />
                  <div v-else class="flex flex-col items-center justify-center gap-0.5 text-zinc-500">
                    <Play class="h-4 w-4" :class="activeAccent.text" />
                    <span class="text-[10px] font-medium">GIF</span>
                  </div>
                </button>

                <!-- Exercise Info & Inline Weight Input -->
                <div class="min-w-0 flex-1">
                  <h3
                    class="truncate text-sm font-semibold transition"
                    :class="exercise.completed ? 'text-zinc-400 line-through' : 'text-zinc-100'"
                  >
                    {{ exercise.name }}
                  </h3>
                  <p class="mt-0.5 truncate text-xs text-zinc-400">
                    {{ exercise.muscleGroup }} • {{ exercise.sets }}×{{ exercise.reps }}
                  </p>

                  <div class="mt-2 flex items-center gap-1.5">
                    <label
                      :for="`weight-${exercise.id}`"
                      class="text-[11px] font-medium text-zinc-500"
                    >
                      Carga
                    </label>
                    <input
                      :id="`weight-${exercise.id}`"
                      type="number"
                      inputmode="decimal"
                      min="0"
                      step="0.5"
                      :value="exercise.weightKg"
                      class="w-18 rounded-lg border border-zinc-800 bg-zinc-950 px-2 py-1 text-center text-sm font-semibold tabular-nums text-zinc-100 focus:border-zinc-600 focus:outline-none"
                      @input="onWeightInput(exercise.id, $event)"
                    />
                    <span class="text-xs font-medium text-zinc-400">kg</span>
                  </div>
                </div>

                <!-- Large One-Hand Checkbox -->
                <button
                  type="button"
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 transition active:scale-95"
                  :class="
                    exercise.completed
                      ? activeAccent.checkActive
                      : 'border-zinc-700 bg-zinc-950 text-transparent hover:border-zinc-600'
                  "
                  :aria-pressed="exercise.completed"
                  :aria-label="
                    exercise.completed
                      ? `Desmarcar ${exercise.name}`
                      : `Marcar ${exercise.name} como feito`
                  "
                  @click="store.toggleExerciseCompleted(exercise.id)"
                >
                  <Check class="h-6 w-6 stroke-[2.75]" />
                </button>
              </div>

              <!-- Card Action Bar: Reorder, Edit, Delete -->
              <div class="flex items-center justify-between gap-2 border-t border-zinc-800/70 pt-2">
                <div class="flex items-center gap-1">
                  <span
                    class="inline-flex h-7 w-5 cursor-grab items-center justify-center text-zinc-600 active:cursor-grabbing"
                    title="Arrastar para reordenar"
                  >
                    <GripVertical class="h-3.5 w-3.5" />
                  </span>
                  <button
                    type="button"
                    :disabled="index === 0"
                    class="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-35"
                    :aria-label="`Mover ${exercise.name} para cima`"
                    @click="store.moveExercise(exercise.id, 'up')"
                  >
                    <ChevronUp class="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    :disabled="index === store.activeWorkout.exercises.length - 1"
                    class="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100 disabled:cursor-not-allowed disabled:opacity-35"
                    :aria-label="`Mover ${exercise.name} para baixo`"
                    @click="store.moveExercise(exercise.id, 'down')"
                  >
                    <ChevronDown class="h-3.5 w-3.5" />
                  </button>
                </div>

                <div class="flex items-center gap-1.5">
                  <button
                    type="button"
                    class="inline-flex h-7 items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-2 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
                    :aria-label="`Editar ${exercise.name}`"
                    @click="editingExercise = exercise"
                  >
                    <Pencil class="h-3 w-3" :class="activeAccent.text" />
                    <span>Editar</span>
                  </button>

                  <template v-if="confirmingDeleteExerciseId === exercise.id">
                    <button
                      type="button"
                      class="inline-flex h-7 items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/15 px-2 text-[11px] font-semibold text-red-300 transition hover:bg-red-500/25"
                      :aria-label="`Confirmar exclusão de ${exercise.name}`"
                      @click="handleDeleteExerciseFromCard(exercise.id)"
                    >
                      <Trash2 class="h-3 w-3" />
                      <span>Confirmar</span>
                    </button>
                    <button
                      type="button"
                      class="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
                      aria-label="Cancelar exclusão"
                      @click="confirmingDeleteExerciseId = null"
                    >
                      <X class="h-3 w-3" />
                    </button>
                  </template>
                  <button
                    v-else
                    type="button"
                    class="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
                    :aria-label="`Excluir ${exercise.name}`"
                    @click="handleDeleteExerciseFromCard(exercise.id)"
                  >
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          </section>

          <!-- Visual Exercise Picker Trigger -->
          <section v-if="store.activeWorkout">
            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-900/70 py-3 text-xs font-semibold text-zinc-300 transition hover:border-zinc-700 hover:text-zinc-100"
              @click="showExercisePicker = true"
            >
              <Plus class="h-4 w-4" :class="activeAccent.text" />
              <span>Adicionar exercício</span>
            </button>
          </section>

          <!-- Finish Workout CTA -->
          <section v-if="store.activeWorkout && store.activeWorkout.exercises.length > 0">
            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold shadow-lg transition active:scale-[0.99]"
              :class="activeAccent.buttonBg"
              @click="handleFinishWorkout"
            >
              <CheckCircle2 class="h-5 w-5" />
              <span>Finalizar Treino</span>
            </button>
          </section>
        </template>

        <!-- TAB: HISTÓRICO -->
        <template v-else-if="activeTab === 'history'">
          <section class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-semibold text-zinc-100">
                Histórico de {{ store.activeProfile.name }}
              </h2>
              <p class="text-xs text-zinc-400">
                {{ store.activeHistory.length }} treino(s) concluído(s)
              </p>
            </div>
          </section>

          <div
            v-if="store.activeHistory.length === 0"
            class="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center"
          >
            <History class="mx-auto h-8 w-8 text-zinc-600" />
            <p class="mt-2 text-sm font-medium text-zinc-300">Nenhum treino finalizado ainda</p>
            <p class="mt-1 text-xs text-zinc-500">
              Ao concluir um treino na aba Treino, o registro aparece aqui.
            </p>
          </div>

          <div v-else class="space-y-3">
            <article
              v-for="log in store.activeHistory"
              :key="log.id"
              class="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-sm font-semibold text-zinc-100">{{ log.workoutName }}</h3>
                  <p class="mt-0.5 text-xs text-zinc-400">
                    {{ formatDateTime(log.completedAt) }}
                  </p>
                </div>
                <span
                  class="shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                  :class="activeAccent.workoutPillActive"
                >
                  {{ log.completedExercises }}/{{ log.totalExercises }} feitos
                </span>
              </div>

              <div class="mt-3 flex flex-wrap gap-1.5">
                <span
                  v-for="(snap, idx) in log.exercisesSnapshot"
                  :key="`${log.id}-${idx}`"
                  class="rounded-lg border px-2 py-1 text-[11px]"
                  :class="
                    snap.completed
                      ? 'border-zinc-700 bg-zinc-950 text-zinc-200'
                      : 'border-zinc-800/70 bg-zinc-950/40 text-zinc-500'
                  "
                >
                  {{ snap.name }} • {{ snap.weightKg }}kg
                </span>
              </div>
            </article>
          </div>
        </template>

        <!-- TAB: AJUSTES -->
        <template v-else>
          <!-- Remove Exercises / Manage Workout -->
          <section class="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <div class="flex items-center justify-between gap-2">
              <div>
                <h2 class="text-sm font-semibold text-zinc-100">Remover Exercícios</h2>
                <p class="text-xs text-zinc-400">
                  Perfil ativo: {{ store.activeProfile.name }}
                </p>
              </div>
              <button
                v-if="settingsSelectedWorkout && store.activeWorkouts.length > 1"
                type="button"
                class="rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-300 transition hover:bg-red-500/20"
                @click="store.deleteWorkout(settingsSelectedWorkout.id)"
              >
                Excluir ficha
              </button>
            </div>

            <div class="flex gap-2 overflow-x-auto pb-1">
              <button
                v-for="w in store.activeWorkouts"
                :key="w.id"
                type="button"
                class="shrink-0 rounded-xl border px-3 py-1.5 text-xs font-medium transition"
                :class="
                  settingsSelectedWorkout?.id === w.id
                    ? activeAccent.workoutPillActive
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                "
                @click="settingsWorkoutId = w.id"
              >
                {{ w.name }}
              </button>
            </div>

            <div
              v-if="settingsSelectedWorkout && settingsSelectedWorkout.exercises.length > 0"
              class="space-y-2"
            >
              <div
                v-for="ex in settingsSelectedWorkout.exercises"
                :key="ex.id"
                class="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5"
              >
                <div class="min-w-0">
                  <p class="truncate text-sm font-medium text-zinc-100">{{ ex.name }}</p>
                  <p class="text-xs text-zinc-500">
                    {{ ex.muscleGroup }} • {{ ex.weightKg }} kg
                  </p>
                </div>
                <button
                  type="button"
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10"
                  :aria-label="`Remover ${ex.name}`"
                  @click="store.removeExercise(ex.id, settingsSelectedWorkout.id)"
                >
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
            <p v-else class="text-xs text-zinc-500">
              Nenhum exercício nesta ficha para remover.
            </p>
          </section>

          <!-- Backup / Restore JSON -->
          <section class="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <div>
              <h2 class="text-sm font-semibold text-zinc-100">Backup e Restauração (JSON)</h2>
              <p class="mt-0.5 text-xs text-zinc-400">
                Contrato portátil para backup manual e futura migração ao Flutter.
              </p>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                class="flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 text-xs font-semibold text-zinc-100 transition hover:border-zinc-600"
                @click="handleExportJson"
              >
                <ClipboardCopy class="h-4 w-4" :class="activeAccent.text" />
                <span>Gerar / Copiar</span>
              </button>

              <button
                type="button"
                class="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition"
                :class="activeAccent.buttonBg"
                @click="handleImportJson"
              >
                <Upload class="h-4 w-4" />
                <span>Importar JSON</span>
              </button>
            </div>

            <textarea
              v-model="jsonText"
              rows="6"
              placeholder="Cole aqui o JSON exportado para restaurar perfis, treinos, cargas e histórico..."
              class="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-200 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none"
            />

            <div
              v-if="backupFeedback"
              class="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
              :class="
                backupFeedback.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/30 bg-red-500/10 text-red-200'
              "
            >
              <Download v-if="backupFeedback.ok" class="h-3.5 w-3.5 shrink-0" />
              <span>{{ backupFeedback.message }}</span>
            </div>
          </section>

          <!-- Profile & Seed Reset -->
          <section class="space-y-2 rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
            <h2 class="text-sm font-semibold text-zinc-100">Manutenção</h2>

            <button
              v-if="store.profiles.length > 1"
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
              @click="handleDeleteActiveProfile"
            >
              <Trash2 class="h-4 w-4" />
              <span>
                {{
                  confirmDeleteProfile
                    ? `Confirmar exclusão de ${store.activeProfile.name}`
                    : `Excluir perfil ${store.activeProfile.name}`
                }}
              </span>
            </button>

            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition"
              :class="activeAccent.buttonBg"
              @click="handleSaveCustomBase"
            >
              <BookmarkCheck class="h-4 w-4" />
              <span>
                {{
                  store.hasCustomBase
                    ? 'Atualizar minha base salva'
                    : 'Salvar como minha base'
                }}
              </span>
            </button>

            <button
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 text-xs font-semibold text-zinc-300 transition hover:border-zinc-600"
              @click="handleResetSeed"
            >
              <RotateCcw class="h-4 w-4" />
              <span>
                {{
                  confirmReset
                    ? 'Toque novamente para confirmar restauração'
                    : store.hasCustomBase
                      ? 'Restaurar minha base salva'
                      : 'Restaurar dados iniciais (Igor e Amanda)'
                }}
              </span>
            </button>

            <button
              v-if="store.hasCustomBase"
              type="button"
              class="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
              @click="handleResetFactory"
            >
              <Trash2 class="h-4 w-4" />
              <span>
                {{
                  confirmFactoryReset
                    ? 'Confirmar: apagar base salva e restaurar fábrica'
                    : 'Restaurar padrão de fábrica (limpar base)'
                }}
              </span>
            </button>

            <div
              v-if="maintenanceFeedback"
              class="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
              :class="
                maintenanceFeedback.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-red-500/30 bg-red-500/10 text-red-200'
              "
            >
              <CheckCircle2 v-if="maintenanceFeedback.ok" class="h-3.5 w-3.5 shrink-0" />
              <span>{{ maintenanceFeedback.message }}</span>
            </div>
          </section>
        </template>
      </main>

      <!-- Fixed Bottom Navigation -->
      <nav
        class="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md border-t border-zinc-800/90 bg-zinc-950/95 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md"
        aria-label="Navegação principal"
      >
        <div class="grid grid-cols-3 gap-1">
          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition"
            :class="activeTab === 'workout' ? activeAccent.text : 'text-zinc-500 hover:text-zinc-300'"
            @click="activeTab = 'workout'"
          >
            <Dumbbell class="h-5 w-5" />
            <span>Treino</span>
          </button>

          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition"
            :class="activeTab === 'history' ? activeAccent.text : 'text-zinc-500 hover:text-zinc-300'"
            @click="activeTab = 'history'"
          >
            <History class="h-5 w-5" />
            <span>Histórico</span>
          </button>

          <button
            type="button"
            class="flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition"
            :class="activeTab === 'settings' ? activeAccent.text : 'text-zinc-500 hover:text-zinc-300'"
            @click="activeTab = 'settings'"
          >
            <Settings class="h-5 w-5" />
            <span>Ajustes</span>
          </button>
        </div>
      </nav>
    </div>

    <GifPreviewModal
      :exercise="previewExercise"
      :accent="store.activeProfile.accent"
      @close="previewExercise = null"
    />

    <ExerciseEditModal
      :exercise="editingExercise"
      :accent="store.activeProfile.accent"
      @close="editingExercise = null"
      @save="handleSaveExerciseEdit"
    />

    <ExercisePickerModal
      :open="showExercisePicker"
      :accent="store.activeProfile.accent"
      :workout-name="store.activeWorkout?.name"
      @close="showExercisePicker = false"
      @add="handleAddExerciseFromCatalog"
    />
  </div>
</template>
