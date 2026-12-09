<script setup lang="ts">
import { Dumbbell, Film, X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { UpdateExerciseInput } from '../stores/useWorkoutStore'
import type { AccentTheme, Exercise } from '../types/workout'

const props = defineProps<{
  exercise: Exercise | null
  accent: AccentTheme
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'save', exerciseId: string, payload: UpdateExerciseInput): void
}>()

const ACCENT_CLASSES: Record<
  AccentTheme,
  {
    buttonBg: string
    icon: string
  }
> = {
  emerald: {
    buttonBg: 'bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-zinc-950',
    icon: 'text-emerald-400',
  },
  rose: {
    buttonBg: 'bg-rose-500 hover:bg-rose-400 active:bg-rose-600 text-zinc-950',
    icon: 'text-rose-400',
  },
  sky: {
    buttonBg: 'bg-sky-500 hover:bg-sky-400 active:bg-sky-600 text-zinc-950',
    icon: 'text-sky-400',
  },
  amber: {
    buttonBg: 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-zinc-950',
    icon: 'text-amber-400',
  },
}

const MUSCLE_SUGGESTIONS = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Quadríceps',
  'Posterior de Coxa',
  'Glúteos',
  'Pernas',
  'Adutor/Abdutor',
  'Panturrilhas',
  'Abdômen',
  'Antebraço',
]

const accentStyle = computed(() => ACCENT_CLASSES[props.accent])

const draftName = ref('')
const draftMuscleGroup = ref('')
const draftGifUrl = ref('')
const draftSets = ref(3)
const draftReps = ref('10-12')
const draftWeightKg = ref(0)
const draftTips = ref('')
const gifPreviewError = ref(false)

watch(
  () => props.exercise,
  (ex) => {
    if (!ex) return
    draftName.value = ex.name
    draftMuscleGroup.value = ex.muscleGroup
    draftGifUrl.value = ex.gifUrl ?? ''
    draftSets.value = ex.sets
    draftReps.value = ex.reps
    draftWeightKg.value = ex.weightKg
    draftTips.value = ex.tips ?? ''
    gifPreviewError.value = false
  },
  { immediate: true },
)

watch(draftGifUrl, () => {
  gifPreviewError.value = false
})

function handleSubmit(): void {
  if (!props.exercise) return
  const trimmedName = draftName.value.trim()
  if (!trimmedName) return

  emit('save', props.exercise.id, {
    name: trimmedName,
    muscleGroup: draftMuscleGroup.value.trim() || 'Geral',
    sets: Number.isFinite(draftSets.value) && draftSets.value > 0 ? Math.round(draftSets.value) : 3,
    reps: draftReps.value.trim() || '10-12',
    weightKg: Number.isFinite(draftWeightKg.value) && draftWeightKg.value >= 0 ? draftWeightKg.value : 0,
    gifUrl: draftGifUrl.value.trim() || undefined,
    tips: draftTips.value.trim() || undefined,
  })
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.exercise) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="exercise"
      class="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Editar exercício"
      @click.self="emit('close')"
    >
      <div
        class="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-zinc-800 bg-zinc-900 shadow-2xl sm:rounded-2xl"
      >
        <header class="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3.5">
          <div class="flex min-w-0 items-center gap-2">
            <Dumbbell class="h-4 w-4 shrink-0" :class="accentStyle.icon" />
            <h2 class="truncate text-base font-bold text-zinc-100">Editar exercício</h2>
          </div>

          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-100"
            aria-label="Fechar edição"
            @click="emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </header>

        <form class="flex flex-1 flex-col overflow-hidden" @submit.prevent="handleSubmit">
          <div class="flex-1 space-y-3.5 overflow-y-auto p-4">
            <div>
              <label for="edit-ex-name" class="mb-1 block text-xs font-medium text-zinc-300">
                Nome do exercício
              </label>
              <input
                id="edit-ex-name"
                v-model="draftName"
                type="text"
                required
                maxlength="80"
                placeholder="Ex: Supino Reto com Halteres"
                class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
              />
            </div>

            <div>
              <label for="edit-ex-muscle" class="mb-1 block text-xs font-medium text-zinc-300">
                Grupo muscular
              </label>
              <input
                id="edit-ex-muscle"
                v-model="draftMuscleGroup"
                type="text"
                list="edit-muscle-suggestions"
                maxlength="50"
                placeholder="Ex: Peito"
                class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
              />
              <datalist id="edit-muscle-suggestions">
                <option v-for="m in MUSCLE_SUGGESTIONS" :key="m" :value="m" />
              </datalist>
            </div>

            <div>
              <label for="edit-ex-gif" class="mb-1 block text-xs font-medium text-zinc-300">
                GIF (caminho ou URL)
              </label>
              <div class="flex items-center gap-2.5">
                <div
                  class="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-800"
                  :class="draftGifUrl.trim() && !gifPreviewError ? 'bg-white' : 'bg-zinc-950'"
                >
                  <img
                    v-if="draftGifUrl.trim() && !gifPreviewError"
                    :src="draftGifUrl.trim()"
                    :alt="draftName || 'Prévia GIF'"
                    class="h-full w-full object-contain"
                    @error="gifPreviewError = true"
                  />
                  <Film v-else class="h-4 w-4 text-zinc-500" />
                </div>
                <input
                  id="edit-ex-gif"
                  v-model="draftGifUrl"
                  type="text"
                  placeholder="/gifs/peito/dumbbell-bench-press.gif"
                  class="min-w-0 flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div>
                <label for="edit-ex-sets" class="mb-1 block text-xs font-medium text-zinc-300">
                  Séries
                </label>
                <input
                  id="edit-ex-sets"
                  v-model.number="draftSets"
                  type="number"
                  min="1"
                  max="20"
                  required
                  class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm tabular-nums text-zinc-100 focus:border-zinc-600 focus:outline-none"
                />
              </div>
              <div>
                <label for="edit-ex-reps" class="mb-1 block text-xs font-medium text-zinc-300">
                  Repetições
                </label>
                <input
                  id="edit-ex-reps"
                  v-model="draftReps"
                  type="text"
                  required
                  maxlength="30"
                  placeholder="10-12"
                  class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>
              <div>
                <label for="edit-ex-weight" class="mb-1 block text-xs font-medium text-zinc-300">
                  Carga (kg)
                </label>
                <input
                  id="edit-ex-weight"
                  v-model.number="draftWeightKg"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="0.5"
                  class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm tabular-nums text-zinc-100 focus:border-zinc-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label for="edit-ex-tips" class="mb-1 block text-xs font-medium text-zinc-300">
                Dicas / Descanso
              </label>
              <textarea
                id="edit-ex-tips"
                v-model="draftTips"
                rows="3"
                maxlength="300"
                placeholder="Ex: Descanso: 90s. Controlar a descida por 2s."
                class="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs leading-relaxed text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:outline-none"
              />
            </div>
          </div>

          <footer class="flex gap-2 border-t border-zinc-800 bg-zinc-900/95 p-4">
            <button
              type="button"
              class="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 py-3 text-xs font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
              @click="emit('close')"
            >
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="!draftName.trim()"
              class="flex-1 rounded-xl py-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
              :class="draftName.trim() ? accentStyle.buttonBg : ''"
            >
              Salvar alterações
            </button>
          </footer>
        </form>
      </div>
    </div>
  </Teleport>
</template>
